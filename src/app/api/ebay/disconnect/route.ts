import { NextResponse } from 'next/server'
import { getSessionUser } from '@/lib/auth'
import { removeConnection } from '@/lib/ebay-user'

export async function POST() {
  const user = await getSessionUser()
  if (!user) return NextResponse.json({ error: 'Not signed in' }, { status: 401 })
  await removeConnection(user.id)
  return NextResponse.json({ ok: true })
}
