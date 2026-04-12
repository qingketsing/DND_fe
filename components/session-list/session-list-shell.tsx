import type { ReactNode } from 'react'

export function SessionListShell({
  sidebar,
  children
}: {
  sidebar: ReactNode
  children: ReactNode
}) {
  return (
    <main
      className="min-h-screen px-4 py-4"
      style={{ backgroundColor: 'var(--bg-app)', color: 'var(--text-primary)' }}
    >
      <div className="grid min-h-[720px] grid-cols-[280px_minmax(0,1fr)] overflow-hidden rounded-[24px] border border-white/10 bg-[var(--bg-panel-2)] shadow-[0_24px_60px_rgba(15,23,42,0.4)]">
        <aside className="border-r border-white/10 bg-[var(--bg-panel)] p-6">{sidebar}</aside>
        <section className="p-8">{children}</section>
      </div>
    </main>
  )
}
