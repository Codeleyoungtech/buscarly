import scanner from '../workers/scanner-worker/dist/index.js';
import scoring from '../workers/scoring-worker/dist/index.js';
import ai from '../workers/ai-worker/dist/index.js';
import notifications from '../workers/notification-worker/dist/index.js';

const kvStore = new Map();
const scoringQueue = [];
const aiQueue = [];
const notificationQueue = [];
const dbRows = new Map();
const proposals = new Map();
const users = new Map();
const analyticsEvents = [];

const scannerEnv = {
  SCANNER_SOURCE: 'mock',
  DEDUP_TTL_SECONDS: '3600',
  JOBS_KV: {
    async get(key) {
      return kvStore.get(key) ?? null;
    },
    async put(key, value) {
      kvStore.set(key, value);
    }
  },
  JOBS_QUEUE: {
    async send(message) {
      scoringQueue.push(message);
    }
  }
};

const firstScanResponse = await scanner.fetch(new Request('http://local/scan', { method: 'POST' }), scannerEnv);
const firstScan = await firstScanResponse.json();

const secondScanResponse = await scanner.fetch(new Request('http://local/scan', { method: 'POST' }), scannerEnv);
const secondScan = await secondScanResponse.json();

const scoringEnv = {
  SCORE_THRESHOLD: '65',
  MIN_BUDGET: '300',
  USER_SKILLS: 'ionic,react,typescript,cloudflare,hono,d1,firebase',
  DB: {
    prepare() {
      return {
        bind(...args) {
          const record = {
            id: args[0],
            external_id: args[1],
            platform: args[2],
            title: args[3],
            description: args[4],
            budget: args[5],
            client_score: args[6],
            match_score: args[7],
            posted_at: args[8]
          };
          dbRows.set(record.id, record);
          return {
            async run() {
              return { success: true };
            }
          };
        }
      };
    }
  },
  AI_QUEUE: {
    async send(message) {
      aiQueue.push(message);
    }
  }
};

const batch = {
  messages: scoringQueue.map((body) => ({
    body,
    acked: false,
    retried: false,
    ack() {
      this.acked = true;
    },
    retry() {
      this.retried = true;
    }
  }))
};

await scoring.queue(batch, scoringEnv);

const aiEnv = {
  DEFAULT_USER_ID: 'local-user',
  DEFAULT_USER_EMAIL: 'local-user@prospectai.local',
  PREMIUM_SCORE_THRESHOLD: '85',
  DB: {
    prepare(sql) {
      if (sql.includes('SELECT id FROM proposals WHERE job_id = ? AND user_id = ?')) {
        return {
          bind(jobId, userId) {
            return {
              async first() { return null; }
            };
          }
        };
      }
      
      if (sql.includes('SELECT skills, min_budget, tone_preference, daily_connect_budget FROM profiles WHERE user_id = ?')) {
        return {
          bind(userId) {
            return {
              async first() { return null; }
            };
          }
        };
      }
      
      if (sql.includes('SELECT id, title, description, url, category, tags FROM portfolio_items WHERE user_id = ?')) {
         return {
          bind(userId) {
            return {
              async all() { return { results: [] }; }
            };
          }
        };
      }

      if (sql.includes('INSERT INTO proposals')) {
        return {
          bind(id, userId, jobId, content, aiModel) {
            proposals.set(id, { id, userId, jobId, content, aiModel, status: 'pending' });
            return {
              async run() {
                return { success: true };
              }
            };
          }
        };
      }

      console.warn("Unhandled smoke test SQL stub:", sql);
      return { bind: () => ({ async run() { return { success: true }; } }) };
    }
  },
  NOTIFICATIONS_QUEUE: {
    async send(message) {
      notificationQueue.push(message);
    }
  }
};

const aiBatch = {
  messages: aiQueue.map((body) => ({
    body,
    acked: false,
    retried: false,
    ack() {
      this.acked = true;
    },
    retry() {
      this.retried = true;
    }
  }))
};

await ai.queue(aiBatch, aiEnv);

const notificationBatch = {
  messages: notificationQueue.map((body) => ({
    body,
    acked: false,
    retried: false,
    ack() {
      this.acked = true;
    },
    retry() {
      this.retried = true;
    }
  }))
};

await notifications.queue(notificationBatch, {});

const dbSummary = [...dbRows.values()].map((row) => ({ id: row.upwork_id, score: row.match_score }));
const aiSummary = aiQueue.map((m) => ({ id: m.id, score: m.score }));

console.log(
  JSON.stringify(
    {
      firstScan,
      secondScan,
      scoring: {
        consumed: batch.messages.length,
        persisted: dbRows.size,
        forwardedToAI: aiQueue.length,
        retries: batch.messages.filter((m) => m.retried).length,
        dbSummary,
        aiSummary
      },
      ai: {
        consumed: aiBatch.messages.length,
        proposalsGenerated: proposals.size,
        analyticsEvents: analyticsEvents.length,
        retries: aiBatch.messages.filter((m) => m.retried).length
      },
      notifications: {
        consumed: notificationBatch.messages.length,
        retries: notificationBatch.messages.filter((m) => m.retried).length
      }
    },
    null,
    2
  )
);
