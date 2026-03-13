import { Env } from "../../index";

interface ProposalRecord {
  id: string;
  user_id: string;
  job_id: string;
  content: string;
  ai_model: string;
  status: string;
  sent_at: number | null;
  response_at: number | null;
  title: string | null;
  match_score: number | null;
  budget: number | null;
}

export async function listProposals(env: Env, userId: string, status: string | null): Promise<ProposalRecord[]> {
  const statusFilter =
    status && ["pending", "sent", "dismissed", "responded", "won", "lost"].includes(status) ? status : null;

  const { results } = await env.DB.prepare(
    `
      SELECT
        p.id,
        p.user_id,
        p.job_id,
        p.content,
        p.ai_model,
        p.status,
        p.sent_at,
        p.response_at,
        j.title,
        j.match_score,
        j.budget
      FROM proposals p
      LEFT JOIN jobs j ON j.id = p.job_id
      WHERE p.user_id = ?
        AND (? IS NULL OR p.status = ?)
      ORDER BY p.id DESC
      LIMIT 50
    `
  )
    .bind(userId, statusFilter, statusFilter)
    .all<ProposalRecord>();

  return results ?? [];
}

export async function updateProposalStatus(env: Env, userId: string, proposalId: string, nextStatus: string): Promise<void> {
  const sentAt = nextStatus === "sent" ? Date.now() : null;
  await env.DB.prepare(
    `
      UPDATE proposals
      SET status = ?, sent_at = COALESCE(?, sent_at)
      WHERE id = ? AND user_id = ?
    `
  )
    .bind(nextStatus, sentAt, proposalId, userId)
    .run();
}
