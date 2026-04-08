import {
  clearStoredSessionId,
  readStoredSessionId,
  writeStoredSessionId
} from '@/lib/session-storage'

describe('session storage helpers', () => {
  beforeEach(() => {
    window.localStorage.clear()
  })

  it('reads and writes a session id', () => {
    writeStoredSessionId('session-123')
    expect(readStoredSessionId()).toBe('session-123')
  })

  it('returns null when storage is empty', () => {
    expect(readStoredSessionId()).toBeNull()
  })

  it('clears the stored session id', () => {
    writeStoredSessionId('session-123')
    clearStoredSessionId()
    expect(readStoredSessionId()).toBeNull()
  })
})
