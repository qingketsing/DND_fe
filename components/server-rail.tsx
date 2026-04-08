export function ServerRail() {
  return (
    <div className="flex h-full flex-col items-center gap-4 p-4">
      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--accent)] font-semibold text-white shadow-[0_10px_35px_rgba(124,92,255,0.35)]">
        DM
      </div>
      <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[var(--border)] bg-white/5 text-sm text-[var(--text-primary)]">
        C
      </div>
      <div className="h-10 w-1 rounded-full bg-[var(--accent)]" />
    </div>
  )
}
