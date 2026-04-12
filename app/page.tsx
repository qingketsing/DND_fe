'use client'

import { useRouter } from 'next/navigation'
import { useEffect } from 'react'

import { AuthProvider, useAuth } from '@/lib/auth-context'

function HomeRedirect() {
  const router = useRouter()
  const { authenticated, initialized } = useAuth()

  useEffect(() => {
    if (!initialized) {
      return
    }

    router.replace(authenticated ? '/sessions' : '/login')
  }, [authenticated, initialized, router])

  return <p className="p-6 text-[var(--text-secondary)]">Loading...</p>
}

export default function HomePage() {
  return (
    <AuthProvider>
      <HomeRedirect />
    </AuthProvider>
  )
}
