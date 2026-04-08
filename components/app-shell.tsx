import type { ReactNode } from 'react'

export function AppShell({
  rail,
  sidebar,
  header,
  messages,
  composer
}: {
  rail: ReactNode
  sidebar: ReactNode
  header: ReactNode
  messages: ReactNode
  composer: ReactNode
}) {
  return (
    <main className="min-h-screen bg-[var(--bg-app)] text-[var(--text-primary)]">
      <div className="grid min-h-screen grid-cols-1 md:grid-cols-[72px_260px_1fr]">
        <aside className="hidden border-r border-[var(--border)] bg-[var(--bg-sidebar)] md:block">
          {rail}
        </aside>
        <aside className="hidden border-r border-[var(--border)] bg-[var(--bg-panel)] md:block">
          {sidebar}
        </aside>
        <section className="flex min-h-screen min-w-0 flex-col bg-[var(--bg-panel-2)]">
          {header}
          <div className="min-h-0 flex-1 overflow-hidden">{messages}</div>
          {composer}
        </section>
      </div>
    </main>
  )
}
