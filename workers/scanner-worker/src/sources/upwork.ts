import { PlatformJob } from "./types";
import { normalizeJob } from "./mock";
import { ScannerSettings } from "../settings";
import { Env } from "../index";

export async function fetchUpworkJobs(settings: ScannerSettings, env: Env): Promise<PlatformJob[]> {
  if (!env.UPWORK_ACCESS_TOKEN) {
    throw new Error("UPWORK_ACCESS_TOKEN not configured");
  }
  if (!settings.upworkJobsEndpoint) {
    throw new Error("UPWORK_JOBS_ENDPOINT not configured");
  }

  const queryJoiner = settings.upworkJobsEndpoint.includes("?") ? "&" : "?";
  const url = `${settings.upworkJobsEndpoint}${queryJoiner}limit=${settings.scanLimit}`;
  const response = await fetch(url, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${env.UPWORK_ACCESS_TOKEN}`,
      Accept: "application/json"
    }
  });

  if (!response.ok) {
    throw new Error(`Upwork API request failed: ${response.status}`);
  }

  const body = (await response.json()) as Record<string, unknown>;
  const rawJobs = Array.isArray(body.jobs) ? body.jobs : Array.isArray(body.results) ? body.results : [];
  const jobs = rawJobs.map(j => normalizeJob(j, "upwork")).filter((job): job is PlatformJob => job !== null);

  return jobs.slice(0, settings.scanLimit);
}
