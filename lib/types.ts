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

export type EnqueueMessageResponse = {
  message_id: string
  job_id: string
  session_id: string
  status: string
}

export type MessageJobResponse = {
  id: string
  status: string
  attempt_count: number
  queued_at: string
  started_at?: string
  finished_at?: string
  latency_ms: number
  last_error_code?: string
  last_error_message?: string
}

export type AssistantReplyRecord = {
  message_id: string
  content: string
  reply_to_message_id: string
  source_job_id: string
}

export type MessageStatusResponse = {
  message_id: string
  session_id: string
  status: string
  job: MessageJobResponse
  assistant_reply?: AssistantReplyRecord
}
