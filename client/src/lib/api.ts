import { hc } from "hono/client";
import type { AppType } from "server";

const baseUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

// Typed client for the Hono server. `credentials: "include"` sends the
// session cookie (Better Auth, Phase 1) with every request.
// All server routes live under /api, so export that branch: api.health.$get()
// calls GET /api/health.
export const api = hc<AppType>(baseUrl, {
  init: { credentials: "include" },
}).api;
