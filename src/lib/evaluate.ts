import { experimental_evaluate as evaluate } from "ai";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { RuleSchema, type EvaluationResult, type Visa } from "./schema";

const MODEL = "typesafe-ai/jev"; // via Vercel AI Gateway (AI_GATEWAY_API_KEY)
const MAX_CHARS = 100_000; // Jev context window is 32K tokens
const LEVELS = [
  "No evidence in the profile",
  "Weak or indirect evidence",
  "Solid, documented evidence",
  "Strong evidence with independent corroboration",
];
const MET_LEVEL = 2;

export async function loadRule(visa: Visa) {
  const file = path.join(process.cwd(), "rules", `${visa}.json`);
  return RuleSchema.parse(JSON.parse(await readFile(file, "utf8")));
}

/** P(at least k of the independent events occur). */
export function atLeast(k: number, ps: number[]) {
  let dist = [1]; // dist[i] = P(exactly i met)
  for (const p of ps) {
    const next = new Array(dist.length + 1).fill(0);
    dist.forEach((q, i) => {
      next[i] += q * (1 - p);
      next[i + 1] += q * p;
    });
    dist = next;
  }
  return dist.slice(k).reduce((a, b) => a + b, 0);
}

export async function evaluateProfile(visa: Visa, profile: string): Promise<EvaluationResult> {
  const rule = await loadRule(visa);
  const { answers } = await evaluate({
    model: MODEL,
    state: profile.slice(0, MAX_CHARS),
    questions: Object.fromEntries(
      rule.criteria.map((c) => [
        c.id,
        {
          type: "score" as const,
          instructions: `How well does this profile satisfy the ${rule.name} criterion "${c.title}"? ${c.description}`,
          criteria: LEVELS,
        },
      ]),
    ),
  });

  const criteria = rule.criteria.map((c) => {
    const a = answers[c.id] as { score: number; probabilities?: Record<string, number> };
    const pMet = a.probabilities
      ? Object.entries(a.probabilities)
          .filter(([level]) => Number(level) >= MET_LEVEL)
          .reduce((sum, [, p]) => sum + p, 0)
      : a.score >= MET_LEVEL ? 1 : 0;
    return { id: c.id, title: c.title, score: a.score, pMet };
  });

  return {
    visa: rule.visa,
    name: rule.name,
    minMet: rule.minMet,
    approvalPercent: Math.round(atLeast(rule.minMet, criteria.map((c) => c.pMet)) * 100),
    criteria,
  };
}
