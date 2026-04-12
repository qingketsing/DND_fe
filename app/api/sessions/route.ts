import { proxyJsonRequest } from '@/lib/server-api'

export async function GET(request: Request): Promise<Response> {
  return proxyJsonRequest(request, '/sessions')
}

export async function POST(request: Request): Promise<Response> {
  return proxyJsonRequest(request, '/sessions')
}
