export function ChannelSidebar({
  sessionId,
  subtitle,
  statusLabel
}: {
  sessionId: string | null
  subtitle: string
  statusLabel: string
}) {
  return (
    <div className="flex h-full flex-col p-6">
      <p className="text-xs uppercase tracking-[0.2em] text-[var(--text-muted)]">Campaign</p>
      <h1 className="mt-4 text-2xl font-semibold">DM Table</h1>
      <p className="mt-3 text-sm text-[var(--text-secondary)]"># dm-table</p>
      <p className="mt-2 text-sm text-[var(--text-secondary)]">{subtitle}</p>
      <div className="mt-8 rounded-2xl border border-[var(--border)] bg-black/10 p-4">
        <p className="text-xs uppercase tracking-[0.2em] text-[var(--text-muted)]">Session</p>
        <p className="mt-2 break-all text-sm text-[var(--text-primary)]">{sessionId ?? 'Pending'}</p>
        <p className="mt-4 text-xs uppercase tracking-[0.2em] text-[var(--text-muted)]">Status</p>
        <p className="mt-2 text-sm text-[var(--text-primary)]">{statusLabel}</p>
      </div>
    </div>
  )
}
