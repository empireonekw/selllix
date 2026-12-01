import { NextResponse, type NextRequest } from 'next/server'
import { createHash } from 'crypto'
import { connectDB } from '@/lib/db'
import { DeletionNotice, EbayConnection } from '@/lib/models'
import { challengeResponse, verifySignature, type DeletionPayload } from '@/lib/ebay-notify'
import { ebayConfig } from '@/lib/ebay'

/**
 * eBay Marketplace Account Deletion endpoint.
 * GET  ?challenge_code=...  answers the endpoint validation challenge.
 * POST                      receives deletion notifications, verifies the signature,
 *                           deletes every record for that eBay user, then acknowledges.
 */
export const dynamic = 'force-dynamic'

export async function GET(req: NextRequest) {
  const code = req.nextUrl.searchParams.get('challenge_code')
  if (!code) return NextResponse.json({ error: 'challenge_code missing' }, { status: 400 })
  if (!ebayConfig().verificationToken) return NextResponse.json({ error: 'not configured' }, { status: 503 })
  return new NextResponse(JSON.stringify({ challengeResponse: challengeResponse(code) }), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  })
}

export async function POST(req: NextRequest) {
  const raw = await req.text()
  let verified: boolean
  try {
    verified = await verifySignature(raw, req.headers.get('x-ebay-signature'))
  } catch (e) {
    // Could not reach eBay for the public key: ask eBay to retry later.
    console.error('[ebay] deletion key fetch failed', e instanceof Error ? e.message : e)
    return new NextResponse(null, { status: 500 })
  }
  if (!verified) return new NextResponse(null, { status: 412 })

  let body: DeletionPayload
  try { body = JSON.parse(raw) as DeletionPayload } catch { return new NextResponse(null, { status: 400 }) }
  if (body.metadata?.topic && body.metadata.topic !== 'MARKETPLACE_ACCOUNT_DELETION') return new NextResponse(null, { status: 204 })

  const data = body.notification?.data ?? {}
  const ids: Record<string, string>[] = []
  if (data.userId) ids.push({ ebayUserId: data.userId })
  if (data.username) ids.push({ ebayUsername: data.username })

  await connectDB()
  const removed = ids.length ? (await EbayConnection.deleteMany({ $or: ids })).deletedCount : 0
  await DeletionNotice.create({
    notificationId: body.notification?.notificationId || '',
    // Only a one-way hash is kept, so the log holds no eBay personal data.
    ebayUserId: data.userId ? createHash('sha256').update(data.userId).digest('hex') : '',
    ebayUsername: data.username ? createHash('sha256').update(data.username).digest('hex') : '',
    verified: true,
    removed,
  })
  return new NextResponse(null, { status: 204 })
}
