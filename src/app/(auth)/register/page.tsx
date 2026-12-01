import type { Metadata } from 'next'
import { Suspense } from 'react'
import { redirect } from 'next/navigation'
import { AuthForm } from '@/components/AuthForm'
import { getSessionUser } from '@/lib/auth'

export const metadata: Metadata = { title: 'Create account' }

export default async function RegisterPage() {
  if (await getSessionUser().catch(() => null)) redirect('/dashboard')
  return <Suspense><AuthForm mode="register" /></Suspense>
}
