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
    <main
      className="h-screen overflow-auto"
      style={{ backgroundColor: 'var(--bg-app)', color: 'var(--text-primary)' }}
    >
      <div className="mx-auto h-screen p-4">
        <div
          className="grid h-full min-h-[720px] min-w-[1120px] grid-cols-[72px_250px_minmax(0,1fr)] overflow-hidden rounded-[24px] border shadow-[0_24px_60px_rgba(15,23,42,0.4)]"
          data-testid="app-shell-grid"
          style={{ borderColor: 'rgba(148, 163, 184, 0.18)', backgroundColor: '#1b1d24' }}
        >
        <aside
          className="relative z-20 border-r"
          style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg-sidebar)' }}
        >
          {rail}
        </aside>
        <aside
          className="relative z-20 border-r"
          style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg-panel)' }}
        >
          {sidebar}
        </aside>
        <section
          className="relative z-10 flex min-h-[720px] min-w-0 w-full flex-col"
          style={{ backgroundColor: 'var(--bg-panel-2)' }}
        >
          {header}
          <div
            className="relative isolate min-h-0 w-full flex-1 overflow-hidden"
            data-testid="chat-scroll-region"
          >
            {messages}
            <div
              className="pointer-events-none absolute bottom-[22px] left-0 right-0 z-30 w-full"
              data-testid="chat-composer-layer"
            >
              <div className="pointer-events-auto min-w-full w-full">{composer}</div>
            </div>
          </div>
        </section>
      </div>
      </div>
    </main>
  )
}
