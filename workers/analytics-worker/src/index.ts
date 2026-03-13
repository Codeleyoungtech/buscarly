export interface Env {
  DB: D1Database;
}

export default {
  async queue(): Promise<void> {
    // TODO: Consume analytics events and write to D1.
  },

  async fetch(): Promise<Response> {
    return new Response("Analytics worker ready", { status: 200 });
  }
};
