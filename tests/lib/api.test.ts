import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { createSession, getSession, sendMessage } from '@/lib/api'

const sessionResponse = {
  id: 'sess-1',
  channel: 'dm-table',
  history: [],
  created_at: '2026-04-08T00:00:00Z',
  updated_at: '2026-04-08T00:00:00Z'
}

describe('api helpers', () => {
  const originalFetch = global.fetch

  beforeEach(() => {
    vi.stubEnv('NEXT_PUBLIC_API_BASE_URL', 'http://localhost:8080')
  })

  afterEach(() => {
    global.fetch = originalFetch
    vi.unstubAllEnvs()
  })

  it('creates a session', async () => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => sessionResponse
    }) as typeof fetch

    await expect(createSession()).resolves.toEqual(sessionResponse)
    expect(global.fetch).toHaveBeenCalledWith('http://localhost:8080/sessions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      }
    })
  })

  it('restores a session', async () => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => sessionResponse
    }) as typeof fetch

    await expect(getSession('sess-1')).resolves.toEqual(sessionResponse)
  })

  it('sends a message', async () => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => sessionResponse
    }) as typeof fetch

    await expect(
      sendMessage('sess-1', {
        userId: 'user-1',
        userName: 'Player',
        content: 'Open the door'
      })
    ).resolves.toEqual(sessionResponse)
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
