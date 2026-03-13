import {
  scoreSkillMatch,
  scoreBudgetFit,
  scoreRecency,
  scoreClientHireRate
} from "./algorithms.js";
import { Env, ScannerQueueMessage, ScoreResult } from "../types.js";

export function computeScore(job: ScannerQueueMessage, env: Env): ScoreResult {
  const skills = parseSkills(env.USER_SKILLS);
  const minBudget = parseNumber(env.MIN_BUDGET, 300);
  const searchable = `${job.title} ${job.description}`;

  const breakdown = {
    skillMatch: scoreSkillMatch(searchable, skills),
    budgetFit: scoreBudgetFit(job.budget, minBudget),
    paymentVerified: job.paymentVerified ? 20 : 0,
    recency: scoreRecency(job.postedAt),
    clientHireRate: scoreClientHireRate(job.clientHireRate)
  };

  const total = Math.min(
    100,
    breakdown.skillMatch +
      breakdown.budgetFit +
      breakdown.paymentVerified +
      breakdown.recency +
      breakdown.clientHireRate
  );

  return { total, breakdown };
}

function parseNumber(value: string | undefined, fallback: number): number {
  const parsed = Number(value);
  if (Number.isFinite(parsed)) {
    return parsed;
  }
  return fallback;
}

function parseSkills(input: string | undefined): string[] {
  const defaultSkills = [
    "ionic", "capacitor", "react", "typescript", "node",
    "hono", "cloudflare", "d1", "playwright", "firebase"
  ];
  if (!input) return defaultSkills;

  const parsed = input.split(",").map((i) => i.trim().toLowerCase()).filter(Boolean);
  return parsed.length > 0 ? parsed : defaultSkills;
}
