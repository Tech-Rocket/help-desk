import { betterAuth } from 'better-auth'
import { drizzleAdapter } from 'better-auth/adapters/drizzle'
import { db } from './db.js'

// Secret and base URL come from BETTER_AUTH_SECRET and BETTER_AUTH_URL.
// Sessions are stored in the database, which is the default with an adapter.
export const auth = betterAuth({
  database: drizzleAdapter(db, { provider: 'pg' }),
  trustedOrigins: [process.env.CLIENT_URL ?? 'http://localhost:3000'],
  emailAndPassword: {
    enabled: true,
    disableSignUp: true,
  },
})
