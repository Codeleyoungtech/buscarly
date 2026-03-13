import { generateProposalText } from "./services/generation";
import { getProfileContext, getPortfolioItems } from "./services/profile";
import { ProposalInput } from "@prospectai/ai-adapters";

export interface Env {
  DB: D1Database;
  NOTIFICATIONS_QUEUE: Queue;
  GROQ_API_KEY?: string;
  GROQ_MODEL?: string;
  GEMINI_API_KEY?: string;
  GEMINI_MODEL?: string;
  DEFAULT_USER_ID?: string;
  SCRAPER_SERVICE_URL?: string;
  AUTO_APPLY_ENABLED?: string;
  AUTO_APPLY_THRESHOLD?: string;
}

export interface AIQueueMessage {
  id: string; // Job ID
  platform: "upwork" | "freelancer" | "linkedin" | "reddit";
  title: string;
  description: string;
  budget: number;
  paymentVerified: boolean;
  postedAt: string;
  clientHireRate?: number;
  score: number;
  scoreBreakdown: Record<string, number>;
  scannedAt: string;
}

export interface NotificationQueueMessage {
  userId: string;
  jobId: string;
  proposalId: string;
  platform: string;
  title: string;
  score: number;
  model: string;
  preview: string;
  generatedAt: string;
}

function parseJob(message: AIQueueMessage) {
  return {
    id: message.id,
    externalId: message.id,
    platform: message.platform,
    title: message.title,
    description: message.description,
    budget: message.budget,
    paymentVerified: message.paymentVerified,
    postedAt: message.postedAt
  };
}

async function handleMessage(message: Message<unknown>, env: Env): Promise<void> {
  const payload = message.body as AIQueueMessage;
  const userId = env.DEFAULT_USER_ID ?? "local-user";

  // Check if we already have a proposal (deduplication check)
  const existing = await env.DB.prepare(`SELECT id FROM proposals WHERE job_id = ? AND user_id = ?`)
    .bind(payload.id, userId)
    .first();

  if (existing) {
    console.log("ai.duplicate_proposal_skipped", { jobId: payload.id, userId });
    return;
  }

  const profile = await getProfileContext(env, userId);
  const items = await getPortfolioItems(env, userId);

  const input: ProposalInput = {
    profile,
    job: parseJob(payload),
    matchedPortfolio: items,
    tone: profile.tonePreference as any,
    length: "medium"
  };

  const { content, modelUsed } = await generateProposalText(env, payload, input);

  const proposalId = crypto.randomUUID();
  await env.DB.prepare(
    `
      INSERT INTO proposals (id, user_id, job_id, content, ai_model, status)
      VALUES (?, ?, ?, ?, ?, 'pending')
    `
  )
    .bind(proposalId, userId, payload.id, content, modelUsed)
    .run();

  const notification: NotificationQueueMessage = {
    userId,
    jobId: payload.id,
    proposalId,
    platform: payload.platform,
    title: payload.title,
    score: payload.score,
    model: modelUsed,
    preview: content.slice(0, 320),
    generatedAt: new Date().toISOString()
  };

  await env.NOTIFICATIONS_QUEUE.send(notification);
  console.log("ai.proposal_generated", { jobId: payload.id, proposalId, modelUsed });

  const autoApplyEnabled = env.AUTO_APPLY_ENABLED === "true";
  const autoApplyThreshold = Number(env.AUTO_APPLY_THRESHOLD) || 90;

  if (autoApplyEnabled && payload.score >= autoApplyThreshold && env.SCRAPER_SERVICE_URL) {
    console.log("ai.auto_apply_triggered", { jobId: payload.id, platform: payload.platform, score: payload.score });
    
    // Fire and forget auto-submit webhook
    env.DB.prepare(`UPDATE proposals SET status = 'sent', sent_at = ? WHERE id = ?`)
      .bind(Date.now(), proposalId)
      .run()
      .catch(console.error);

    fetch(`${env.SCRAPER_SERVICE_URL}/submit/${payload.platform}`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        jobId: payload.id,
        proposalText: content
      })
    }).catch(err => console.error("ai.auto_apply_webhook_failed", err));
  }
}

export default {
  async queue(batch: MessageBatch<unknown>, env: Env): Promise<void> {
    for (const message of batch.messages) {
      try {
        await handleMessage(message, env);
        message.ack();
      } catch (error) {
        console.error("ai.failed", error);
        message.retry();
      }
    }
  },

  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname === "/health") {
      return new Response(JSON.stringify({ status: "ok", service: "ai-worker" }), {
        headers: { "content-type": "application/json" }
      });
    }

    if (url.pathname === "/test-generate" && request.method === "POST") {
      const payload = (await request.json()) as AIQueueMessage;
      try {
        const profile = await getProfileContext(env, "local-user");
        const items = await getPortfolioItems(env, "local-user");
        const { content, modelUsed } = await generateProposalText(env, payload, { profile, job: parseJob(payload), matchedPortfolio: items, tone: profile.tonePreference as any, length: "medium" });
        return new Response(JSON.stringify({ content, modelUsed }), { headers: { "content-type": "application/json" } });
      } catch (err: any) {
         return new Response(JSON.stringify({ error: err.message }), { status: 500, headers: { "content-type": "application/json" } });
      }
    }

    return new Response(
      JSON.stringify({
        message: "AI worker ready",
        endpoints: ["/health", "/test-generate (POST)"]
      }),
      { headers: { "content-type": "application/json" } }
    );
  }
};
