import type { ReactNode } from 'react'

import { AuthProvider } from '@/lib/auth-context'

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <AuthProvider>
      <div
        className="flex min-h-screen items-center justify-center px-6 py-10"
        style={{ backgroundColor: 'var(--bg-app)' }}
      >
        {children}
      </div>
    </AuthProvider>
  )
}
