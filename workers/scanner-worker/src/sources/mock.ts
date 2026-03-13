import { PlatformJob } from "./types";

export function normalizeJob(record: unknown, defaultPlatform: PlatformJob["platform"] = "upwork"): PlatformJob | null {
  if (!record || typeof record !== "object") {
    return null;
  }

  const item = record as Record<string, unknown>;
  const id = String(item.id ?? item.uid ?? item.jobId ?? "").trim();
  const title = String(item.title ?? "").trim();
  const description = String(item.description ?? item.summary ?? "").trim();
  const budgetRaw = Number(item.budget ?? item.amount ?? 0);
  const budget = Number.isFinite(budgetRaw) ? Math.max(0, Math.round(budgetRaw)) : 0;
  const paymentVerified = Boolean(item.paymentVerified ?? item.payment_verified ?? false);
  const postedAtRaw = item.postedAt ?? item.posted_at ?? item.createdAt ?? new Date().toISOString();
  const postedAt = new Date(String(postedAtRaw)).toISOString();
  const platform = (item.platform as PlatformJob["platform"]) ?? defaultPlatform;

  if (!id || !title || !description) {
    return null;
  }

  return {
    id,
    platform,
    title,
    description,
    budget,
    paymentVerified,
    postedAt
  };
}

export async function fetchMockJobs(): Promise<PlatformJob[]> {
  return [
    {
      id: "mock-upwork-001",
      platform: "upwork",
      title: "Build Ionic + React app with Firebase notifications",
      description: "Need a developer to build cross-platform app with Ionic, React, and push notifications.",
      budget: 700,
      paymentVerified: true,
      postedAt: new Date(Date.now() - 15 * 60 * 1000).toISOString()
    },
    {
      id: "mock-freelancer-001",
      platform: "freelancer",
      title: "Cloudflare Worker API for SaaS backend",
      description: "Looking for Hono + D1 experience. Implement queue consumers and scoring logic.",
      budget: 1200,
      paymentVerified: true,
      postedAt: new Date(Date.now() - 9 * 60 * 1000).toISOString()
    },
    {
      id: "mock-reddit-001",
      platform: "reddit",
      title: "[Hiring] Fix TypeScript errors in monorepo",
      description: "Need help setting up Turborepo package boundaries and TypeScript path aliases. $300.",
      budget: 300,
      paymentVerified: false,
      postedAt: new Date(Date.now() - 4 * 60 * 1000).toISOString()
    }
  ];
}
