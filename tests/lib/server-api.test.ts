import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { getInternalApiBaseUrl, proxyJsonRequest } from '@/lib/server-api'

describe('server api proxy helpers', () => {
  const originalFetch = global.fetch

  beforeEach(() => {
    vi.clearAllMocks()
  })

  afterEach(() => {
    global.fetch = originalFetch
    vi.unstubAllEnvs()
  })

  it('uses INTERNAL_API_BASE_URL when provided and trims a trailing slash', () => {
    vi.stubEnv('INTERNAL_API_BASE_URL', 'http://dnd-app:8080/')

    expect(getInternalApiBaseUrl()).toBe('http://dnd-app:8080')
  })

  it('falls back to localhost for host-side development', () => {
    expect(getInternalApiBaseUrl()).toBe('http://localhost:8080')
  })

  it('proxies method, content-type, and body to the backend', async () => {
    global.fetch = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ id: 'sess-1' }), {
        status: 201,
        headers: {
          'Content-Type': 'application/json'
        }
      })
    ) as typeof fetch

    vi.stubEnv('INTERNAL_API_BASE_URL', 'http://dnd-app:8080')

    const request = new Request('http://localhost:3000/api/sessions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ userName: 'Player' })
    })

    const response = await proxyJsonRequest(request, '/sessions')

    expect(global.fetch).toHaveBeenCalledWith('http://dnd-app:8080/sessions', {
      method: 'POST',
      headers: {
        'content-type': 'application/json'
      },
      body: JSON.stringify({ userName: 'Player' })
    })
    expect(response.status).toBe(201)
    await expect(response.json()).resolves.toEqual({ id: 'sess-1' })
  })
})
