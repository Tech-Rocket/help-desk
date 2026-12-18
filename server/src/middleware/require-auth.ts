import { createMiddleware } from 'hono/factory'
import { auth } from '../auth.js'

type Session = typeof auth.$Infer.Session

// Rejects requests without a valid session. Later handlers can read
// c.get('user') and c.get('session').
export const requireAuth = createMiddleware<{
  Variables: { user: Session['user']; session: Session['session'] }
}>(async (c, next) => {
  const result = await auth.api.getSession({ headers: c.req.raw.headers })
  if (!result) return c.json({ error: 'Unauthorized' }, 401)

  c.set('user', result.user)
  c.set('session', result.session)
  await next()
})
