import { experimental_evaluate as evaluate } from "ai";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { RuleSchema, type CriterionResult, type EvaluationResult, type Visa } from "./schema";

const MODEL = "typesafe-ai/jev"; // via Vercel AI Gateway (AI_GATEWAY_API_KEY)
export const MAX_CHARS = 100_000; // Jev context window is 32K tokens
const TIMEOUT_MS = 45_000; // stay under the 60s function limit
const RUNS = 3; // Jev varies a few points between calls, so average several
const LEVELS = [
  "No evidence in the profile",
  "Weak or indirect evidence",
  "Solid, documented evidence",
  "Strong evidence with independent corroboration",
];
const MET_LEVEL = 2;
const AWARD_LEVELS = [
  "No such award or nomination",
  "Minor, local or internal award",
  "Notable national or field-level award or nomination",
  "Major internationally recognized award or significant national award",
];
const AWARD_MET_LEVEL = 3;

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

/**
 * Overall chance: (criteria path OR one-time award path) AND every required item.
 * Paths are treated as independent.
 */
export function combine(input: { minMet: number; criteria: number[]; required: number[]; award?: number }) {
  const pCriteria = input.minMet > 0 ? atLeast(input.minMet, input.criteria) : 0;
  const pAward = input.award ?? 0;
  const noPath = input.minMet === 0 && input.award === undefined;
  const pPath = noPath ? 1 : 1 - (1 - pCriteria) * (1 - pAward);
  return pPath * input.required.reduce((a, p) => a * p, 1);
}

type Answer = { score: number; probabilities?: Record<string, number> };

function pMetFrom(answers: Answer[], metLevel: number) {
  const perRun = answers.map((a) =>
    a.probabilities
      ? Object.entries(a.probabilities)
          .filter(([level]) => Number(level) >= metLevel)
          .reduce((sum, [, p]) => sum + p, 0)
      : a.score >= metLevel
        ? 1
        : 0,
  );
  return perRun.reduce((a, b) => a + b, 0) / perRun.length;
}

export async function evaluateProfile(visa: Visa, profile: string): Promise<EvaluationResult> {
  const rule = await loadRule(visa);
  const state = profile.slice(0, MAX_CHARS);

  const question = (c: { title: string; description: string }, criteria: string[]) => ({
    type: "score" as const,
    instructions: `How well does this profile satisfy the ${rule.name} requirement "${c.title}"? ${c.description}`,
    criteria,
  });
  const questions = {
    ...Object.fromEntries(rule.criteria.map((c) => [`c:${c.id}`, question(c, LEVELS)])),
    ...Object.fromEntries(rule.required.map((c) => [`r:${c.id}`, question(c, LEVELS)])),
    ...(rule.oneTimeAward ? { "a:award": question(rule.oneTimeAward, AWARD_LEVELS) } : {}),
  };

  // Keep whichever runs succeed so one throttled call does not fail the whole request.
  const settled = await Promise.allSettled(
    Array.from({ length: RUNS }, () =>
      evaluate({ model: MODEL, state, questions, maxRetries: 1, abortSignal: AbortSignal.timeout(TIMEOUT_MS) }),
    ),
  );
  const runs = settled.flatMap((r) => (r.status === "fulfilled" ? [r.value] : []));
  if (runs.length === 0) {
    throw (settled[0] as PromiseRejectedResult).reason;
  }
  const pOf = (key: string, metLevel = MET_LEVEL) =>
    pMetFrom(
      runs.map((r) => (r.answers as Record<string, Answer>)[key]),
      metLevel,
    );

  const toResult = (prefix: string, c: { id: string; title: string }): CriterionResult => ({
    id: c.id,
    title: c.title,
    pMet: pOf(`${prefix}:${c.id}`),
  });
  const criteria = rule.criteria.map((c) => toResult("c", c));
  const required = rule.required.map((c) => toResult("r", c));
  const award = rule.oneTimeAward
    ? { id: rule.oneTimeAward.id, title: rule.oneTimeAward.title, pMet: pOf("a:award", AWARD_MET_LEVEL) }
    : undefined;

  return {
    visa: rule.visa,
    name: rule.name,
    minMet: rule.minMet,
    approvalPercent: Math.round(
      combine({
        minMet: rule.minMet,
        criteria: criteria.map((c) => c.pMet),
        required: required.map((c) => c.pMet),
        award: award?.pMet,
      }) * 100,
    ),
    criteria,
    required,
    award,
    note: rule.note,
    truncated: profile.length > MAX_CHARS,
  };
}
