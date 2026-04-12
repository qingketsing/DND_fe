'use client'

import { useRouter } from 'next/navigation'

import { AuthCard } from '@/components/auth/auth-card'
import { RegisterForm } from '@/components/auth/register-form'

export default function RegisterPage() {
  const router = useRouter()

  return (
    <AuthCard title="Join the Table" subtitle="Create your account and enter the campaign.">
      <RegisterForm onSuccess={() => router.push('/sessions')} />
    </AuthCard>
  )
}
