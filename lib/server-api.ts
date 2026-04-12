function copyRequestHeaders(request: Request): HeadersInit | undefined {
  const headers: Record<string, string> = {}
  for (const [key, value] of request.headers.entries()) {
    if (key === 'content-type' || key === 'cookie') {
      headers[key] = value
    }
  }

  return Object.keys(headers).length > 0 ? headers : undefined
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
  const setCookie = upstream.headers.get('set-cookie')

  if (contentType) {
    responseHeaders.set('content-type', contentType)
  }

  if (setCookie) {
    responseHeaders.set('set-cookie', setCookie)
  }

  return new Response(responseBody, {
    status: upstream.status,
    headers: responseHeaders
  })
}
