import { proxyJsonRequest } from '@/lib/server-api'

export async function POST(request: Request) {
  return proxyJsonRequest(request, '/auth/register')
}
