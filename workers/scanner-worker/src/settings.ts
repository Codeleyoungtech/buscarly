import { Env } from ".";

export type ScannerSource = "mock" | "playwright" | "upwork"; // Note: 'upwork' string kept for backwards compatibility config if passed, but typically playwright will handle it.

export interface ScannerSettings {
  source: ScannerSource;
  scanLimit: number;
  dedupTtlSeconds: number;
  maxJobAgeMinutes: number;
  playwrightFallbackEnabled: boolean;
  scraperServiceUrl: string | null;
  upworkJobsEndpoint: string;
  upworkTokenConfigured: boolean;
  activePlatforms: ("upwork" | "freelancer" | "linkedin" | "reddit")[];
}

const DEFAULT_DEDUP_TTL_SECONDS = 60 * 60 * 24 * 7;
const DEFAULT_SCAN_LIMIT = 25;
const DEFAULT_MAX_JOB_AGE_MINUTES = 10;
const DEFAULT_UPWORK_JOBS_ENDPOINT = "";
const DEFAULT_SCRAPER_SERVICE_URL = "http://127.0.0.1:8788";

function parseNumber(input: string | undefined, fallback: number): number {
  const parsed = Number(input);
  if (Number.isFinite(parsed) && parsed > 0) {
    return Math.floor(parsed);
  }
  return fallback;
}

function parseBoolean(input: string | undefined, fallback: boolean): boolean {
  if (typeof input !== "string") {
    return fallback;
  }

  const normalized = input.trim().toLowerCase();
  if (["1", "true", "yes", "on"].includes(normalized)) {
    return true;
  }
  if (["0", "false", "no", "off"].includes(normalized)) {
    return false;
  }

  return fallback;
}

function parseSource(input: string | undefined): ScannerSource {
  const normalized = input?.trim().toLowerCase();
  if (normalized === "upwork" || normalized === "playwright" || normalized === "mock") {
    return normalized as ScannerSource;
  }
  return "mock";
}

function parsePlatforms(input: string | undefined): ScannerSettings["activePlatforms"] {
  if (!input) return ["upwork", "freelancer", "linkedin", "reddit"];
  
  const platforms = input.split(",").map(s => s.trim().toLowerCase());
  const valid = platforms.filter(p => ["upwork", "freelancer", "linkedin", "reddit"].includes(p)) as ScannerSettings["activePlatforms"];
  
  return valid.length > 0 ? valid : ["upwork", "freelancer", "linkedin", "reddit"];
}

export function getSettings(env: Env, url?: URL): ScannerSettings {
  const sourceOverride = url?.searchParams.get("source") ?? undefined;
  const source = parseSource(sourceOverride ?? env.SCANNER_SOURCE);
  const scanLimit = parseNumber(env.SCAN_LIMIT, DEFAULT_SCAN_LIMIT);
  const dedupTtlSeconds = parseNumber(env.DEDUP_TTL_SECONDS, DEFAULT_DEDUP_TTL_SECONDS);
  const maxJobAgeMinutes = parseNumber(env.SCAN_MAX_AGE_MINUTES, DEFAULT_MAX_JOB_AGE_MINUTES);
  const playwrightFallbackEnabled = parseBoolean(env.ENABLE_PLAYWRIGHT_FALLBACK, true);
  const scraperServiceUrl = env.SCRAPER_SERVICE_URL ?? DEFAULT_SCRAPER_SERVICE_URL;
  const upworkJobsEndpoint = env.UPWORK_JOBS_ENDPOINT ?? DEFAULT_UPWORK_JOBS_ENDPOINT;
  const upworkTokenConfigured = Boolean(env.UPWORK_ACCESS_TOKEN);

  return {
    source,
    scanLimit,
    dedupTtlSeconds,
    maxJobAgeMinutes,
    playwrightFallbackEnabled,
    scraperServiceUrl,
    upworkJobsEndpoint,
    upworkTokenConfigured,
    activePlatforms: parsePlatforms(env.ACTIVE_PLATFORMS)
  };
}
