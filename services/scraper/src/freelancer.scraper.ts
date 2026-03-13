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

async function scrapeWithPlaywright(limit: number): Promise<ScrapedJob[]> {
  try {
    const dynamicImport = new Function("m", "return import(m)") as (m: string) => Promise<any>;
    const playwright = await dynamicImport("playwright");
    const browser = await playwright.chromium.launch({ headless: true });
    const page = await browser.newPage();
    
    // Freelancer job search page
    await page.goto("https://www.freelancer.com/jobs/", { waitUntil: "domcontentloaded" });

    const jobs = await page.evaluate(() => {
      const cards = Array.from(document.querySelectorAll(".JobSearchCard-item"));
      return cards.slice(0, 10).map((card, index) => {
        const title = card.querySelector(".JobSearchCard-primary-heading, a")?.textContent?.trim() ?? `Freelancer Job ${index + 1}`;
        const description = card.querySelector(".JobSearchCard-primary-description")?.textContent?.trim().slice(0, 300) ?? "";
        
        return {
          id: `freelancer-pw-${index + 1}`,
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
    console.error("scraper.freelancer.playwright_failed", error);
    return buildMockJobs(limit);
  }
}

export async function scrapeFreelancerJobs(options: ScrapeOptions): Promise<ScrapedJob[]> {
  if (options.mode === "playwright") {
    return scrapeWithPlaywright(options.limit);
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
