export interface Env {
  TELEGRAM_BOT_TOKEN?: string;
  TELEGRAM_CHAT_ID?: string;
  NOTIFICATION_PROVIDER?: string;
}

interface NotificationMessage {
  proposalId: string;
  jobId: string;
  platform: string;
  title: string;
  score: number;
  model?: string;
  preview?: string;
}

type NotificationProvider = "log" | "telegram" | "both";

function parseProvider(input: string | undefined): NotificationProvider {
  const normalized = input?.trim().toLowerCase();
  if (normalized === "telegram" || normalized === "both" || normalized === "log") {
    return normalized;
  }
  return "log";
}

function renderTelegramText(payload: NotificationMessage): string {
  return [
    "ProspectAI Job Alert",
    `Job: ${payload.title}`,
    `Platform: ${payload.platform}`,
    `Score: ${payload.score}`,
    `Model: ${payload.model ?? "n/a"}`,
    `Proposal ID: ${payload.proposalId}`,
    "",
    payload.preview ?? ""
  ].join("\n");
}

async function sendTelegram(env: Env, payload: NotificationMessage): Promise<void> {
  if (!env.TELEGRAM_BOT_TOKEN || !env.TELEGRAM_CHAT_ID) {
    throw new Error("Telegram configuration missing (TELEGRAM_BOT_TOKEN / TELEGRAM_CHAT_ID)");
  }

  const response = await fetch(`https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      chat_id: env.TELEGRAM_CHAT_ID,
      text: renderTelegramText(payload)
    })
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(`Telegram API error ${response.status}: ${body.slice(0, 250)}`);
  }
}

async function dispatch(payload: NotificationMessage, env: Env): Promise<void> {
  const provider = parseProvider(env.NOTIFICATION_PROVIDER);

  if (provider === "log" || provider === "both") {
    console.log("notification.dispatch", JSON.stringify(payload));
  }

  if (provider === "telegram" || provider === "both") {
    await sendTelegram(env, payload);
  }
}

export default {
  async queue(batch: MessageBatch<unknown>, env: Env): Promise<void> {
    for (const message of batch.messages) {
      try {
        const payload = message.body as NotificationMessage;
        await dispatch(payload, env);
        message.ack();
      } catch (error) {
        console.error("notification.failed", error);
        message.retry();
      }
    }
  },

  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    if (url.pathname === "/health") {
      return new Response(
        JSON.stringify({
          status: "ok",
          service: "notification-worker",
          provider: parseProvider(env.NOTIFICATION_PROVIDER),
          telegramConfigured: Boolean(env.TELEGRAM_BOT_TOKEN && env.TELEGRAM_CHAT_ID)
        }),
        {
          headers: { "content-type": "application/json" }
        }
      );
    }

    if (url.pathname === "/test-telegram" && request.method === "POST") {
      try {
        const body = (await request.json()) as NotificationMessage;
        await sendTelegram(env, body);
        return new Response(JSON.stringify({ ok: true }), {
          headers: { "content-type": "application/json" }
        });
      } catch (error) {
        const message = error instanceof Error ? error.message : "Telegram test failed";
        return new Response(JSON.stringify({ error: message }), {
          status: 500,
          headers: { "content-type": "application/json" }
        });
      }
    }

    return new Response(
      JSON.stringify({
        message: "Notification worker ready",
        endpoints: ["/health", "/test-telegram (POST)"]
      }),
      { headers: { "content-type": "application/json" } }
    );
  }
};
