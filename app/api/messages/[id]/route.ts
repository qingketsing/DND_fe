import { proxyJsonRequest } from '@/lib/server-api'

export async function GET(
  request: Request,
  context: {
    params: Promise<{ id: string }>
  }
): Promise<Response> {
  const { id } = await context.params

  return proxyJsonRequest(request, `/messages/${id}`)
}
