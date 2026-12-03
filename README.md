# Help Desk

An AI-powered support ticket system. Student support emails become tickets automatically. AI classifies each ticket, writes a short summary, and drafts a friendly reply from a knowledge base, so agents can answer faster and spend their time on the complex issues.

> **Status:** In progress. Phase 0 (project setup) is done. See [`implementation-plan.md`](implementation-plan.md) for what's next.

## Features

Planned features (see [`project.scope.md`](project.scope.md)):

- Receive support emails and create tickets
- Auto-generate human-friendly responses using a knowledge base
- Ticket list with filtering and sorting
- Ticket detail view
- AI-powered ticket classification, summaries and suggested replies
- User management (admin only)
- Dashboard to view and manage all tickets

**Tickets**
- Statuses: `open`, `resolved`, `closed`
- Categories: `general question`, `technical question`, `refund request`

**Users**
- The system is deployed with one admin account; the admin creates agent accounts.

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js (App Router) + TypeScript |
| Backend | Hono (Node.js) + TypeScript |
| Data fetching | TanStack Query + Hono typed RPC client |
| UI | Tailwind CSS + shadcn/ui |
| Database | PostgreSQL on Neon *(Phase 1)* |
| ORM | Drizzle ORM *(Phase 1)* |
| Auth | Better Auth with database sessions *(Phase 1)* |
| Monorepo | pnpm workspaces |

More detail in [`tech-stack.md`](tech-stack.md).

## Project Structure

```
help-desk/
├── client/                    # Next.js frontend (http://localhost:3000)
│   └── src/
│       ├── app/               # Pages, layout, providers (TanStack Query)
│       ├── components/        # UI components (shadcn/ui in components/ui)
│       └── lib/api.ts         # Typed API client for the server
├── server/                    # Hono backend (http://localhost:4000)
│   └── src/
│       ├── app.ts             # Routes (all under /api) + exported AppType
│       └── index.ts           # Starts the Node server
├── packages/
│   └── db/                    # Shared Drizzle schema (placeholder for now)
├── package.json               # Root scripts (dev, build, typecheck, lint)
├── pnpm-workspace.yaml        # Workspace packages
├── tsconfig.base.json         # Shared TypeScript options
├── project.scope.md           # Problem, solution and features
├── tech-stack.md              # Technology choices
└── implementation-plan.md     # Phased task list
```

## Prerequisites

- **Node.js 24** (see `.nvmrc`; with nvm run `nvm use`)
- **pnpm 10** (`corepack enable` or `npm install -g pnpm`)

## Getting Started

1. **Install dependencies** (from the project root):

   ```bash
   pnpm install
   ```

2. **Create environment files:**

   ```bash
   cp client/.env.example client/.env.local
   cp server/.env.example server/.env
   ```

   | Variable | File | Default | Purpose |
   |---|---|---|---|
   | `NEXT_PUBLIC_API_URL` | `client/.env.local` | `http://localhost:4000` | Where the client sends API requests (without `/api`) |
   | `PORT` | `server/.env` | `4000` | Port the server listens on |
   | `CLIENT_URL` | `server/.env` | `http://localhost:3000` | Origin allowed by CORS |

## Running the Apps

### Both together

From the project root:

```bash
pnpm dev
```

- Client: http://localhost:3000
- Server: http://localhost:4000 (health check: http://localhost:4000/api/health)

Press `Ctrl+C` to stop both.

### Individually

From the project root:

```bash
pnpm --filter client dev   # Next.js client only
pnpm --filter server dev   # Hono server only
```

Or from inside each folder:

```bash
cd client && pnpm dev
cd server && pnpm dev
```

> The client's home page calls the server, so it shows **"Server status: ok"** only when the server is running too.

## Other Scripts

Run from the project root:

| Command | What it does |
|---|---|
| `pnpm build` | Builds the client (`.next/`) and server (`server/dist/`) |
| `pnpm typecheck` | Type-checks client and server |
| `pnpm lint` | Runs ESLint |
| `pnpm --filter server start` | Runs the built server (after `pnpm build`) |
| `pnpm --filter client start` | Runs the built client (after `pnpm build`) |

## API Conventions

- Every backend route is served under `/api`, e.g. `GET /api/health`.
- The client calls the server through the typed client in `client/src/lib/api.ts`, which already points at `/api`:

  ```ts
  const res = await api.health.$get(); // GET /api/health
  ```

  Route paths, inputs and responses are type-checked against the server's `AppType`.

## Documentation

- [`project.scope.md`](project.scope.md): problem, solution and features
- [`tech-stack.md`](tech-stack.md): technology choices and setup notes
- [`implementation-plan.md`](implementation-plan.md): phases and task checklist
