export function ChannelSidebar({
  sessionId,
  subtitle,
  statusLabel,
  title = 'DM Table',
  channelName = '# dm-table'
}: {
  sessionId: string | null
  subtitle: string
  statusLabel: string
  title?: string
  channelName?: string
}) {
  return (
    <div className="flex h-full flex-col px-[18px] py-6">
      <p className="text-xs uppercase tracking-[0.16em]" style={{ color: '#64748b' }}>
        Campaign
      </p>
      <h1 className="mt-4 text-[28px] font-semibold tracking-[-0.02em]">{title}</h1>
      <div
        className="mt-4 rounded-[14px] px-[14px] py-3"
        style={{ backgroundColor: 'rgba(244, 114, 182, 0.12)', color: '#f8fafc' }}
      >
        <p className="text-sm font-semibold">{channelName}</p>
      </div>
      <p className="mt-4 text-sm leading-6" style={{ color: '#cbd5e1' }}>
        {subtitle}
      </p>
      <div
        className="mt-5 rounded-[18px] px-4 py-4"
        style={{ backgroundColor: 'rgba(255, 255, 255, 0.03)', color: '#cbd5e1' }}
      >
        <p className="text-xs uppercase tracking-[0.16em]" style={{ color: '#64748b' }}>
          Session
        </p>
        <p className="mt-2 break-all text-sm font-medium text-[var(--text-primary)]">
          {sessionId ?? 'Pending'}
        </p>
        <p className="mt-4 text-xs uppercase tracking-[0.16em]" style={{ color: '#64748b' }}>
          Status
        </p>
        <p className="mt-2 text-sm font-medium text-[var(--text-primary)]">{statusLabel}</p>
      </div>
    </div>
  )
}
