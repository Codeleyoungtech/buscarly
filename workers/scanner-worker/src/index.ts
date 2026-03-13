import { getSettings } from "./settings";
import { fetchJobs } from "./fetcher";
import { PlatformJob } from "./sources/types";

export interface Env {
  JOBS_KV: KVNamespace;
  JOBS_QUEUE: Queue;
  SCANNER_SOURCE?: string;
  SCAN_LIMIT?: string;
  DEDUP_TTL_SECONDS?: string;
  SCAN_MAX_AGE_MINUTES?: string;
  ENABLE_PLAYWRIGHT_FALLBACK?: string;
  SCRAPER_SERVICE_URL?: string;
  UPWORK_JOBS_ENDPOINT?: string;
  UPWORK_ACCESS_TOKEN?: string;
  ACTIVE_PLATFORMS?: string;
}

interface ScannerQueueMessage extends PlatformJob {
  scannedAt: string;
}

interface ScanResult {
  source: string;
  fallbackUsed: boolean;
  fetched: number;
  deduped: number;
  enqueued: number;
  newJobs: number;
  platformsHit: string[];
}

function buildDedupKey(job: PlatformJob): string {
  return `job:${job.platform}:${job.id}`;
}

async function runScan(env: Env, url?: URL): Promise<ScanResult> {
  const settings = getSettings(env, url);
  const { jobs, fallbackUsed, platformsHit } = await fetchJobs(settings, env);

  let deduped = 0;
  let enqueued = 0;

  for (const job of jobs) {
    const dedupKey = buildDedupKey(job);
    const seen = await env.JOBS_KV.get(dedupKey);

    if (seen) {
      deduped += 1;
      continue;
    }

    const message: ScannerQueueMessage = {
      ...job,
      scannedAt: new Date().toISOString()
    };

    await env.JOBS_QUEUE.send(message);
    await env.JOBS_KV.put(dedupKey, message.scannedAt, { expirationTtl: settings.dedupTtlSeconds });
    enqueued += 1;
  }

  return {
    source: settings.source,
    fallbackUsed,
    fetched: jobs.length,
    deduped,
    enqueued,
    newJobs: enqueued,
    platformsHit
  };
}

export default {
  async scheduled(_controller: ScheduledController, env: Env): Promise<void> {
    const result = await runScan(env);
    console.log("scan.completed", JSON.stringify(result));
  },

  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname === "/health") {
      return new Response(JSON.stringify({ status: "ok", service: "scanner-worker" }), {
        headers: { "content-type": "application/json" }
      });
    }

    if (url.pathname === "/settings") {
      const settings = getSettings(env, url);
      return new Response(JSON.stringify(settings), {
        headers: { "content-type": "application/json" }
      });
    }

    if (url.pathname === "/scan" && (request.method === "POST" || request.method === "GET")) {
      try {
        const result = await runScan(env, url);
        return new Response(JSON.stringify(result), {
          status: 200,
          headers: { "content-type": "application/json" }
        });
      } catch (error) {
        const message = error instanceof Error ? error.message : "Unknown scanner error";
        return new Response(JSON.stringify({ error: message }), {
          status: 500,
          headers: { "content-type": "application/json" }
        });
      }
    }

    return new Response(
      JSON.stringify({
        message: "Scanner worker ready (Multi-Platform)",
        endpoints: ["/health", "/settings", "/scan (GET|POST)"]
      }),
      { headers: { "content-type": "application/json" } }
    );
  }
};
