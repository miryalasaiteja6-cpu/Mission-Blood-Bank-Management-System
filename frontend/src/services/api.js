const API_BASE_URL = (import.meta.env.VITE_API_URL || '/api').replace(/\/$/, '');
const requestCache = new Map();

export function invalidateApiCache() {
  requestCache.clear();
}

export async function apiFetch(path, options = {}) {
  const method = (options.method || 'GET').toUpperCase();
  const isReadRequest = method === 'GET' && !options.body;

  if (isReadRequest && requestCache.has(path)) {
    return requestCache.get(path);
  }

  const token = localStorage.getItem('bbms-token');
  const headers = new Headers(options.headers || {});

  if (!headers.has('Content-Type') && !(options.body instanceof FormData)) {
    headers.set('Content-Type', 'application/json');
  }

  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      headers
    });
  } catch (error) {
    throw new Error(`Cannot connect to the server at ${API_BASE_URL}. Make sure the backend is running.`);
  }

  const text = await response.text();
  let payload = null;
  if (text) {
    try {
      payload = JSON.parse(text);
    } catch {
      throw new Error(`The server returned an invalid response (${response.status}).`);
    }
  }

  if (!response.ok) {
    const validationMessage = payload?.errors?.map((item) => item.msg).filter(Boolean).join(' ');
    throw new Error(validationMessage || payload?.message || `Request failed (${response.status}).`);
  }

  if (isReadRequest) {
    requestCache.set(path, payload);
  } else {
    requestCache.clear();
  }

  return payload;
}
