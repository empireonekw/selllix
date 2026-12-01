import { NextResponse } from 'next/server'
import { z } from 'zod'
import { connectDB } from '@/lib/db'
import { ContactMessage } from '@/lib/models'
import { allow, clientIp } from '@/lib/rate-limit'

const Body = z.object({
  name: z.string().trim().min(1).max(120),
  email: z.string().trim().email().max(200),
  subject: z.string().trim().min(1).max(200),
  message: z.string().trim().min(5).max(5000),
})

export async function POST(req: Request) {
  if (!allow(`contact:${clientIp(req.headers)}`, 5, 3_600_000)) return NextResponse.json({ error: 'Too many messages. Please try again later.' }, { status: 429 })
  const parsed = Body.safeParse(await req.json().catch(() => null))
  if (!parsed.success) return NextResponse.json({ error: 'Please fill in every field with a valid email.' }, { status: 400 })
  await connectDB()
  await ContactMessage.create(parsed.data)
  return NextResponse.json({ ok: true })
}
