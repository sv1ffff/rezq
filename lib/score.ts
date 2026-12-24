import type { Job, Skill } from './types';

/** Saif's own floor: what one working day of his time is worth, in EGP. */
export const DAY_RATE = 450;

const CATEGORY_BASELINE_DAYS: Record<string, number> = {
  متجر: 18,
  لاندينج: 6,
  إصلاح: 4,
  داشبورد: 22,
  تحسين: 3,
  نقل: 10,
  بورتفوليو: 6,
  بوت: 8,
  ويب: 10,
};

export function baselineDays(category: string): number {
  return CATEGORY_BASELINE_DAYS[category] ?? 10;
}

export type ScorePart = {
  slug: string;
  nameAr: string;
  weight: number;
  importance: number;
  coverage: number;
};

export type JobScore = {
  total: number;
  skillScore: number;
  budgetFit: number;
  durationFit: number;
  parts: ScorePart[];
  estDays: number;
  budget: number;
  rate: number;
  gaps: string[];
};

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

/**
 * Match score = 75% skill coverage + 15% budget fit + 10% duration fit.
 * Every input comes from the skills table (his real levels) and the job row,
 * so the same job always scores the same and the breakdown can be shown.
 */
export function scoreJob(job: Job, skills: Record<string, Skill>): JobScore {
  const required = job.required ?? [];
  let weighted = 0;
  let totalWeight = 0;
  const parts: ScorePart[] = [];
  const gaps: string[] = [];

  for (const req of required) {
    const skill = skills[req.slug];
    const weight = skill?.weight ?? 0;
    // A level of 8+ out of 10 counts as full coverage of that skill.
    const coverage = clamp(weight / 8, 0, 1);
    weighted += req.importance * coverage;
    totalWeight += req.importance;
    parts.push({
      slug: req.slug,
      nameAr: skill?.name_ar ?? req.slug,
      weight,
      importance: req.importance,
      coverage,
    });
    if (coverage < 0.5) gaps.push(skill?.name_ar ?? req.slug);
  }

  const skillScore = totalWeight > 0 ? weighted / totalWeight : 0;
  const estDays = job.duration_days ?? baselineDays(job.category);
  const budget = job.budget_max ?? job.budget_min ?? 0;
  const fairPrice = estDays * DAY_RATE;
  const budgetFit = fairPrice > 0 ? clamp(budget / fairPrice, 0, 1) : 0;
  const baseline = baselineDays(job.category);
  const durationFit = clamp(baseline / Math.max(1, estDays), 0, 1);

  const total = Math.round(100 * (0.75 * skillScore + 0.15 * budgetFit + 0.1 * durationFit));

  return {
    total,
    skillScore,
    budgetFit,
    durationFit,
    parts: parts.sort((a, b) => b.importance - a.importance),
    estDays,
    budget,
    rate: DAY_RATE,
    gaps,
  };
}

export function scoreTone(total: number): 'high' | 'mid' | 'low' {
  if (total >= 75) return 'high';
  if (total >= 55) return 'mid';
  return 'low';
}
