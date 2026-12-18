# CLAUDE.md

AI-powered help desk. Support emails become tickets; AI classifies them, summarizes them and drafts replies that agents approve.

- Scope: `project.scope.md`
- Tech choices: `tech-stack.md`
- Roadmap and progress: `implementation-plan.md`. Tick tasks off there when they are done. Only tick a task when all of it is done; if only part is done, say which part.

## Brainstorming: prompts that start with `question:`

When a prompt starts with `question:` (any capitalization), the user wants to brainstorm. **Do not implement anything**: no creating or editing files, installing packages, running migrations or committing. Reading code and looking up docs is fine. Discuss options and trade-offs and give a recommendation, then wait. Implement only when a later prompt without the prefix asks for it.

## Documentation: use Context7

Library APIs change fast and this project uses recent major versions. **Before writing or changing code that uses a library, get up-to-date docs from the Context7 MCP server** (`resolve-library-id`, then `query-docs`). Do this even when you think you know the API.

- Use it for Next.js, React, Hono, TanStack Query/Table, Drizzle ORM/drizzle-kit, Better Auth, Neon, Tailwind CSS, shadcn/ui, Zod, Postmark, the Anthropic SDK, pnpm, Vitest and Playwright.
- Match the docs to the installed version (check the relevant `package.json`).
- **Next.js:** also read the bundled docs in `client/node_modules/next/dist/docs/` (see `client/AGENTS.md`). They match the exact installed version.
- If Context7 is unavailable, say so. Then fall back to the bundled docs or official docs; don't guess.

## Repository layout (pnpm monorepo)

| Path | What |
|---|---|
| `client/` | Next.js 16 frontend (App Router, Turbopack, `cacheComponents`), React 19, Tailwind 4, shadcn/ui (base-nova). Port 3000. |
| `server/` | Hono 4 API on `@hono/node-server`, run with `tsx`. Port 4000. |
| `packages/db/` | `@help-desk/db`: shared Drizzle client (`createDb`), schema (`src/schema.ts`) and migrations (`drizzle/`) |

## Commands (run from the root)

```bash
pnpm dev                    # client + server together
pnpm --filter client dev    # one app only
pnpm --filter server dev
pnpm typecheck              # client runs `next typegen` first
pnpm lint
pnpm build
pnpm db:generate            # create a migration from packages/db/src/schema.ts
pnpm db:migrate             # apply migrations (uses DATABASE_URL_DIRECT)
pnpm db:studio
```

Always use `pnpm`, never npm or yarn. Add dependencies with `pnpm --filter <pkg> add <dep>`.

## Conventions

- **All API routes live under `/api`** (`.basePath('/api')` in `server/src/app.ts`), e.g. `GET /api/health`.
- `server/src/app.ts` exports `AppType`. Chain routes onto the app (or `.route()` sub-apps) so the type stays inferred.
- The client calls the API only through the typed Hono RPC client in `client/src/lib/api.ts` (`api.health.$get()`), inside TanStack Query hooks. It imports the server's types with `import type` only.
- The server uses ESM with NodeNext, so relative imports need a `.js` extension (`./app.js`).
- CORS allows `CLIENT_URL` with `credentials: true`; the client sends `credentials: "include"`. This is needed for Better Auth's cookie-based sessions.
- Env files: `client/.env.local` (`NEXT_PUBLIC_API_URL`) and `server/.env` (`PORT`, `CLIENT_URL`, `DATABASE_URL`, `DATABASE_URL_DIRECT`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`; drizzle-kit reads this file too). Keep the `.env.example` files up to date, and never commit real `.env` files.

## Decisions already made

- Better Auth uses **database sessions, not JWT**. Public sign-up is disabled. An admin is seeded from env vars, and only the admin creates agents. Roles: `admin`, `agent`.
- Database: Neon Postgres. Drizzle uses the `node-postgres` driver with the **pooled** URL (`DATABASE_URL`); drizzle-kit migrations use the **direct** URL (`DATABASE_URL_DIRECT`). Use the Neon `dev` branch for local work.
- Ticket statuses `open | resolved | closed` and categories `general_question | technical_question | refund_request` are Postgres enums (`pgEnum`).
- AI replies are drafts that an agent approves before they are sent.

## Before finishing a change

Run `pnpm typecheck` and `pnpm lint`. For server changes, also `curl` the affected `/api/...` route.
