export function ChatHeader({ statusLabel }: { statusLabel: string }) {
  return (
    <header
      className="flex items-center justify-between border-b px-[22px] py-[18px]"
      style={{ borderColor: 'rgba(148, 163, 184, 0.09)' }}
    >
      <div>
        <h2 className="text-lg font-semibold"># dm-table</h2>
        <p className="mt-1 text-sm" style={{ color: '#d6d9e0' }}>
          Ask rules, lore, and actions in-character.
        </p>
      </div>
      <div
        className="text-xs uppercase tracking-[0.12em]"
        style={{ color: '#fb7185' }}
      >
        {statusLabel}
      </div>
    </header>
  )
}
