import { readFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";

function parseEnvFile(filePath) {
  const content = readFileSync(filePath, "utf8");
  const env = {};
  for (const line of content.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    const value = trimmed.slice(eq + 1).trim();
    if (key) env[key] = value;
  }
  return env;
}

function resolveEnv(args) {
  let filePath = null;
  for (let i = 0; i < args.length; i += 1) {
    const arg = args[i];
    if (arg === "--file" || arg === "-f") {
      filePath = args[i + 1] ?? null;
      i += 1;
    }
  }

  const env = { ...process.env };
  if (filePath) {
    const fullPath = resolve(process.cwd(), filePath);
    if (!existsSync(fullPath)) {
      console.error(`Missing env file: ${fullPath}`);
      process.exit(1);
    }
    Object.assign(env, parseEnvFile(fullPath));
  }

  return env;
}

function requireVar(env, name, errors, condition = true) {
  if (!condition) return;
  if (!env[name]) {
    errors.push(name);
  }
}

function hasAny(env, names) {
  return names.some((name) => Boolean(env[name]));
}

const env = resolveEnv(process.argv.slice(2));
const errors = [];
const warnings = [];

const scannerSource = (env.SCANNER_SOURCE || "mock").toLowerCase();
const notificationProvider = (env.NOTIFICATION_PROVIDER || "log").toLowerCase();
const autoApplyEnabled = (env.AUTO_APPLY_ENABLED || "false").toLowerCase() === "true";

// Scanner requirements
if (scannerSource === "upwork") {
  requireVar(env, "UPWORK_ACCESS_TOKEN", errors, true);
  requireVar(env, "UPWORK_JOBS_ENDPOINT", errors, true);
}

requireVar(env, "SCRAPER_SERVICE_URL", errors, true);
requireVar(env, "ACTIVE_PLATFORMS", warnings, scannerSource !== "mock");

// Scoring requirements
requireVar(env, "USER_SKILLS", warnings, true);

// AI requirements
if (!hasAny(env, ["GROQ_API_KEY", "GEMINI_API_KEY"])) {
  errors.push("GROQ_API_KEY or GEMINI_API_KEY");
}

// Notifications
if (notificationProvider === "telegram" || notificationProvider === "both") {
  requireVar(env, "TELEGRAM_BOT_TOKEN", errors, true);
  requireVar(env, "TELEGRAM_CHAT_ID", errors, true);
}

// Auto-apply safety
requireVar(env, "SCRAPER_SERVICE_URL", errors, autoApplyEnabled);

if (errors.length > 0) {
  console.error("Missing required production env vars:");
  for (const name of errors) {
    console.error(`- ${name}`);
  }
  process.exit(1);
}

if (warnings.length > 0) {
  console.warn("Missing recommended env vars:");
  for (const name of warnings) {
    console.warn(`- ${name}`);
  }
}

console.log("Production env validation passed.");
