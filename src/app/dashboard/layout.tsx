import type { Metadata } from 'next'
import { requireUser } from '@/lib/auth'
import { Sidebar } from '@/components/dashboard/Sidebar'

export const metadata: Metadata = { title: 'Dashboard', robots: { index: false } }

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser('/dashboard')
  return (
    <div className="sx-dash">
      <style>{`
        .sx-dash { display: grid; grid-template-columns: 248px minmax(0, 1fr); min-height: 100dvh; background: var(--soft); }
        .sx-dash-main { padding: 32px; display: grid; gap: 24px; align-content: start; }
        @media (max-width: 860px) { .sx-dash { grid-template-columns: 1fr; grid-template-rows: auto 1fr; } .sx-dash-main { padding: 20px 16px 40px; } }
      `}</style>
      <Sidebar name={user.name || user.email} plan={user.plan} />
      <main className="sx-dash-main">{children}</main>
    </div>
  )
}
