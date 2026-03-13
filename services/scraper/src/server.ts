import { getScraperSettings } from "./settings.js";
import { scrapeUpworkJobs, submitUpworkProposal } from "./upwork.scraper.js";
import { scrapeFreelancerJobs, submitFreelancerProposal } from "./freelancer.scraper.js";
import { scrapeLinkedInJobs, submitLinkedInProposal } from "./linkedin.scraper.js";
import { scrapeRedditJobs, submitRedditProposal } from "./reddit.scraper.js";
import { createServer } from "node:http";
import { URL } from "node:url";

export async function startScraperService(env: Record<string, string | undefined> = {}): Promise<{
  status: string;
  settings: ReturnType<typeof getScraperSettings>;
}> {
  return {
    status: "scraper-service-ready",
    settings: getScraperSettings(env)
  };
}

export async function scrapeNow(env: Record<string, string | undefined> = {}): Promise<{
  jobs: Awaited<ReturnType<typeof scrapeUpworkJobs>>;
  settings: ReturnType<typeof getScraperSettings>;
}> {
  const settings = getScraperSettings(env);
  const jobs = await scrapeUpworkJobs({
    limit: settings.chromium.maxPagesPerRun,
    mode: settings.enabled ? "playwright" : "mock"
  });
  return { jobs, settings };
}

function getPort(env: Record<string, string | undefined>): number {
  const parsed = Number(env.PORT);
  if (Number.isFinite(parsed) && parsed > 0) {
    return Math.floor(parsed);
  }
  return 8788;
}

export async function runHttpServer(env: Record<string, string | undefined> = {}): Promise<void> {
  const settings = getScraperSettings(env);
  const port = getPort(env);

  const server = createServer(async (req, res) => {
    const method = req.method ?? "GET";
    const requestUrl = new URL(req.url ?? "/", `http://127.0.0.1:${port}`);

    res.setHeader("content-type", "application/json");

    if (requestUrl.pathname === "/health" && method === "GET") {
      res.writeHead(200);
      res.end(JSON.stringify({ status: "ok", service: "scraper", settings }));
      return;
    }

    if (requestUrl.pathname === "/settings" && method === "GET") {
      res.writeHead(200);
      res.end(JSON.stringify(settings));
      return;
    }

    if (requestUrl.pathname === "/scrape/upwork" && method === "GET") {
      const limitParam = Number(requestUrl.searchParams.get("limit"));
      const limit = Number.isFinite(limitParam) && limitParam > 0 ? Math.floor(limitParam) : settings.chromium.maxPagesPerRun;
      const mode = settings.enabled ? "playwright" : "mock";
      const jobs = await scrapeUpworkJobs({ limit, mode, userAgent: settings.chromium.userAgent, timeoutMs: settings.chromium.timeoutMs });
      res.writeHead(200);
      res.end(JSON.stringify({ jobs, source: mode }));
      return;
    }

    if (requestUrl.pathname === "/scrape/freelancer" && method === "GET") {
      const limitParam = Number(requestUrl.searchParams.get("limit"));
      const limit = Number.isFinite(limitParam) && limitParam > 0 ? Math.floor(limitParam) : settings.chromium.maxPagesPerRun;
      const mode = settings.enabled ? "playwright" : "mock";
      const jobs = await scrapeFreelancerJobs({ limit, mode, userAgent: settings.chromium.userAgent, timeoutMs: settings.chromium.timeoutMs });
      res.writeHead(200);
      res.end(JSON.stringify({ jobs, source: mode }));
      return;
    }

    if (requestUrl.pathname === "/scrape/linkedin" && method === "GET") {
      const limitParam = Number(requestUrl.searchParams.get("limit"));
      const limit = Number.isFinite(limitParam) && limitParam > 0 ? Math.floor(limitParam) : settings.chromium.maxPagesPerRun;
      const mode = settings.enabled ? "playwright" : "mock";
      const jobs = await scrapeLinkedInJobs({ limit, mode, userAgent: settings.chromium.userAgent, timeoutMs: settings.chromium.timeoutMs });
      res.writeHead(200);
      res.end(JSON.stringify({ jobs, source: mode }));
      return;
    }

    if (requestUrl.pathname === "/scrape/reddit" && method === "GET") {
      const limitParam = Number(requestUrl.searchParams.get("limit"));
      const limit = Number.isFinite(limitParam) && limitParam > 0 ? Math.floor(limitParam) : settings.chromium.maxPagesPerRun;
      const mode = settings.enabled ? "playwright" : "mock";
      const jobs = await scrapeRedditJobs({ limit, mode, userAgent: settings.chromium.userAgent, timeoutMs: settings.chromium.timeoutMs });
      res.writeHead(200);
      res.end(JSON.stringify({ jobs, source: mode }));
      return;
    }

    if (method === "POST" && requestUrl.pathname.startsWith("/submit/")) {
      if (settings.publicOnly) {
        res.writeHead(403);
        res.end(JSON.stringify({ error: "SCRAPER_PUBLIC_ONLY enabled. Submissions are disabled." }));
        return;
      }
      const chunks: Buffer[] = [];
      for await (const chunk of req) {
        chunks.push(typeof chunk === "string" ? Buffer.from(chunk) : chunk);
      }
      
      try {
        const payload = JSON.parse(Buffer.concat(chunks).toString()) as { jobId: string; proposalText: string; };
        const mode: "mock" | "playwright" = settings.enabled ? "playwright" : "mock";
        const options = { jobId: payload.jobId, proposalText: payload.proposalText, mode };

        let result: { success: boolean; error?: string } = { success: false, error: "Unsupported platform" };

        if (requestUrl.pathname === "/submit/upwork") {
          result = await submitUpworkProposal(options);
        } else if (requestUrl.pathname === "/submit/freelancer") {
          result = await submitFreelancerProposal(options);
        } else if (requestUrl.pathname === "/submit/linkedin") {
          result = await submitLinkedInProposal(options);
        } else if (requestUrl.pathname === "/submit/reddit") {
          result = await submitRedditProposal(options);
        }
        
        if (result.success) {
          res.writeHead(200);
          res.end(JSON.stringify(result));
        } else {
           res.writeHead(500);
           res.end(JSON.stringify(result));
        }
      } catch (err: any) {
        res.writeHead(400);
        res.end(JSON.stringify({ error: "Invalid JSON payload", details: err.message }));
      }
      return;
    }

    res.writeHead(404);
    res.end(JSON.stringify({ error: "Not found" }));
  });

  await new Promise<void>((resolve) => {
    server.listen(port, "0.0.0.0", () => {
      console.log(`scraper.http_ready port=${port}`);
      resolve();
    });
  });
}

if (process.argv[1]?.endsWith("server.js")) {
  runHttpServer(process.env as Record<string, string | undefined>).catch((error) => {
    console.error("scraper.http_failed", error);
    process.exit(1);
  });
}
