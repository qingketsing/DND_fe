import { proxyJsonRequest } from '@/lib/server-api'

export async function POST(
  request: Request,
  context: {
    params: Promise<{ id: string }>
  }
): Promise<Response> {
  const { id } = await context.params

  return proxyJsonRequest(request, `/sessions/${id}/messages`)
}
