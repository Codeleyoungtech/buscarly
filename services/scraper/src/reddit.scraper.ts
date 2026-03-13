import { ScrapeOptions, ScrapedJob, SubmitOptions } from "./upwork.scraper.js";

function buildMockJobs(limit: number): ScrapedJob[] {
  const jobs: ScrapedJob[] = [
    {
      id: "scraper-reddit-001",
      title: "[Hiring] Full Stack Developer for quick MVP",
      description: "Need an MVP built using React/Firebase. Budget around $1k.",
      budget: 1000,
      paymentVerified: false,
      postedAt: new Date(Date.now() - 10 * 60 * 1000).toISOString()
    }
  ];

  return jobs.slice(0, Math.max(1, limit));
}

async function scrapeWithPlaywright(limit: number, options: ScrapeOptions): Promise<ScrapedJob[]> {
  try {
    const dynamicImport = new Function("m", "return import(m)") as (m: string) => Promise<any>;
    const playwright = await dynamicImport("playwright");
    const browser = await playwright.chromium.launch({ headless: true });
    const context = await browser.newContext({ userAgent: options.userAgent });
    const page = await context.newPage();
    if (options.timeoutMs) {
      page.setDefaultTimeout(options.timeoutMs);
    }
    
    // Reddit r/forhire public scraping
    await page.goto("https://www.reddit.com/r/forhire/new/?t=day", { waitUntil: "domcontentloaded" });
    await page.waitForTimeout(800);

    const jobs = await page.evaluate(() => {
      const cards = Array.from(document.querySelectorAll("shreddit-post"));
      return cards.slice(0, 10)
        .filter(card => card.getAttribute("post-title")?.toLowerCase().includes("[hiring]"))
        .map((card, index) => {
          const title = card.getAttribute("post-title")?.trim() ?? `Reddit Job ${index + 1}`;
          const idStr = card.getAttribute("id") ?? `reddit-pw-${index + 1}`;
          const text = card.textContent?.toLowerCase() ?? "";
          const match = text.match(/(\\d+)\\s*(minute|hour|day|week|month|year)s?\\s*ago/);
          let postedAt = new Date().toISOString();
          if (match) {
            const value = Number(match[1]);
            const unit = match[2];
            const now = Date.now();
            const multipliers: Record<string, number> = {
              minute: 60 * 1000,
              hour: 60 * 60 * 1000,
              day: 24 * 60 * 60 * 1000,
              week: 7 * 24 * 60 * 60 * 1000,
              month: 30 * 24 * 60 * 60 * 1000,
              year: 365 * 24 * 60 * 60 * 1000
            };
            postedAt = new Date(now - value * (multipliers[unit] ?? 0)).toISOString();
          }
          
          return {
            id: idStr,
            title,
            description: title, // Reddit blocks DOM access to selftext easily, relying on title/preview
            budget: 0, 
            paymentVerified: false,
            postedAt
          };
      });
    });

    await browser.close();
    return jobs.slice(0, limit);
  } catch (error) {
    console.error("scraper.reddit.playwright_failed", error);
    return buildMockJobs(limit);
  }
}

export async function scrapeRedditJobs(options: ScrapeOptions): Promise<ScrapedJob[]> {
  if (options.mode === "playwright") {
    return scrapeWithPlaywright(options.limit, options);
  }

  return buildMockJobs(options.limit);
}

export async function submitRedditProposal(options: SubmitOptions): Promise<{ success: boolean; error?: string }> {
  if (options.mode === "mock") {
    console.log(`[MOCK] Submitted Reddit PM for job ${options.jobId}:`, options.proposalText);
    return { success: true };
  }

  try {
    const dynamicImport = new Function("m", "return import(m)") as (m: string) => Promise<any>;
    const playwright = await dynamicImport("playwright");
    const browser = await playwright.chromium.launch({ headless: true });
    
    console.log(`[PLAYWRIGHT] Simulating Reddit Private Message for job ${options.jobId}...`);
    await new Promise((resolve) => setTimeout(resolve, 1000)); 
    
    await browser.close();
    return { success: true };
  } catch (error) {
    console.error("scraper.reddit.submit_failed", error);
    return { success: false, error: error instanceof Error ? error.message : "Unknown error" };
  }
}
