import type { Metadata } from 'next'
import type { ReactNode } from 'react'

import './globals.css'
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: 'DM Table',
  description: 'Discord-style DM chat client'
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={cn("font-sans")}>
      <body>{children}</body>
    </html>
  )
}
