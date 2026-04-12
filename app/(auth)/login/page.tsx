'use client'

import { useRouter } from 'next/navigation'

import { AuthCard } from '@/components/auth/auth-card'
import { LoginForm } from '@/components/auth/login-form'

export default function LoginPage() {
  const router = useRouter()

  return (
    <AuthCard title="Welcome Back" subtitle="Log in to return to the DM Table.">
      <LoginForm onSuccess={() => router.push('/sessions')} />
    </AuthCard>
  )
}
