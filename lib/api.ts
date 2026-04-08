import type { SendMessageInput, SessionResponse } from '@/lib/types'

function getBaseUrl(): string {
  const value = process.env.NEXT_PUBLIC_API_BASE_URL
  if (!value) {
    throw new Error('NEXT_PUBLIC_API_BASE_URL is not configured')
  }

  return value.replace(/\/$/, '')
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${getBaseUrl()}${path}`, {
    headers: {
      'Content-Type': 'application/json'
    },
    ...init
  })

  if (!response.ok) {
    throw new Error(`Request failed: ${response.status} ${response.statusText}`)
  }

  return response.json() as Promise<T>
}

export function createSession(): Promise<SessionResponse> {
  return request<SessionResponse>('/sessions', {
    method: 'POST'
  })
}

export function getSession(sessionId: string): Promise<SessionResponse> {
  return request<SessionResponse>(`/sessions/${sessionId}`)
}

export function sendMessage(
  sessionId: string,
  input: SendMessageInput
): Promise<SessionResponse> {
  return request<SessionResponse>(`/sessions/${sessionId}/messages`, {
    method: 'POST',
    body: JSON.stringify(input)
  })
}
