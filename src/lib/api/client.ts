import { cookies } from 'next/headers';

import { buildInternalApiUrl } from '@/lib/api/config';

export async function internalApiFetch(path: string, init?: RequestInit) {
  const cookieStore = await cookies();
  const cookieHeader = cookieStore
    .getAll()
    .map(({ name, value }) => `${name}=${value}`)
    .join('; ');

  return fetch(buildInternalApiUrl(path), {
    ...init,
    headers: {
      'content-type': 'application/json',
      ...(cookieHeader ? { cookie: cookieHeader } : {}),
      ...(init?.headers ?? {}),
    },
    cache: 'no-store',
  });
}

export async function internalApiJson<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await internalApiFetch(path, init);

  if (!response.ok) {
    const text = await response.text();
    throw new Error(text || `Internal API request failed: ${response.status}`);
  }

  return (await response.json()) as T;
}
