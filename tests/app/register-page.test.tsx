import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import RegisterPage from '@/app/(auth)/register/page'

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

describe('RegisterPage', () => {
  it('renders the register form', () => {
    render(<RegisterPage />)

    expect(screen.getByRole('heading', { name: /join the table/i })).toBeInTheDocument()
    expect(screen.getByLabelText(/display name/i)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /create account/i })).toBeInTheDocument()
  })
})
