import { afterEach, describe, expect, it, vi } from 'vitest'

import { createSession, getCurrentUser, getSession, sendMessage } from '@/lib/api'

const sessionResponse = {
  id: 'sess-1',
  user_id: 'user-1',
  title: 'New Session',
  channel: 'web',
  history: [],
  created_at: '2026-04-08T00:00:00Z',
  updated_at: '2026-04-08T00:00:00Z'
}

describe('api helpers', () => {
  const originalFetch = global.fetch

  afterEach(() => {
    global.fetch = originalFetch
  })

  it('creates a session', async () => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => sessionResponse
    }) as typeof fetch

    await expect(createSession()).resolves.toEqual(sessionResponse)
    expect(global.fetch).toHaveBeenCalledWith('/api/sessions', {
      method: 'POST',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        channel: 'web'
      })
    })
  })

  it('restores a session', async () => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => sessionResponse
    }) as typeof fetch

    await expect(getSession('sess-1')).resolves.toEqual(sessionResponse)
    expect(global.fetch).toHaveBeenCalledWith('/api/sessions/sess-1', {
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json'
      }
    })
  })

  it('sends only content when posting a message', async () => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => sessionResponse
    }) as typeof fetch

    await expect(sendMessage('sess-1', { content: 'Open the door' })).resolves.toEqual(
      sessionResponse
    )
    expect(global.fetch).toHaveBeenCalledWith('/api/sessions/sess-1/messages', {
      method: 'POST',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        content: 'Open the door'
      })
    })
  })

  it('includes credentials when requesting current user', async () => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        success: true,
        message: 'current user loaded',
        user: {
          id: 'user-1',
          email: 'user@opencumt.org',
          display_name: 'Qingke'
        }
      })
    }) as typeof fetch

    await getCurrentUser()

    expect(global.fetch).toHaveBeenCalledWith('/api/auth/me', {
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json'
      }
    })
  })

  it('throws a readable error for non-2xx responses', async () => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: false,
      status: 500,
      statusText: 'Internal Server Error',
      text: async () => 'boom'
    }) as typeof fetch

    await expect(createSession()).rejects.toThrow('Request failed: 500 Internal Server Error')
  })
})
