import type {
  AuthSuccessResponse,
  EnqueueMessageResponse,
  LogoutSuccessResponse,
  MessageStatusResponse,
  SendMessageInput,
  SessionListResponse,
  SessionResponse
} from '@/lib/types'

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(path, {
    ...buildInit(init)
  })

  if (!response.ok) {
    throw new Error(`Request failed: ${response.status} ${response.statusText}`)
  }

  return response.json() as Promise<T>
}

function buildInit(init?: RequestInit): RequestInit {
  return {
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers ?? {})
    },
    ...init
  }
}

export function createSession(): Promise<SessionResponse> {
  return request<SessionResponse>('/api/sessions', {
    method: 'POST',
    body: JSON.stringify({
      channel: 'web'
    })
  })
}

export function getSession(sessionId: string): Promise<SessionResponse> {
  return request<SessionResponse>(`/api/sessions/${sessionId}`)
}

export function getSessions(): Promise<SessionListResponse> {
  return request<SessionListResponse>('/api/sessions')
}

export function deleteSession(sessionId: string): Promise<void> {
  return request<void>(`/api/sessions/${sessionId}`, {
    method: 'DELETE'
  })
}

export function getCurrentUser(): Promise<AuthSuccessResponse> {
  return request<AuthSuccessResponse>('/api/auth/me')
}

export function login(input: {
  email: string
  password: string
}): Promise<AuthSuccessResponse> {
  return request<AuthSuccessResponse>('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify(input)
  })
}

export function register(input: {
  email: string
  password: string
  confirm_password: string
  display_name: string
}): Promise<AuthSuccessResponse> {
  return request<AuthSuccessResponse>('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify(input)
  })
}

export function logout(): Promise<LogoutSuccessResponse> {
  return request<LogoutSuccessResponse>('/api/auth/logout', {
    method: 'POST'
  })
}

export function sendMessage(
  sessionId: string,
  input: SendMessageInput
): Promise<EnqueueMessageResponse> {
  return request<EnqueueMessageResponse>(`/api/sessions/${sessionId}/messages`, {
    method: 'POST',
    body: JSON.stringify({
      content: input.content
    })
  })
}

export function getMessageStatus(messageId: string): Promise<MessageStatusResponse> {
  return request<MessageStatusResponse>(`/api/messages/${messageId}`)
}
