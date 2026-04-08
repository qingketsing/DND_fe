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

export type SessionResponse = {
  id: string
  channel: string
  history: HistoryRecord[]
  created_at: string
  updated_at: string
}

export type SendMessageInput = {
  userId: string
  userName: string
  content: string
}
