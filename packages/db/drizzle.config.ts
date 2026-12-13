import { existsSync } from 'node:fs'
import { defineConfig } from 'drizzle-kit'

// Scripts run from packages/db. The database URLs live with the server's env.
const envFile = '../../server/.env'
if (existsSync(envFile)) process.loadEnvFile(envFile)

// Migrations need the direct (non-pooled) Neon URL.
const url = process.env.DATABASE_URL_DIRECT
if (!url) throw new Error('DATABASE_URL_DIRECT is not set (see server/.env.example)')

export default defineConfig({
  dialect: 'postgresql',
  schema: './src/schema.ts',
  out: './drizzle',
  dbCredentials: { url },
})
