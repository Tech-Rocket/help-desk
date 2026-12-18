import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { logger } from 'hono/logger'
import { sql } from 'drizzle-orm'
import { auth } from './auth.js'
import { db } from './db.js'

const clientUrl = process.env.CLIENT_URL ?? 'http://localhost:3000'

const app = new Hono()
  .basePath('/api')
  .use(logger())
  .use(
    '*',
    cors({
      origin: clientUrl,
      credentials: true,
    }),
  )
  .on(['GET', 'POST'], '/auth/*', (c) => auth.handler(c.req.raw))
  .get('/health', (c) =>
    c.json({ status: 'ok' as const, timestamp: new Date().toISOString() }),
  )
  .get('/health/db', async (c) => {
    try {
      await db.execute(sql`select 1`)
      return c.json({ status: 'ok' as const }, 200)
    } catch (error) {
      console.error('Database health check failed:', error)
      return c.json({ status: 'error' as const }, 503)
    }
  })

export default app
export type AppType = typeof app
