import mongoose from 'mongoose'
import { NextResponse } from 'next/server'
import { connectDB } from '@/lib/db'

export const dynamic = 'force-dynamic'

/** Used by scripts/deploy.sh: ok only when the database answers. */
export async function GET() {
  try {
    await connectDB()
    await mongoose.connection.db?.admin().ping()
    return NextResponse.json({ ok: true })
  } catch {
    return NextResponse.json({ ok: false }, { status: 503 })
  }
}
