import { Env, AIQueueMessage } from "../index";
import { UserProfile, PortfolioItem } from "@prospectai/shared-types";

// Note: Because auth isn't fully integrated end-to-end for queue origins yet, 
// we fall back to the generic config settings if a proper user contextual record isn't found.
export async function getProfileContext(env: Env, userId: string): Promise<UserProfile> {
  const row = await env.DB.prepare(`SELECT skills, min_budget, tone_preference, daily_connect_budget FROM profiles WHERE user_id = ?`)
    .bind(userId)
    .first<{ skills: string; min_budget: number; tone_preference: string; daily_connect_budget: number }>();

  if (!row) {
    return {
      userId,
      skills: ["typescript", "node", "react"],
      minBudget: 300,
      tonePreference: "conversational",
      dailyConnectBudget: 10
    };
  }

  return {
    userId,
    skills: JSON.parse(row.skills || "[]"),
    minBudget: row.min_budget,
    tonePreference: row.tone_preference as any,
    dailyConnectBudget: row.daily_connect_budget
  };
}

export async function getPortfolioItems(env: Env, userId: string): Promise<PortfolioItem[]> {
  const { results } = await env.DB.prepare(`SELECT id, title, description, url, category, tags FROM portfolio_items WHERE user_id = ?`)
    .bind(userId)
    .all<{ id: string; title: string; description: string; url: string; category: string; tags: string }>();
    
  if (!results) return [];

  return results.map(row => ({
    id: row.id,
    userId,
    title: row.title,
    description: row.description,
    url: row.url,
    category: row.category,
    tags: JSON.parse(row.tags || "[]")
  }));
}
