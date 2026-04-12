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
      className="h-screen w-screen bg-[var(--bg-app)] text-[var(--text-primary)]"
    >
      <div className="grid h-full grid-cols-[280px_minmax(0,1fr)] overflow-hidden bg-[var(--bg-panel-2)]">
        <aside className="border-r border-white/10 bg-[var(--bg-panel)] p-6">{sidebar}</aside>
        <section className="p-8">{children}</section>
      </div>
    </main>
  )
}
