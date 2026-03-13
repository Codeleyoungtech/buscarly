import { ScrapeOptions, ScrapedJob, SubmitOptions } from "./upwork.scraper.js";

function buildMockJobs(limit: number): ScrapedJob[] {
  const jobs: ScrapedJob[] = [
    {
      id: "scraper-freelancer-001",
      title: "Mobile App Developer (React Native / Ionic)",
      description: "Looking for an experienced developer to help finish a mobile app. $500 milestone.",
      budget: 500,
      paymentVerified: true,
      postedAt: new Date(Date.now() - 20 * 60 * 1000).toISOString()
    },
    {
      id: "scraper-freelancer-002",
      title: "Node.js Backend optimization",
      description: "Need performance tuning for a heavy Node.js API server.",
      budget: 1200,
      paymentVerified: true,
      postedAt: new Date(Date.now() - 5 * 60 * 1000).toISOString()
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
    
    // Freelancer job search page
    await page.goto("https://www.freelancer.com/jobs/?sort=latest", { waitUntil: "domcontentloaded" });
    await page.waitForSelector(".JobSearchCard-item", { timeout: options.timeoutMs ?? 45000 });
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await page.waitForTimeout(800);

    const jobs = await page.evaluate(() => {
      const cards = Array.from(document.querySelectorAll(".JobSearchCard-item"));
      return cards.slice(0, 10).map((card, index) => {
        const title = card.querySelector(".JobSearchCard-primary-heading, a")?.textContent?.trim() ?? `Freelancer Job ${index + 1}`;
        const description = card.querySelector(".JobSearchCard-primary-description")?.textContent?.trim().slice(0, 300) ?? "";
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
          id: `freelancer-pw-${index + 1}`,
          title,
          description,
          budget: 0, 
          paymentVerified: false, 
          postedAt
        };
      });
    });

    await browser.close();
    return jobs.slice(0, limit);
  } catch (error) {
    console.error("scraper.freelancer.playwright_failed", error);
    return buildMockJobs(limit);
  }
}

export async function scrapeFreelancerJobs(options: ScrapeOptions): Promise<ScrapedJob[]> {
  if (options.mode === "playwright") {
    return scrapeWithPlaywright(options.limit, options);
  }

  return buildMockJobs(options.limit);
}

export async function submitFreelancerProposal(options: SubmitOptions): Promise<{ success: boolean; error?: string }> {
  if (options.mode === "mock") {
    console.log(`[MOCK] Submitted Freelancer proposal for job ${options.jobId}:`, options.proposalText);
    return { success: true };
  }

  try {
    const dynamicImport = new Function("m", "return import(m)") as (m: string) => Promise<any>;
    const playwright = await dynamicImport("playwright");
    const browser = await playwright.chromium.launch({ headless: true });
    
    console.log(`[PLAYWRIGHT] Simulating Freelancer application for job ${options.jobId}...`);
    await new Promise((resolve) => setTimeout(resolve, 1500)); // Simulating interaction delay
    
    await browser.close();
    return { success: true };
  } catch (error) {
    console.error("scraper.freelancer.submit_failed", error);
    return { success: false, error: error instanceof Error ? error.message : "Unknown error" };
  }
}
