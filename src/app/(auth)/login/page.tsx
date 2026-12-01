import type { Metadata } from 'next'
import { Suspense } from 'react'
import { redirect } from 'next/navigation'
import { AuthForm } from '@/components/AuthForm'
import { getSessionUser } from '@/lib/auth'

export const metadata: Metadata = { title: 'Log in' }

export default async function LoginPage() {
  if (await getSessionUser().catch(() => null)) redirect('/dashboard')
  return <Suspense><AuthForm mode="login" /></Suspense>
}
