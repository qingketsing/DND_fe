export type HistoryRecord = {
  id: string
  user: {
    id: string
    name: string
  }
  message: {
    content: string
  }
  sequence: number
  source: 'user' | 'agent' | 'system'
  created_at: string
}

export type CurrentUser = {
  id: string
  email: string
  display_name: string
}

export type AuthSuccessResponse = {
  success: true
  message: string
  user: CurrentUser
}

export type LogoutSuccessResponse = {
  success: true
  message: string
}

export type ApiErrorResponse = {
  error: {
    code: string
    message: string
  }
}

export type SessionListItem = {
  id: string
  title: string
  channel: string
  updated_at: string
}

export type SessionListResponse = {
  items: SessionListItem[]
}

export type SessionResponse = {
  id: string
  user_id: string
  title: string
  channel: string
  history: HistoryRecord[]
  created_at: string
  updated_at: string
}

export type SendMessageInput = {
  content: string
}
