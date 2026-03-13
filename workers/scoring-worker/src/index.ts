import { computeScore } from "./scoring/index.js";
import { Env, ScannerQueueMessage, AIQueueMessage, ScoreResult } from "./types.js";

const DEFAULT_SCORE_THRESHOLD = 65;

function parseNumber(value: string | undefined, fallback: number): number {
  const parsed = Number(value);
  if (Number.isFinite(parsed)) {
    return parsed;
  }
  return fallback;
}

async function persistJob(env: Env, job: ScannerQueueMessage, score: ScoreResult): Promise<void> {
  const postedAtMs = Date.parse(job.postedAt);
  const postedAt = Number.isNaN(postedAtMs) ? Date.now() : postedAtMs;

  await env.DB.prepare(
    `
      INSERT INTO jobs (
        id,
        external_id,
        platform,
        title,
        description,
        budget,
        client_score,
        match_score,
        posted_at
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(external_id) DO UPDATE SET
        title = excluded.title,
        description = excluded.description,
        budget = excluded.budget,
        client_score = excluded.client_score,
        match_score = excluded.match_score,
        posted_at = excluded.posted_at
    `
  )
    .bind(
      job.id,
      job.id,
      job.platform,
      job.title,
      job.description,
      Math.round(job.budget),
      score.breakdown.paymentVerified + score.breakdown.clientHireRate,
      score.total,
      postedAt
    )
    .run();
}

async function handleMessage(message: Message<unknown>, env: Env): Promise<void> {
  const payload = message.body as ScannerQueueMessage;
  const score = computeScore(payload, env);
  const threshold = parseNumber(env.SCORE_THRESHOLD, DEFAULT_SCORE_THRESHOLD);

  await persistJob(env, payload, score);

  if (score.total >= threshold) {
    const nextMessage: AIQueueMessage = {
      ...payload,
      score: score.total,
      scoreBreakdown: score.breakdown
    };
    await env.AI_QUEUE.send(nextMessage);
  }
}

export default {
  async queue(batch: MessageBatch<unknown>, env: Env): Promise<void> {
    for (const message of batch.messages) {
      try {
        await handleMessage(message, env);
        message.ack();
      } catch (error) {
        console.error("score.failed", error);
        message.retry();
      }
    }
  },

  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname === "/health") {
      return new Response(JSON.stringify({ status: "ok", service: "scoring-worker" }), {
        headers: { "content-type": "application/json" }
      });
    }

    if (url.pathname === "/score" && request.method === "POST") {
      try {
        const payload = (await request.json()) as ScannerQueueMessage;
        const result = computeScore(payload, env);
        return new Response(JSON.stringify(result), {
          headers: { "content-type": "application/json" }
        });
      } catch (error) {
        const message = error instanceof Error ? error.message : "Invalid score payload";
        return new Response(JSON.stringify({ error: message }), {
          status: 400,
          headers: { "content-type": "application/json" }
        });
      }
    }

    return new Response(
      JSON.stringify({
        message: "Scoring worker ready",
        endpoints: ["/health", "/score (POST)"]
      }),
      { headers: { "content-type": "application/json" } }
    );
  }
};
