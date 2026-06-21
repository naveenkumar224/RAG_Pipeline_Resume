export async function apiFetch(path: string, options?: RequestInit) {
  const base = (import.meta as any)?.env?.VITE_API_BASE_URL || '';
  const url = `${base}${path}`;

  const defaultOpts: RequestInit = {
    credentials: 'same-origin',
    headers: {
      'Content-Type': 'application/json',
      'X-Request-ID': (typeof crypto !== 'undefined' && (crypto as any).randomUUID ? (crypto as any).randomUUID() : '')
    }
  };

  const merged: RequestInit = {
    ...defaultOpts,
    ...options,
    headers: {
      ...(defaultOpts.headers as Record<string, string>),
      ...(options?.headers as Record<string, string> || {})
    }
  };

  const res = await fetch(url, merged);
  const text = await res.text();
  let json: any = undefined;
  try {
    json = text ? JSON.parse(text) : undefined;
  } catch (_e) {
    json = undefined;
  }

  if (!res.ok) {
    const message = json?.message || json?.error || `Request failed with status ${res.status}`;
    const err: any = new Error(String(message));
    err.status = res.status;
    err.data = json;
    throw err;
  }

  return json;
}

export default apiFetch;
