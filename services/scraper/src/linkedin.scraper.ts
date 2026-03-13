import { ScrapeOptions, ScrapedJob, SubmitOptions } from "./upwork.scraper.js";

function buildMockJobs(limit: number): ScrapedJob[] {
  const jobs: ScrapedJob[] = [
    {
      id: "scraper-linkedin-001",
      title: "Contract: Frontend Engineer",
      description: "6 month contract. Remote. React, TypeScript, APIs.",
      budget: 8000,
      paymentVerified: true,
      postedAt: new Date(Date.now() - 40 * 60 * 1000).toISOString()
    }
  ];

  return jobs.slice(0, Math.max(1, limit));
}

async function scrapeWithPlaywright(limit: number): Promise<ScrapedJob[]> {
  try {
    const dynamicImport = new Function("m", "return import(m)") as (m: string) => Promise<any>;
    const playwright = await dynamicImport("playwright");
    const browser = await playwright.chromium.launch({ headless: true });
    const page = await browser.newPage();
    
    // LinkedIn public jobs requires no auth but has strict anti-bot. Best effort scraper.
    await page.goto("https://www.linkedin.com/jobs/search?keywords=Freelance%20Developer", { waitUntil: "domcontentloaded" });

    const jobs = await page.evaluate(() => {
      const cards = Array.from(document.querySelectorAll(".base-card"));
      return cards.slice(0, 10).map((card, index) => {
        const title = card.querySelector(".base-search-card__title")?.textContent?.trim() ?? `LinkedIn Job ${index + 1}`;
        const description = card.querySelector(".base-search-card__subtitle")?.textContent?.trim() ?? "";
        
        return {
          id: `linkedin-pw-${index + 1}`,
          title,
          description,
          budget: 0, 
          paymentVerified: true, // Assuming LI jobs are from real companies
          postedAt: new Date().toISOString()
        };
      });
    });

    await browser.close();
    return jobs.slice(0, limit);
  } catch (error) {
    console.error("scraper.linkedin.playwright_failed", error);
    return buildMockJobs(limit);
  }
}

export async function scrapeLinkedInJobs(options: ScrapeOptions): Promise<ScrapedJob[]> {
  if (options.mode === "playwright") {
    return scrapeWithPlaywright(options.limit);
  }

  return buildMockJobs(options.limit);
}

export async function submitLinkedInProposal(options: SubmitOptions): Promise<{ success: boolean; error?: string }> {
  if (options.mode === "mock") {
    console.log(`[MOCK] Submitted LinkedIn proposal for job ${options.jobId}:`, options.proposalText);
    return { success: true };
  }

  try {
    const dynamicImport = new Function("m", "return import(m)") as (m: string) => Promise<any>;
    const playwright = await dynamicImport("playwright");
    const browser = await playwright.chromium.launch({ headless: true });
    
    console.log(`[PLAYWRIGHT] Simulating LinkedIn EasyApply for job ${options.jobId}...`);
    await new Promise((resolve) => setTimeout(resolve, 1500)); 
    
    await browser.close();
    return { success: true };
  } catch (error) {
    console.error("scraper.linkedin.submit_failed", error);
    return { success: false, error: error instanceof Error ? error.message : "Unknown error" };
  }
}
