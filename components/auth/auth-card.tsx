import type { PropsWithChildren } from 'react'

export function AuthCard({
  title,
  subtitle,
  children
}: PropsWithChildren<{ title: string; subtitle: string }>) {
  return (
    <div className="w-full max-w-md rounded-[28px] border border-white/10 bg-[rgba(27,29,36,0.94)] p-6 shadow-[0_24px_60px_rgba(15,23,42,0.45)]">
      <p className="text-xs uppercase tracking-[0.18em] text-[var(--text-muted)]">DM Table</p>
      <h1 className="mt-4 text-3xl font-semibold text-[var(--text-primary)]">{title}</h1>
      <p className="mt-2 text-sm text-[var(--text-secondary)]">{subtitle}</p>
      <div className="mt-6">{children}</div>
    </div>
  )
}
