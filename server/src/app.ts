import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { logger } from 'hono/logger'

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
  .get('/health', (c) =>
    c.json({ status: 'ok' as const, timestamp: new Date().toISOString() }),
  )

export default app
export type AppType = typeof app
