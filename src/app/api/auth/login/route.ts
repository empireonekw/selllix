import { NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { z } from 'zod'
import { connectDB } from '@/lib/db'
import { User } from '@/lib/models'
import { createSession } from '@/lib/auth'
import { allow, clientIp } from '@/lib/rate-limit'

const Body = z.object({ email: z.string().trim().toLowerCase().email().max(200), password: z.string().min(1).max(200) })
const FAIL = { error: 'Wrong email or password.' }
const SLOW = { error: 'Too many attempts. Wait 15 minutes and try again.' }

export async function POST(req: Request) {
  if (!allow(`login:${clientIp(req.headers)}`, 10, 900_000)) return NextResponse.json(SLOW, { status: 429 })
  const parsed = Body.safeParse(await req.json().catch(() => null))
  if (!parsed.success) return NextResponse.json(FAIL, { status: 400 })
  const { email, password } = parsed.data
  if (!allow(`login-email:${email}`, 10, 900_000)) return NextResponse.json(SLOW, { status: 429 })
  await connectDB()
  const user = await User.findOne({ email }).select('+passwordHash')
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) return NextResponse.json(FAIL, { status: 401 })
  await createSession({ id: String(user._id) })
  return NextResponse.json({ ok: true })
}
