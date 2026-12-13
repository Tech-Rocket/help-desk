import { drizzle } from 'drizzle-orm/node-postgres'
import { Pool } from 'pg'
// Self-reference instead of a relative path, so it resolves the same way in
// tsx, plain Node and the client's bundler-style type resolution.
import * as schema from '@help-desk/db/schema'

export function createDb(connectionString: string) {
  const pool = new Pool({ connectionString, connectionTimeoutMillis: 10_000 })

  // Neon closes idle connections when it suspends. Without a listener, that
  // 'error' event would crash the process; the pool reconnects by itself.
  pool.on('error', (error) => {
    console.error('Idle database connection error:', error.message)
  })

  return drizzle({ client: pool, schema })
}

export type Database = ReturnType<typeof createDb>
