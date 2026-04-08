export function ChatHeader({ statusLabel }: { statusLabel: string }) {
  return (
    <header className="flex items-center justify-between border-b border-[var(--border)] px-6 py-4">
      <div>
        <h2 className="text-lg font-semibold"># dm-table</h2>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          Ask rules, lore, and actions in-character.
        </p>
      </div>
      <div className="flex items-center gap-2 text-sm text-[var(--text-secondary)]">
        <span className="h-2.5 w-2.5 rounded-full bg-[var(--accent)]" />
        <span>{statusLabel}</span>
      </div>
    </header>
  )
}
