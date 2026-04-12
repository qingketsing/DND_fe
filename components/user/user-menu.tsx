'use client'

export function UserMenu({
  displayName,
  onLogout
}: {
  displayName: string
  onLogout: () => Promise<void> | void
}) {
  return (
    <div className="flex items-center justify-between rounded-[18px] border border-white/10 bg-white/5 px-4 py-3">
      <div>
        <p className="text-xs uppercase tracking-[0.16em] text-[var(--text-muted)]">Signed in</p>
        <p className="mt-1 text-sm font-medium text-[var(--text-primary)]">{displayName}</p>
      </div>
      <button
        className="rounded-xl border border-white/10 px-3 py-2 text-sm text-[var(--text-primary)]"
        onClick={() => void onLogout()}
        type="button"
      >
        Logout
      </button>
    </div>
  )
}
