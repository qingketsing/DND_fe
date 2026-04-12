const ERROR_MESSAGES: Record<string, string> = {
  invalid_credentials: 'Invalid email or password.',
  email_already_registered: 'This email is already registered.',
  weak_password: 'Password does not meet the requirements.',
  password_mismatch: 'Passwords do not match.',
  unauthorized: 'Please log in again.',
  session_not_found: 'This session does not exist.',
  session_forbidden: 'You do not have access to this session.',
  internal_error: 'Something went wrong. Try again.'
}

export function getErrorMessage(code?: string, fallback?: string): string {
  if (code && ERROR_MESSAGES[code]) {
    return ERROR_MESSAGES[code]
  }

  return fallback ?? 'Something went wrong. Try again.'
}
