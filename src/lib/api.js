/**
 * Hybrid Express + Next.js API helper:
 *  - Client components talk to the same origin (empty base -> `/api/v1/*`)
 *  - Server Components / Server Actions talk directly to the local Express listener
 *    (`http://127.0.0.1:${PORT}`), forwarding cookies when present.
 */
export function getApiBase() {
  if (typeof window !== 'undefined') return '';
  return `http://127.0.0.1:${process.env.PORT || 3000}`;
}

export function getApiV1Base() {
  return `${getApiBase()}/api/v1`;
}

/** Unwraps the uniform `{ success, message, data }` API envelope. */
export async function apiFetch(endpoint, options = {}) {
  const path = endpoint.startsWith('/api/v1')
    ? endpoint
    : `/api/v1${endpoint.startsWith('/') ? endpoint : `/${endpoint}`}`;

  const isFormData = typeof FormData !== 'undefined' && options.body instanceof FormData;
  const headers = {
    ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
    ...(options.headers || {}),
  };

  const res = await fetch(`${getApiBase()}${path}`, {
    credentials: 'include',
    ...options,
    headers,
  });

  const payload = await res.json().catch(() => null);
  if (!res.ok || (payload && payload.success === false)) {
    const err = new Error(payload?.message || payload?.error || `Request failed (${res.status})`);
    err.statusCode = res.status;
    err.payload = payload;
    throw err;
  }

  // Normalize envelope so callers can read payload.data and payload.message directly
  if (payload && typeof payload === 'object' && 'success' in payload && 'data' in payload) {
    return payload;
  }
  return { success: true, message: '', data: payload };
}

export async function fetchSiteSettings() {
  const { siteService } = await import('@/services/site.service');
  return siteService.getSiteSettings();
}

export async function fetchPagesList() {
  const { pageService } = await import('@/services/page.service');
  return pageService.getPagesList();
}

export async function fetchPageBySlug(slug) {
  const { pageService } = await import('@/services/page.service');
  return pageService.getPageBySlug(slug);
}
