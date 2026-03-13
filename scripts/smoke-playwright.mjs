const base = process.env.SCRAPER_SERVICE_URL || "http://127.0.0.1:8788";
const platforms = (process.env.ACTIVE_PLATFORMS || "freelancer,linkedin,reddit").split(",").map(s => s.trim()).filter(Boolean);

async function fetchJson(path) {
  const res = await fetch(`${base}${path}`);
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`${path} failed ${res.status}: ${text.slice(0, 200)}`);
  }
  return res.json();
}

async function run() {
  console.log(`scraper: ${base}`);
  for (const platform of platforms) {
    const data = await fetchJson(`/scrape/${platform}?limit=5`);
    console.log(`${platform}: ${Array.isArray(data.jobs) ? data.jobs.length : 0} jobs (source=${data.source})`);
  }
}

run().catch((err) => {
  console.error("smoke-playwright failed", err);
  process.exit(1);
});
