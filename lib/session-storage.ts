const STORAGE_KEY = 'dm-table.session-id'

export function readStoredSessionId(): string | null {
  try {
    return window.localStorage.getItem(STORAGE_KEY)
  } catch {
    return null
  }
}

export function writeStoredSessionId(sessionId: string): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, sessionId)
  } catch {
    // Ignore storage errors in the MVP.
  }
}

export function clearStoredSessionId(): void {
  try {
    window.localStorage.removeItem(STORAGE_KEY)
  } catch {
    // Ignore storage errors in the MVP.
  }
}
