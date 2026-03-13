import { Env } from "./index";
import { PlatformJob } from "./sources/types";
import { ScannerSettings } from "./settings";
import { fetchMockJobs } from "./sources/mock";
import { fetchUpworkJobs } from "./sources/upwork";
import { fetchPlaywrightJobs } from "./sources/playwright";

function isRecent(postedAt: string, maxAgeMinutes: number): boolean {
  const postedMs = Date.parse(postedAt);
  if (Number.isNaN(postedMs)) {
    return false;
  }
  const ageMs = Date.now() - postedMs;
  return ageMs <= maxAgeMinutes * 60 * 1000;
}

export async function fetchJobs(settings: ScannerSettings, env: Env): Promise<{ jobs: PlatformJob[]; fallbackUsed: boolean; platformsHit: string[] }> {
  if (settings.source === "mock") {
    return { jobs: await fetchMockJobs(), fallbackUsed: false, platformsHit: ["mock"] };
  }

  let allJobs: PlatformJob[] = [];
  let fallbackUsed = false;
  let platformsHit: string[] = [];

  for (const platform of settings.activePlatforms) {
    if (settings.source === "playwright" || platform !== "upwork") {
      // All other platforms and forced playwright use the scraper service
      try {
        const platformJobs = await fetchPlaywrightJobs(settings, platform);
        allJobs = [...allJobs, ...platformJobs];
        platformsHit.push(platform);
      } catch (e) {
        console.error(`Failed fetching from ${platform} via playwright`, e);
      }
    } else {
       // Only Upwork attempts its native API path first unless source is forced to playwright
      try {
        const upworkJobs = await fetchUpworkJobs(settings, env);
        if (upworkJobs.length > 0 || !settings.playwrightFallbackEnabled) {
          allJobs = [...allJobs, ...upworkJobs];
          platformsHit.push("upwork");
        } else {
           throw new Error("No jobs found via Upwork API");
        }
      } catch (error) {
        if (!settings.playwrightFallbackEnabled) {
           console.error("Upwork API failed and fallback disabled");
        } else {
           // Fallback
           try {
             const fallbackJobs = await fetchPlaywrightJobs(settings, "upwork");
             allJobs = [...allJobs, ...fallbackJobs];
             fallbackUsed = true;
             platformsHit.push("upwork-fallback");
           } catch(fbError) {
             console.error("Upwork fallback fetch failed", fbError);
           }
        }
      }
    }
  }

  const recentJobs = allJobs.filter((job) => isRecent(job.postedAt, settings.maxJobAgeMinutes));

  return { jobs: recentJobs, fallbackUsed, platformsHit };
}
