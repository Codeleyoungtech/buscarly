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

interface ProposalSendRecord {
  proposal_id: string;
  job_id: string;
  content: string;
  platform: string;
  external_id: string;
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

async function getProposalForSend(env: Env, userId: string, proposalId: string): Promise<ProposalSendRecord | null> {
  const row = (await env.DB.prepare(
    `
      SELECT
        p.id AS proposal_id,
        p.job_id,
        p.content,
        j.platform,
        j.external_id
      FROM proposals p
      JOIN jobs j ON j.id = p.job_id
      WHERE p.id = ? AND p.user_id = ?
      LIMIT 1
    `
  )
    .bind(proposalId, userId)
    .first()) as ProposalSendRecord | null;

  return row;
}

export async function submitProposal(env: Env, userId: string, proposalId: string): Promise<void> {
  const payload = await getProposalForSend(env, userId, proposalId);
  if (!payload) {
    throw new Error("Proposal not found");
  }

  if (!env.SCRAPER_SERVICE_URL) {
    throw new Error("SCRAPER_SERVICE_URL not configured");
  }

  const platform = payload.platform?.toLowerCase();
  if (!platform || !["upwork", "freelancer", "linkedin", "reddit"].includes(platform)) {
    throw new Error(`Unsupported platform: ${payload.platform}`);
  }

  const response = await fetch(`${env.SCRAPER_SERVICE_URL}/submit/${platform}`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      jobId: payload.external_id || payload.job_id,
      proposalText: payload.content
    })
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(`Scraper submit failed (${response.status}): ${body.slice(0, 200)}`);
  }
}
