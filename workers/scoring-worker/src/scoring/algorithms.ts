export function scoreSkillMatch(text: string, skills: string[]): number {
  const lowered = text.toLowerCase();
  const matches = new Set<string>();

  for (const skill of skills) {
    if (lowered.includes(skill)) {
      matches.add(skill);
    }
  }

  const ratio = matches.size / skills.length;
  return Math.min(35, Math.round(ratio * 35));
}

export function scoreBudgetFit(budget: number, minBudget: number): number {
  if (!Number.isFinite(budget) || budget <= 0) {
    return 0;
  }

  if (budget < minBudget) {
    return Math.round((budget / minBudget) * 15);
  }

  if (budget >= minBudget * 2) {
    return 25;
  }

  return 15 + Math.round(((budget - minBudget) / minBudget) * 10);
}

export function scoreRecency(postedAt: string): number {
  const postedMs = Date.parse(postedAt);
  if (Number.isNaN(postedMs)) {
    return 0;
  }

  const ageHours = (Date.now() - postedMs) / (1000 * 60 * 60);
  if (ageHours <= 1) {
    return 15;
  }
  if (ageHours >= 24) {
    return 0;
  }

  const decay = 1 - (ageHours - 1) / 23;
  return Math.max(0, Math.round(15 * decay));
}

export function scoreClientHireRate(clientHireRate?: number): number {
  if (!Number.isFinite(clientHireRate)) {
    return 0;
  }

  const normalized = Math.max(0, Math.min(100, clientHireRate as number));
  return Math.round((normalized / 100) * 5);
}
