import { z } from "zod";

const CriterionSchema = z.object({ id: z.string(), title: z.string(), description: z.string() });

export const RuleSchema = z.object({
  visa: z.string(),
  name: z.string(),
  source: z.string().url(),
  /** How many of `criteria` must be met. 0 means the criteria path is not used. */
  minMet: z.number().int().min(0),
  criteria: z.array(CriterionSchema).default([]),
  /** Every one of these must be met. */
  required: z.array(CriterionSchema).default([]),
  /** Alternative path: a single major award that qualifies on its own. */
  oneTimeAward: CriterionSchema.optional(),
  note: z.string().optional(),
});
export type Rule = z.infer<typeof RuleSchema>;

export const VISAS = ["o1a", "o1b", "eb1a", "eb1b", "eb2-ea", "eb2-niw"] as const;
export type Visa = (typeof VISAS)[number];

export type CriterionResult = {
  id: string;
  title: string;
  /** Probability the criterion is met. */
  pMet: number;
};

export type EvaluationResult = {
  visa: string;
  name: string;
  minMet: number;
  approvalPercent: number;
  criteria: CriterionResult[];
  required: CriterionResult[];
  award?: CriterionResult;
  note?: string;
  truncated: boolean;
};
