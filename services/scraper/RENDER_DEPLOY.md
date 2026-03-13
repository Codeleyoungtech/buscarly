# Deploy Scraper on Render

This uses the Dockerfile in `services/scraper/Dockerfile`.

## 1) Create the service

- In Render dashboard, create a new **Web Service**.
- Choose your repo and select **Docker** as the environment.
- Set the **Root Directory** to the repo root (not `services/scraper`).
- Set the **Dockerfile Path** to `services/scraper/Dockerfile`.

## 2) Configure environment variables

Set these in Render **Environment**:

- `PORT=8788`
- `SCRAPER_ENABLED=true`
- `SCRAPER_PUBLIC_ONLY=true`
- `CHROMIUM_HEADLESS=true`
- `CHROMIUM_TIMEOUT_MS=45000`
- `CHROMIUM_MAX_PAGES_PER_RUN=3`

## 3) Deploy

Trigger a deploy from Render.

## Notes

- This image already includes Playwright and browser dependencies via the base image.
- If you change the scraper config, redeploy to apply new env vars.
