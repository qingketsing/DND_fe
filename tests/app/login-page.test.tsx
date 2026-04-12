import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import LoginPage from '@/app/(auth)/login/page'

const pushMock = vi.fn()

vi.mock('next/navigation', () => ({
  useRouter: () => ({
    push: pushMock
  })
}))

vi.mock('@/lib/auth-context', () => ({
  useAuth: () => ({
    refreshAuth: vi.fn()
  })
}))

describe('LoginPage', () => {
  it('renders the login form', () => {
    render(<LoginPage />)

    expect(screen.getByRole('heading', { name: /welcome back/i })).toBeInTheDocument()
    expect(screen.getByLabelText(/email/i)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /login/i })).toBeInTheDocument()
  })
})
