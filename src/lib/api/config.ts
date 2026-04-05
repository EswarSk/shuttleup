export function getInternalApiBaseUrl() {
  return process.env.INTERNAL_API_BASE_URL?.replace(/\/$/, '') ?? '';
}

export function buildInternalApiUrl(path: string) {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const baseUrl = getInternalApiBaseUrl();
  return baseUrl ? `${baseUrl}${normalizedPath}` : normalizedPath;
}
