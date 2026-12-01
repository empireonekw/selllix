import { NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { z } from 'zod'
import { connectDB } from '@/lib/db'
import { User } from '@/lib/models'
import { createSession } from '@/lib/auth'
import { allow, clientIp } from '@/lib/rate-limit'

const Body = z.object({
  name: z.string().trim().min(1).max(80),
  email: z.string().trim().toLowerCase().email().max(200),
  password: z.string().min(8).max(200),
  terms: z.literal('yes'),
})

export async function POST(req: Request) {
  if (!allow(`reg:${clientIp(req.headers)}`, 5, 3_600_000)) return NextResponse.json({ error: 'Too many sign ups from your network. Try again later.' }, { status: 429 })
  const parsed = Body.safeParse(await req.json().catch(() => null))
  if (!parsed.success) return NextResponse.json({ error: 'Enter your name, a valid email and a password of 8 or more characters, and accept the terms.' }, { status: 400 })
  const { name, email, password } = parsed.data
  await connectDB()
  if (await User.exists({ email })) return NextResponse.json({ error: 'An account with this email already exists. Log in instead.' }, { status: 409 })
  const user = await User.create({ name, email, passwordHash: await bcrypt.hash(password, 12) })
  await createSession({ id: String(user._id) })
  return NextResponse.json({ ok: true })
}
