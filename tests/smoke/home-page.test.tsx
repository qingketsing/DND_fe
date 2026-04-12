import { render, screen, waitFor } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import HomePage from '@/app/page'

const replaceMock = vi.fn()
const useAuthMock = vi.fn()

vi.mock('next/navigation', () => ({
  useRouter: () => ({
    replace: replaceMock
  })
}))

vi.mock('@/lib/auth-context', async () => {
  const actual = await vi.importActual<typeof import('@/lib/auth-context')>('@/lib/auth-context')

  return {
    ...actual,
    useAuth: () => useAuthMock()
  }
})

describe('HomePage', () => {
  it('redirects unauthenticated users to login', async () => {
    useAuthMock.mockReturnValue({
      initialized: true,
      authenticated: false
    })

    render(<HomePage />)

    expect(screen.getByText('Loading...')).toBeInTheDocument()
    await waitFor(() => {
      expect(replaceMock).toHaveBeenCalledWith('/login')
    })
  })

  it('redirects authenticated users to sessions', async () => {
    useAuthMock.mockReturnValue({
      initialized: true,
      authenticated: true
    })

    render(<HomePage />)

    await waitFor(() => {
      expect(replaceMock).toHaveBeenCalledWith('/sessions')
    })
  })
})
