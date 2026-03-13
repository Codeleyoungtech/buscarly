import { Env } from "../../index";

export async function getDashboardSummary(env: Env, userId: string): Promise<Record<string, unknown>> {
  const pending = (await env.DB.prepare(
    `SELECT COUNT(*) AS count FROM proposals WHERE user_id = ? AND status = 'pending'`
  )
    .bind(userId)
    .first<{ count: number }>()) ?? { count: 0 };

  const sent = (await env.DB.prepare(`SELECT COUNT(*) AS count FROM proposals WHERE user_id = ? AND status = 'sent'`)
    .bind(userId)
    .first<{ count: number }>()) ?? { count: 0 };

  // Only consider jobs stored locally overall or optionally bind to user preferences in later analytics
  const scanned = (await env.DB.prepare(`SELECT COUNT(*) AS count FROM jobs`)
    .first<{ count: number }>()) ?? { count: 0 };

  return {
    jobsScanned: scanned.count ?? 0,
    proposalsPending: pending.count ?? 0,
    proposalsSent: sent.count ?? 0
  };
}
