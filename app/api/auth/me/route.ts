import { proxyJsonRequest } from '@/lib/server-api'

export async function GET(request: Request) {
  return proxyJsonRequest(request, '/auth/me')
}
