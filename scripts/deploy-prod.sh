#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT_DIR"

if ! command -v pnpm >/dev/null 2>&1; then
  echo "pnpm is required to run this script." >&2
  exit 1
fi

if ! command -v node >/dev/null 2>&1; then
  echo "node is required to run this script." >&2
  exit 1
fi

# Deploy order: consumers first, scanner last
pnpm --filter @prospectai/scoring-worker exec wrangler deploy --config workers/scoring-worker/wrangler.toml
pnpm --filter @prospectai/ai-worker exec wrangler deploy --config workers/ai-worker/wrangler.toml
pnpm --filter @prospectai/notification-worker exec wrangler deploy --config workers/notification-worker/wrangler.toml
pnpm --filter @prospectai/api-gateway exec wrangler deploy --config workers/api-gateway/wrangler.toml
pnpm --filter @prospectai/scanner-worker exec wrangler deploy --config workers/scanner-worker/wrangler.toml

echo "Deploy complete."
