import 'server-only'
import { SignJWT, jwtVerify } from 'jose'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { connectDB } from '@/lib/db'
import { User } from '@/lib/models'

export const SESSION_COOKIE = 'sx_session'
const MAX_AGE = 30 * 86_400

function secret(): Uint8Array {
  const s = process.env.SESSION_SECRET
  if (!s || s.length < 32) throw new Error('SESSION_SECRET must be set (32+ characters)')
  return new TextEncoder().encode(s)
}

export interface SessionUser { id: string; email: string; name: string; plan: string }

export async function createSession(user: { id: string }) {
  const token = await new SignJWT({ sub: user.id }).setProtectedHeader({ alg: 'HS256' }).setIssuedAt().setExpirationTime(`${MAX_AGE}s`).sign(secret())
  const store = await cookies()
  store.set(SESSION_COOKIE, token, { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/', maxAge: MAX_AGE })
}

export async function clearSession() {
  const store = await cookies()
  store.delete(SESSION_COOKIE)
}

/**
 * The signed-in user, or a redirect to log in. Use in every protected page:
 * pages render alongside their layout, so the layout check alone is not enough.
 */
export async function requireUser(next = '/dashboard'): Promise<SessionUser> {
  const user = await getSessionUser()
  if (!user) redirect(`/login?next=${encodeURIComponent(next)}`)
  return user
}

/** The signed-in user, or null. Reads the database, so a deleted account is signed out at once. */
export async function getSessionUser(): Promise<SessionUser | null> {
  const store = await cookies()
  const token = store.get(SESSION_COOKIE)?.value
  if (!token) return null
  try {
    const { payload } = await jwtVerify(token, secret())
    if (!payload.sub) return null
    await connectDB()
    const u = await User.findById(payload.sub).select('email name plan').lean<{ _id: unknown; email: string; name: string; plan: string }>()
    return u ? { id: String(u._id), email: u.email, name: u.name, plan: u.plan } : null
  } catch {
    return null
  }
}
