import { PlatformJob } from "./types";
import { normalizeJob } from "./mock";
import { ScannerSettings } from "../settings";

export async function fetchPlaywrightJobs(
  settings: ScannerSettings,
  platform: PlatformJob["platform"]
): Promise<PlatformJob[]> {
  if (!settings.scraperServiceUrl) {
    throw new Error("SCRAPER_SERVICE_URL not configured");
  }

  const url = `${settings.scraperServiceUrl}/scrape/${platform}?limit=${settings.scanLimit}`;
  const response = await fetch(url, {
    method: "GET",
    headers: { Accept: "application/json" }
  });

  if (!response.ok) {
    throw new Error(`Scraper service request to ${platform} failed: ${response.status}`);
  }

  const body = (await response.json()) as Record<string, unknown>;
  const rawJobs = Array.isArray(body.jobs) ? body.jobs : Array.isArray(body.data) ? body.data : [];
  const jobs = rawJobs.map((j) => normalizeJob(j, platform)).filter((job): job is PlatformJob => job !== null);

  return jobs.slice(0, settings.scanLimit);
}
