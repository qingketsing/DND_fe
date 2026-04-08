export function getAvatarInitial(name: string): string {
  return name.trim().charAt(0).toUpperCase() || '?'
}

export function formatMessageTime(iso: string): string {
  return new Intl.DateTimeFormat('en-US', {
    hour: 'numeric',
    minute: '2-digit'
  }).format(new Date(iso))
}
