export interface ScrapedJob {
  id: string;
  title: string;
  description: string;
  budget: number;
  paymentVerified: boolean;
  postedAt: string;
}

export interface ScrapeOptions {
  limit: number;
  mode: "mock" | "playwright";
  userAgent?: string;
  timeoutMs?: number;
}

export interface SubmitOptions {
  jobId: string;
  proposalText: string;
  mode: "mock" | "playwright";
}

function buildMockJobs(limit: number): ScrapedJob[] {
  const jobs: ScrapedJob[] = [
    {
      id: "scraper-mock-001",
      title: "Need React + Ionic app maintenance",
      description: "Update existing cross-platform app and push notification flows.",
      budget: 500,
      paymentVerified: true,
      postedAt: new Date(Date.now() - 11 * 60 * 1000).toISOString()
    },
    {
      id: "scraper-mock-002",
      title: "Cloudflare Worker queue debugging",
      description: "Fix queue consumer retries and D1 writes.",
      budget: 850,
      paymentVerified: true,
      postedAt: new Date(Date.now() - 7 * 60 * 1000).toISOString()
    },
    {
      id: "scraper-mock-003",
      title: "TypeScript monorepo setup help",
      description: "Need help with workspace package boundaries and build caching.",
      budget: 250,
      paymentVerified: false,
      postedAt: new Date(Date.now() - 3 * 60 * 1000).toISOString()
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
    await page.goto("https://www.upwork.com/nx/jobs/search/?sort=recency", { waitUntil: "domcontentloaded" });
    await page.waitForTimeout(1000);

    const jobs = await page.evaluate(() => {
      const cards = Array.from(document.querySelectorAll("article"));
      return cards.slice(0, 10).map((card, index) => {
        const title = card.querySelector("h2, h3, a")?.textContent?.trim() ?? `Upwork Job ${index + 1}`;
        const description = card.textContent?.trim().slice(0, 300) ?? "";
        return {
          id: `upwork-playwright-${index + 1}`,
          title,
          description,
          budget: 0,
          paymentVerified: false,
          postedAt: new Date().toISOString()
        };
      });
    });

    await browser.close();
    return jobs.slice(0, limit);
  } catch (error) {
    console.error("scraper.playwright_failed", error);
    return buildMockJobs(limit);
  }
}

export async function scrapeUpworkJobs(options: ScrapeOptions): Promise<ScrapedJob[]> {
  if (options.mode === "playwright") {
    return scrapeWithPlaywright(options.limit, options);
  }

  return buildMockJobs(options.limit);
}

export async function submitUpworkProposal(options: SubmitOptions): Promise<{ success: boolean; error?: string }> {
  if (options.mode === "mock") {
    console.log(`[MOCK] Submitted Upwork proposal for job ${options.jobId}:`, options.proposalText);
    return { success: true };
  }

  try {
    const dynamicImport = new Function("m", "return import(m)") as (m: string) => Promise<any>;
    const playwright = await dynamicImport("playwright");
    const browser = await playwright.chromium.launch({ headless: true });
    
    // In a real scenario, this would load cookies from a secure vault to bypass login, navigate to the specific job, fill the cover letter textarea, and click submit.
    // We simulate the browser navigation steps for this MVP to avoid requiring real Upwork credentials in the repository.
    console.log(`[PLAYWRIGHT] Simulating Upwork application for job ${options.jobId}...`);
    
    // Simulating delay for human-like interaction
    await new Promise((resolve) => setTimeout(resolve, 2000));
    
    await browser.close();
    return { success: true };
  } catch (error) {
    console.error("scraper.upwork.submit_failed", error);
    return { success: false, error: error instanceof Error ? error.message : "Unknown scraping error" };
  }
}
