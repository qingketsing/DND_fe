import { render, screen, waitFor } from '@testing-library/react'
import { vi } from 'vitest'

import HomePage from '@/app/page'
import * as api from '@/lib/api'
import * as storage from '@/lib/session-storage'

vi.mock('@/lib/api')
vi.mock('@/lib/session-storage')

const sessionResponse = {
  id: 'sess-1',
  channel: 'dm-table',
  history: [
    {
      id: 'msg-1',
      user: { id: 'dm', name: 'DM Agent' },
      message: { content: 'The hall is silent.' },
      sequence: 1,
      source: 'agent' as const,
      created_at: '2026-04-08T00:00:00Z'
    }
  ],
  created_at: '2026-04-08T00:00:00Z',
  updated_at: '2026-04-08T00:00:00Z'
}

describe('HomePage session initialization', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('restores a saved session on load', async () => {
    vi.mocked(storage.readStoredSessionId).mockReturnValue('sess-1')
    vi.mocked(api.getSession).mockResolvedValue(sessionResponse)

    render(<HomePage />)

    await waitFor(() => {
      expect(screen.getAllByText('Connected').length).toBeGreaterThan(0)
    })

    expect(api.getSession).toHaveBeenCalledWith('sess-1')
    expect(screen.getByText('The hall is silent.')).toBeInTheDocument()
  })

  it('creates a new session when restore fails', async () => {
    vi.mocked(storage.readStoredSessionId).mockReturnValue('stale-session')
    vi.mocked(api.getSession).mockRejectedValue(new Error('not found'))
    vi.mocked(api.createSession).mockResolvedValue(sessionResponse)

    render(<HomePage />)

    await waitFor(() => {
      expect(api.createSession).toHaveBeenCalled()
    })

    expect(storage.clearStoredSessionId).toHaveBeenCalled()
    expect(storage.writeStoredSessionId).toHaveBeenCalledWith('sess-1')
  })
})
