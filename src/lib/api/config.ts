export function getInternalApiBaseUrl() {
  const configuredBase = process.env.BACKEND_API_BASE_URL ?? process.env.INTERNAL_API_BASE_URL;

  if (configuredBase) {
    return configuredBase.replace(/\/$/, '');
  }
  const port = process.env.PORT ?? '3000';
  return `http://localhost:${port}`;
}

export function buildInternalApiUrl(path: string) {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const baseUrl = getInternalApiBaseUrl();
  return baseUrl ? `${baseUrl}${normalizedPath}` : normalizedPath;
}
