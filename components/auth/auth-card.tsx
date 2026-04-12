import type { PropsWithChildren } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

export function AuthCard({
  title,
  subtitle,
  children
}: PropsWithChildren<{ title: string; subtitle: string }>) {
  return (
    <Card className="w-full max-w-md bg-[rgba(27,29,36,0.94)] border-white/10 shadow-[0_24px_60px_rgba(15,23,42,0.45)]">
      <CardHeader>
        <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">DM Table</p>
        <CardTitle className="text-3xl text-foreground">{title}</CardTitle>
        <CardDescription className="text-muted-foreground">{subtitle}</CardDescription>
      </CardHeader>
      <CardContent>
        {children}
      </CardContent>
    </Card>
  )
}
