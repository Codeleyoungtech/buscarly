import { getSettings, updateSettings } from "./features/settings/settings.service";
import { listProposals, submitProposal, updateProposalStatus } from "./features/proposals/proposals.service";
import { getDashboardSummary } from "./features/dashboard/dashboard.service";

export interface Env {
  DB: D1Database;
  DEFAULT_USER_ID?: string;
  SCRAPER_SERVICE_URL?: string;
}

const FALLBACK_USER_ID = "local-user";
const FALLBACK_USER_EMAIL = "local-user@prospectai.local";

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "content-type": "application/json",
      "access-control-allow-origin": "*",
      "access-control-allow-methods": "GET,POST,PUT,OPTIONS",
      "access-control-allow-headers": "content-type"
    }
  });
}

// Temporary auth mock until full JWT integration is added
async function authenticateUser(request: Request, env: Env): Promise<string> {
  const authHeader = request.headers.get("Authorization");
  if (authHeader && authHeader.startsWith("Bearer ")) {
    // Basic API Key / Bearer mock validation could happen here.
    // Return a mocked resolved ID for now
    return env.DEFAULT_USER_ID || FALLBACK_USER_ID;
  }
  return env.DEFAULT_USER_ID || FALLBACK_USER_ID;
}

async function ensureUserExists(env: Env, userId: string): Promise<void> {
  await env.DB.prepare(
    `
      INSERT OR IGNORE INTO users (id, email, plan_tier, created_at)
      VALUES (?, ?, 'free', ?)
    `
  )
    .bind(userId, FALLBACK_USER_EMAIL, Date.now())
    .run();

  await env.DB.prepare(
    `
      INSERT OR IGNORE INTO profiles (user_id, skills, min_budget, tone_preference, daily_connect_budget)
      VALUES (?, ?, ?, ?, ?)
    `
  )
    .bind(userId, JSON.stringify(["ionic", "react", "typescript"]), 300, "conversational", 10)
    .run();
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    if (request.method === "OPTIONS") {
      return json({ ok: true });
    }

    const userId = await authenticateUser(request, env);
    await ensureUserExists(env, userId);

    if (url.pathname === "/health") {
      return json({ status: "ok", service: "api-gateway" });
    }

    if (url.pathname === "/settings" && request.method === "GET") {
      const settings = await getSettings(env, userId);
      return json(settings);
    }

    if (url.pathname === "/settings" && request.method === "PUT") {
      const payload = (await request.json()) as any;
      const updated = await updateSettings(env, userId, payload);
      return json(updated);
    }

    if (url.pathname === "/proposals" && request.method === "GET") {
      const status = url.searchParams.get("status");
      const proposals = await listProposals(env, userId, status);
      return json({ proposals });
    }

    if (url.pathname.startsWith("/proposals/") && request.method === "POST") {
      const parts = url.pathname.split("/").filter(Boolean);
      if (parts.length === 3) {
        const proposalId = parts[1];
        const action = parts[2];
        if (action === "send") {
          try {
            await submitProposal(env, userId, proposalId);
            await updateProposalStatus(env, userId, proposalId, "sent");
            return json({ ok: true, proposalId, status: "sent" });
          } catch (error) {
            const message = error instanceof Error ? error.message : "Proposal send failed";
            return json({ error: message }, 502);
          }
        }
        if (action === "dismiss") {
          await updateProposalStatus(env, userId, proposalId, "dismissed");
          return json({ ok: true, proposalId, status: "dismissed" });
        }
      }
    }

    if (url.pathname === "/dashboard/summary" && request.method === "GET") {
      const summary = await getDashboardSummary(env, userId);
      return json(summary);
    }

    return json({ error: "Not found" }, 404);
  }
};
