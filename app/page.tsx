export default function HomePage() {
  return (
    <main className="min-h-screen bg-[var(--bg-app)] text-[var(--text-primary)]">
      <div className="grid min-h-screen grid-cols-[72px_260px_1fr]">
        <aside className="border-r border-[var(--border)] bg-[var(--bg-sidebar)] p-4">
          <div className="rounded-2xl bg-[var(--accent-soft)] p-3 text-center font-semibold">
            DM
          </div>
        </aside>
        <section className="border-r border-[var(--border)] bg-[var(--bg-panel)] p-6">
          <p className="text-xs uppercase tracking-[0.2em] text-[var(--text-muted)]">
            Campaign
          </p>
          <h1 className="mt-4 text-2xl font-semibold">DM Table</h1>
          <p className="mt-2 text-sm text-[var(--text-secondary)]">Waiting on the DM</p>
          <p className="mt-6 text-sm text-[var(--text-secondary)]"># dm-table</p>
        </section>
        <section className="bg-[var(--bg-panel-2)] p-6">
          <header className="border-b border-[var(--border)] pb-4">
            <h2 className="text-xl font-semibold"># dm-table</h2>
          </header>
        </section>
      </div>
    </main>
  )
}
