export interface ChromiumSettings {
  headless: boolean;
  timeoutMs: number;
  maxPagesPerRun: number;
  userAgent: string;
}

export interface ScraperSettings {
  enabled: boolean;
  publicOnly: boolean;
  source: "upwork";
  chromium: ChromiumSettings;
}

const DEFAULT_USER_AGENT =
  "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/123.0.0.0 Safari/537.36";

function parseBoolean(input: string | undefined, fallback: boolean): boolean {
  if (!input) return fallback;
  const normalized = input.trim().toLowerCase();
  if (["1", "true", "yes", "on"].includes(normalized)) return true;
  if (["0", "false", "no", "off"].includes(normalized)) return false;
  return fallback;
}

function parseNumber(input: string | undefined, fallback: number): number {
  const parsed = Number(input);
  if (Number.isFinite(parsed) && parsed > 0) return Math.floor(parsed);
  return fallback;
}

export function getScraperSettings(env: Record<string, string | undefined>): ScraperSettings {
  return {
    enabled: parseBoolean(env.SCRAPER_ENABLED, true),
    publicOnly: parseBoolean(env.SCRAPER_PUBLIC_ONLY, false),
    source: "upwork",
    chromium: {
      headless: parseBoolean(env.CHROMIUM_HEADLESS, true),
      timeoutMs: parseNumber(env.CHROMIUM_TIMEOUT_MS, 45000),
      maxPagesPerRun: parseNumber(env.CHROMIUM_MAX_PAGES_PER_RUN, 3),
      userAgent: env.CHROMIUM_USER_AGENT ?? DEFAULT_USER_AGENT
    }
  };
}
