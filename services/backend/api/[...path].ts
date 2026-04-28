export const runtime = 'nodejs';

function getUpstreamApiBaseUrl() {
  const upstream = process.env.UPSTREAM_API_BASE_URL?.trim().replace(/\/$/, '');
  if (!upstream) {
    throw new Error('Missing UPSTREAM_API_BASE_URL');
  }
  return upstream;
}

function buildUpstreamUrl(request: Request) {
  const upstream = getUpstreamApiBaseUrl();
  const incoming = new URL(request.url);
  return `${upstream}${incoming.pathname}${incoming.search}`;
}

function copyRequestHeaders(headers: Headers): Headers {
  const forwarded = new Headers();
  for (const [key, value] of headers.entries()) {
    if (key.toLowerCase() === 'host' || key.toLowerCase() === 'content-length') continue;
    forwarded.set(key, value);
  }
  return forwarded;
}

function copyResponseHeaders(headers: Headers): Headers {
  const copied = new Headers();
  for (const [key, value] of headers.entries()) {
    if (key.toLowerCase() === 'content-length') continue;
    copied.append(key, value);
  }
  return copied;
}

export default async function handler(request: Request) {
  let upstreamUrl: string;
  try {
    upstreamUrl = buildUpstreamUrl(request);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Backend proxy misconfigured';
    return Response.json({ error: message }, { status: 500 });
  }

  const init: RequestInit = {
    method: request.method,
    headers: copyRequestHeaders(request.headers),
    redirect: 'manual',
  };

  if (request.method !== 'GET' && request.method !== 'HEAD') {
    init.body = await request.text();
  }

  const upstreamResponse = await fetch(upstreamUrl, init);
  const body = await upstreamResponse.arrayBuffer();

  return new Response(body, {
    status: upstreamResponse.status,
    statusText: upstreamResponse.statusText,
    headers: copyResponseHeaders(upstreamResponse.headers),
  });
}
