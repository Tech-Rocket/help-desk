# Tech Stack

## Confirmed

| Layer | Choice | Notes |
|---|---|---|
| **Frontend** | **Next.js** (App Router) + TypeScript | Lives in `client/`. UI only. All data comes from the Hono API. |
| **Backend** | **Hono** | Lives in `server/`. All routes are served under `/api` (e.g. `/api/health`). Separate API service (runs on Node/Bun). Handles tickets, users, AI calls and inbound email webhooks. |
| **Client data fetching** | **TanStack Query** | Caching, refetching and mutations in the Next.js app. Use Hono's RPC client (`hc`) inside query functions for end-to-end type safety. |
| **ORM** | **Drizzle ORM** | Schema defined in TypeScript, migrations via `drizzle-kit`. |
| **Authentication** | **Better Auth** | **Database sessions** (not JWT). Session rows are stored in the database and sent to the browser as an HTTP-only cookie. Mounted on the Hono backend using the Drizzle adapter. |
| **Database** | **PostgreSQL on Neon** | Serverless Postgres. Use a separate Neon branch for development and production. pgvector is available for knowledge-base search later. |
| **Repository** | **pnpm monorepo** | `client/`, `server/`, `packages/db/`. The apps are still deployed separately; one repo lets the frontend import the API's types for the Hono RPC client. |

## Suggested (not yet confirmed)

| Layer | Choice | Notes |
|---|---|---|
| **UI** | Tailwind CSS + shadcn/ui | Tables, forms, dialogs, badges for statuses and categories. |
| **Ticket list** | TanStack Table | Filtering and sorting. |
| **Validation** | Zod | Shared schemas for request bodies, webhook payloads and AI output (`@hono/zod-validator`). |
| **Inbound email** | Postmark inbound webhook | Emails arrive as JSON at a Hono route and become tickets. |
| **Outbound email** | Postmark or Resend | Replies threaded with `In-Reply-To` headers. |
| **AI** | Claude API (`@anthropic-ai/sdk`) | Haiku 5.5 for classification; Sonnet 5.5 for summaries and suggested replies. |
| **Background jobs** | Inngest or pg-boss | Run AI processing outside the webhook request, with retries. |
| **Testing** | Vitest + Playwright | Unit/API tests and end-to-end tests. |

## Architecture

```
Next.js (frontend)  ──TanStack Query + Hono RPC──▶  Hono API  ──Drizzle──▶  PostgreSQL
                         (session cookie)              │
                                                       ├── Better Auth (DB sessions)
                                                       ├── Claude API (classify, summarize, draft replies)
Postmark inbound ──webhook──────────────────────────▶  └── Email service (send replies)
```

## Things to settle early

- **Cookies across frontend and backend:** Database sessions use a cookie, so serve both apps from the same site (e.g. `app.example.com` and `api.example.com`, or proxy `/api` through Next.js rewrites). Configure CORS with `credentials: true` and Better Auth's `trustedOrigins`.
- **Admin seed:** A Drizzle seed script creates the starting admin account. Disable public sign-up in Better Auth; only admins create agents.
- **Roles:** Store `role` (`admin` | `agent`) on the user table and check it in Hono middleware.
- **Enums:** Define ticket status (`open`, `resolved`, `closed`) and category (`general_question`, `technical_question`, `refund_request`) as Postgres enums with Drizzle's `pgEnum`.
- **Neon connection:** Hono runs as a long-lived Node server, so use Drizzle's `node-postgres` (or `postgres-js`) driver with Neon's **pooled** connection string (`-pooler` host). This supports transactions, which Better Auth uses. Run `drizzle-kit` migrations with the **direct** (non-pooled) connection string. Keep both in env vars, e.g. `DATABASE_URL` and `DATABASE_URL_DIRECT`.
- **Neon branches:** Create a `dev` branch for local development so experiments never touch production data.
