# Implementation Plan

Based on `project.scope.md` and `tech-stack.md`. Each phase ends with something working that you can run and test.

> **API routes:** every backend route is served under `/api`. Routes below are written without the prefix, e.g. `GET /tickets` means `GET /api/tickets`, and the inbound email webhook is `POST /api/webhooks/inbound-email`.

> **Assumptions** (from the "Suggested" section of `tech-stack.md`; change if needed): Tailwind + shadcn/ui, Zod, Postmark for email, Claude API for AI. AI replies are **drafts an agent approves** before sending; auto-send can come later.

---

## Phase 0 — Project Setup

- [x] 0.1 Create pnpm monorepo with three folders: `client/` (Next.js frontend), `server/` (Hono backend), `packages/db/` (shared Drizzle schema)
- [x] 0.2 Scaffold Next.js (App Router, TypeScript) in `client/`
- [x] 0.3 Scaffold Hono (Node) in `server/` with a `GET /api/health` route
- [ ] 0.4 Create Neon project with `dev` and `production` branches; copy pooled and direct connection strings
- [ ] 0.5 Set up Drizzle (`node-postgres` driver) + `drizzle-kit` in `packages/db/` (done), connect to the Neon `dev` branch (connected; confirm the URLs point at `dev`)
- [ ] 0.6 Add `.env.example` files (done) and env validation with Zod for both apps (todo)
- [ ] 0.7 Add shared TypeScript config (done), ESLint (client done), Prettier (todo)
- [x] 0.8 Install Tailwind + shadcn/ui in `client/`
- [x] 0.9 Install TanStack Query, add `QueryClientProvider`
- [x] 0.10 Set up Hono RPC client (`hc`) in `client/`, typed from `server/`'s `AppType`
- [x] 0.11 Root scripts to run `client/` + `server/` together (`pnpm dev`)

**Done when:** `pnpm dev` starts both apps and the client shows the server's `/health` response via TanStack Query.

---

## Phase 1 — Database Schema & Authentication

- [ ] 1.1 Define enums: `user_role` (`admin`, `agent`), `ticket_status` (`open`, `resolved`, `closed`), `ticket_category` (`general_question`, `technical_question`, `refund_request`)
- [ ] 1.2 Generate Better Auth tables (user, session, account, verification) with the Drizzle adapter; add `role` and `active` to user
- [ ] 1.3 Run first migration
- [ ] 1.4 Configure Better Auth on Hono: email/password, **database sessions**, public sign-up disabled
- [ ] 1.5 Configure CORS (`credentials: true`) and `trustedOrigins` so the session cookie works between `client/` and `server/`
- [ ] 1.6 Seed script: create the initial admin from env vars (`ADMIN_EMAIL`, `ADMIN_PASSWORD`)
- [ ] 1.7 Hono middleware: `requireAuth` (loads session) and `requireRole('admin')`
- [ ] 1.8 Login page (form + validation + error state)
- [ ] 1.9 Logout button
- [ ] 1.10 Protect app routes in Next.js (redirect to `/login` without a session)
- [ ] 1.11 App layout: sidebar/nav showing current user and role

**Done when:** the seeded admin can log in, see a protected page, and log out; unauthenticated API calls return 401.

---

## Phase 2 — User Management (Admin Only)

- [ ] 2.1 API: `GET /users` (admin only)
- [ ] 2.2 API: `POST /users` — admin creates an agent (name, email, temporary password)
- [ ] 2.3 API: `PATCH /users/:id` — edit name/role, deactivate/reactivate
- [ ] 2.4 Block deactivated users from logging in; revoke their sessions
- [ ] 2.5 Prevent the admin from deactivating or demoting themselves
- [ ] 2.6 Users page: table of users
- [ ] 2.7 Create agent dialog (form + Zod validation)
- [ ] 2.8 Edit / deactivate actions
- [ ] 2.9 Hide the Users nav item from agents

**Done when:** admin creates an agent, the agent logs in, and the agent cannot access the Users page or API.

---

## Phase 3 — Tickets (Manual, No Email or AI Yet)

- [ ] 3.1 Schema: `tickets` (subject, student email/name, status, category, assignee, summary, timestamps)
- [ ] 3.2 Schema: `messages` (ticket, direction inbound/outbound, author, body, email Message-ID, timestamps)
- [ ] 3.3 Seed script with sample tickets and messages for development
- [ ] 3.4 API: `GET /tickets` with filters (status, category, assignee), search, sorting, pagination
- [ ] 3.5 API: `GET /tickets/:id` with messages
- [ ] 3.6 API: `PATCH /tickets/:id` — status, category, assignee
- [ ] 3.7 API: `POST /tickets/:id/messages` — agent reply (stored only for now)
- [ ] 3.8 Ticket list page with TanStack Table: columns, sorting, filters, pagination
- [ ] 3.9 Sync filters/sort with URL query params
- [ ] 3.10 Ticket detail page: conversation thread, status/category badges
- [ ] 3.11 Controls to change status, category, assignee
- [ ] 3.12 Reply box on ticket detail
- [ ] 3.13 Loading, empty, and error states

**Done when:** agents can browse, filter, sort, open, update, and reply to seeded tickets.

---

## Phase 4 — Email In & Out

- [ ] 4.1 Set up Postmark account, inbound address, and sender domain
- [ ] 4.2 API: `POST /webhooks/inbound-email` — verify the request comes from Postmark
- [ ] 4.3 Parse payload (from, subject, text body, Message-ID, In-Reply-To)
- [ ] 4.4 Thread matching: reply to an existing ticket → add message; otherwise → new ticket (`open`)
- [ ] 4.5 Reopen a `resolved` ticket when the student replies
- [ ] 4.6 Ignore duplicates (same Message-ID) and auto-replies (`Auto-Submitted` header)
- [ ] 4.7 Send agent replies as email with correct `In-Reply-To` / `References` headers
- [ ] 4.8 Optional: send "we received your request" confirmation
- [ ] 4.9 Expose local API for testing webhooks (ngrok or cloudflared)

**Done when:** an email sent to the support address creates a ticket; an agent reply arrives in the student's inbox; the student's reply lands on the same ticket.

---

## Phase 5 — AI Features

- [ ] 5.1 Set up Anthropic SDK and an `ai` service module in the API
- [ ] 5.2 Set up background jobs (Inngest or pg-boss); trigger a job when a ticket or message is created
- [ ] 5.3 **Classification:** Haiku returns JSON `{ category }`, validated with Zod; save to ticket
- [ ] 5.4 Fallback when classification fails or is invalid (default category or flag for review)
- [ ] 5.5 **Summary:** Sonnet generates a short ticket summary; regenerate on new messages
- [ ] 5.6 **Suggested reply:** Sonnet drafts a reply from the conversation
- [ ] 5.7 Schema: store AI drafts and whether the agent edited them
- [ ] 5.8 Show summary on ticket detail and list
- [ ] 5.9 "Use suggested reply" button that fills the reply box for editing
- [ ] 5.10 "Regenerate" button for summary and suggested reply
- [ ] 5.11 Agent can override AI category; log the correction
- [ ] 5.12 Retries and error logging for failed AI calls

**Done when:** a new email is classified, summarized, and has a suggested reply within seconds, visible in the UI.

---

## Phase 6 — Knowledge Base & Auto-Responses

- [ ] 6.1 Decide KB source (markdown files vs. database table)
- [ ] 6.2 Schema/storage for KB articles (title, content, category)
- [ ] 6.3 Admin page to create/edit/delete KB articles (if stored in DB)
- [ ] 6.4 Include KB content in the suggested-reply prompt (with prompt caching)
- [ ] 6.5 Prompt tuning: friendly, personal tone; say "I don't know" instead of guessing
- [ ] 6.6 Auto-generate a response draft for every new ticket using the KB
- [ ] 6.7 Optional: auto-send for high-confidence cases in chosen categories (behind a setting)
- [ ] 6.8 Later, if KB grows large: pgvector embeddings + similarity search

**Done when:** suggested replies answer common questions correctly using KB content.

---

## Phase 7 — Dashboard

- [ ] 7.1 API: `GET /stats` — counts by status and category, tickets per day, average first-response time
- [ ] 7.2 Dashboard page with stat cards
- [ ] 7.3 Charts: tickets over time, tickets by category
- [ ] 7.4 Recent / unassigned tickets widget
- [ ] 7.5 AI metrics: share of AI drafts sent unedited, category correction rate

**Done when:** admins and agents see an at-a-glance view of ticket volume and performance.

---

## Phase 8 — Testing, Polish & Deployment

- [ ] 8.1 Vitest: API route tests (auth, roles, tickets, webhook parsing)
- [ ] 8.2 Vitest: AI service tests with mocked Claude responses
- [ ] 8.3 Playwright: login → view ticket → reply flow
- [ ] 8.4 Rate limiting on login and webhook routes
- [ ] 8.5 Responsive layout and accessibility pass
- [ ] 8.6 Point production API at the Neon `production` branch
- [ ] 8.7 Deploy `server/` (e.g. Railway/Fly.io) and `client/` (e.g. Vercel) on the same parent domain
- [ ] 8.8 Set production env vars, run migrations and admin seed
- [ ] 8.9 Point Postmark inbound webhook to production
- [ ] 8.10 Smoke test the full email → AI → reply flow in production

**Done when:** the app is live and handles real support emails end to end.

---

## Open Decisions

- Does `resolved` move to `closed` automatically (e.g. after N days) or only manually?
- What happens when AI can't confidently classify a ticket?
- Are tickets assigned to agents automatically (routing) or picked manually?
- Should students be told when a reply was AI-drafted?
