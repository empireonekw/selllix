import { NextResponse, type NextRequest } from 'next/server'
import { getSessionUser } from '@/lib/auth'
import { saveConnection } from '@/lib/ebay-user'
import { SITE } from '@/lib/site'

/** RuName "auth accepted" URL. Checks state, exchanges the code, stores encrypted tokens. */
export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams
  const code = q.get('code')
  const state = q.get('state')
  const expected = req.cookies.get('sx_ebay_state')?.value
  const done = (status: string) => {
    const res = NextResponse.redirect(`${SITE.url}/dashboard/settings?ebay=${status}`)
    res.cookies.delete('sx_ebay_state')
    return res
  }
  const user = await getSessionUser()
  if (!user) return NextResponse.redirect(`${SITE.url}/login?next=/dashboard/settings`)
  if (!code || !state || !expected || state !== expected) return done('expired')
  try {
    await saveConnection(user.id, code)
    return done('connected')
  } catch (e) {
    console.error('[ebay] connect failed', e instanceof Error ? e.message : e)
    return done('failed')
  }
}
