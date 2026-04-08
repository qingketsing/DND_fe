import { proxyJsonRequest } from '@/lib/server-api'

export async function POST(request: Request): Promise<Response> {
  return proxyJsonRequest(request, '/sessions')
}
