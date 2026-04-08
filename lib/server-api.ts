function copyRequestHeaders(request: Request): HeadersInit | undefined {
  const contentType = request.headers.get('content-type')

  if (!contentType) {
    return undefined
  }

  return {
    'content-type': contentType
  }
}

export function getInternalApiBaseUrl(): string {
  return (process.env.INTERNAL_API_BASE_URL ?? 'http://localhost:8080').replace(/\/$/, '')
}

export async function proxyJsonRequest(request: Request, path: string): Promise<Response> {
  const body =
    request.method === 'GET' || request.method === 'HEAD' ? undefined : await request.text()

  const upstream = await fetch(`${getInternalApiBaseUrl()}${path}`, {
    method: request.method,
    headers: copyRequestHeaders(request),
    body
  })

  const responseBody = await upstream.text()
  const responseHeaders = new Headers()
  const contentType = upstream.headers.get('content-type')

  if (contentType) {
    responseHeaders.set('content-type', contentType)
  }

  return new Response(responseBody, {
    status: upstream.status,
    headers: responseHeaders
  })
}
