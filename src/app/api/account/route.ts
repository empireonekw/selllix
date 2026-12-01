import { NextResponse } from 'next/server'
import { connectDB } from '@/lib/db'
import { EbayConnection, SearchLog, User } from '@/lib/models'
import { clearSession, getSessionUser } from '@/lib/auth'

/** Delete the signed-in account and everything linked to it. */
export async function DELETE() {
  const user = await getSessionUser()
  if (!user) return NextResponse.json({ error: 'Not signed in' }, { status: 401 })
  await connectDB()
  await Promise.all([
    EbayConnection.deleteMany({ userId: user.id }),
    SearchLog.deleteMany({ userId: user.id }),
    User.deleteOne({ _id: user.id }),
  ])
  await clearSession()
  return NextResponse.json({ ok: true })
}
