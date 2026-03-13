import { Env } from "../../index";

interface UserSettings {
  userId: string;
  skills: string[];
  minBudget: number;
  tonePreference: string;
  dailyConnectBudget: number;
}

export async function getSettings(env: Env, userId: string): Promise<UserSettings> {
  const row = (await env.DB.prepare(
    `
      SELECT user_id, skills, min_budget, tone_preference, daily_connect_budget
      FROM profiles
      WHERE user_id = ?
      LIMIT 1
    `
  )
    .bind(userId)
    .first()) as
    | {
        user_id: string;
        skills: string;
        min_budget: number;
        tone_preference: string;
        daily_connect_budget: number;
      }
    | null;

  if (!row) {
    return {
      userId: userId,
      skills: [],
      minBudget: 300,
      tonePreference: "conversational",
      dailyConnectBudget: 10
    };
  }

  let skills: string[] = [];
  try {
    const parsed = JSON.parse(row.skills);
    if (Array.isArray(parsed)) {
      skills = parsed.map((s) => String(s));
    }
  } catch {
    skills = [];
  }

  return {
    userId: row.user_id,
    skills,
    minBudget: row.min_budget,
    tonePreference: row.tone_preference,
    dailyConnectBudget: row.daily_connect_budget
  };
}

export async function updateSettings(env: Env, userId: string, payload: Partial<UserSettings>): Promise<UserSettings> {
  const current = await getSettings(env, userId);
  const next: UserSettings = {
    userId: userId,
    skills: Array.isArray(payload.skills) ? payload.skills.map((s) => String(s)) : current.skills,
    minBudget: Number.isFinite(payload.minBudget) ? Math.max(0, Number(payload.minBudget)) : current.minBudget,
    tonePreference: payload.tonePreference ? String(payload.tonePreference) : current.tonePreference,
    dailyConnectBudget: Number.isFinite(payload.dailyConnectBudget)
      ? Math.max(0, Number(payload.dailyConnectBudget))
      : current.dailyConnectBudget
  };

  await env.DB.prepare(
    `
      UPDATE profiles
      SET skills = ?, min_budget = ?, tone_preference = ?, daily_connect_budget = ?
      WHERE user_id = ?
    `
  )
    .bind(
      JSON.stringify(next.skills),
      Math.round(next.minBudget),
      next.tonePreference,
      Math.round(next.dailyConnectBudget),
      userId
    )
    .run();

  return next;
}
