import { z } from "zod";

export const RuleSchema = z.object({
  visa: z.string(),
  name: z.string(),
  source: z.string().url(),
  minMet: z.number().int().positive(),
  criteria: z
    .array(z.object({ id: z.string(), title: z.string(), description: z.string() }))
    .min(1),
});
export type Rule = z.infer<typeof RuleSchema>;

export const VISAS = ["o1a", "o1b", "eb1a", "eb2-niw"] as const;
export type Visa = (typeof VISAS)[number];

export type CriterionResult = {
  id: string;
  title: string;
  /** 0-3 expected evidence level. */
  score: number;
  /** Probability the criterion is met (level >= 2). */
  pMet: number;
};

export type EvaluationResult = {
  visa: string;
  name: string;
  minMet: number;
  approvalPercent: number;
  criteria: CriterionResult[];
};
