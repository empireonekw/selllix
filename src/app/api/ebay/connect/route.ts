import { NextResponse } from 'next/server'
import { randomBytes } from 'crypto'
import { getSessionUser } from '@/lib/auth'
import { authorizeUrl, ebayConfig, ebayConfigured } from '@/lib/ebay'
import { SITE } from '@/lib/site'

/** Start eBay sign in. eBay sends the seller back to the RuName accept URL (/api/ebay/callback). */
export async function GET() {
  const user = await getSessionUser()
  if (!user) return NextResponse.redirect(`${SITE.url}/login?next=/dashboard/settings`)
  if (!ebayConfigured() || !ebayConfig().ruName) return NextResponse.redirect(`${SITE.url}/dashboard/settings?ebay=unavailable`)
  const state = randomBytes(24).toString('base64url')
  const res = NextResponse.redirect(authorizeUrl(state))
  res.cookies.set('sx_ebay_state', state, { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/', maxAge: 600 })
  return res
}
