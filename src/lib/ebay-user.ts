import 'server-only'
import { connectDB } from '@/lib/db'
import { EbayConnection } from '@/lib/models'
import { decrypt, encrypt } from '@/lib/crypto'
import { ebayConfig, exchangeCode, getIdentity, refreshUserToken } from '@/lib/ebay'

/** Exchange an authorization code and save (or replace) the seller's encrypted tokens. */
export async function saveConnection(userId: string, code: string) {
  const t = await exchangeCode(code)
  const who = await getIdentity(t.access_token)
  const env = ebayConfig().env
  await connectDB()
  await EbayConnection.findOneAndUpdate(
    { userId, env },
    {
      userId, env,
      ebayUserId: who.userId || '',
      ebayUsername: who.username || '',
      accessToken: encrypt(t.access_token),
      refreshToken: encrypt(t.refresh_token || ''),
      accessExpiresAt: new Date(Date.now() + t.expires_in * 1000),
      refreshExpiresAt: t.refresh_token_expires_in ? new Date(Date.now() + t.refresh_token_expires_in * 1000) : null,
      scopes: (t.scope || '').split(' ').filter(Boolean),
    },
    { upsert: true },
  )
  return who
}

export async function getConnection(userId: string) {
  await connectDB()
  return EbayConnection.findOne({ userId, env: ebayConfig().env }).select('ebayUsername ebayUserId refreshExpiresAt updatedAt').lean()
}

/** A valid user access token, refreshed when close to expiry. Refresh tokens are reusable on eBay. */
export async function getUserToken(userId: string): Promise<string | null> {
  await connectDB()
  const c = await EbayConnection.findOne({ userId, env: ebayConfig().env }).select('+accessToken +refreshToken')
  if (!c) return null
  if (c.accessExpiresAt.getTime() - 120_000 > Date.now()) return decrypt(c.accessToken)
  const r = await refreshUserToken(decrypt(c.refreshToken))
  c.accessToken = encrypt(r.access_token)
  c.accessExpiresAt = new Date(Date.now() + r.expires_in * 1000)
  await c.save()
  return r.access_token
}

export async function removeConnection(userId: string) {
  await connectDB()
  await EbayConnection.deleteMany({ userId, env: ebayConfig().env })
}
