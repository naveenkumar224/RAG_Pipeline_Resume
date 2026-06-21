const API_BASE = (import.meta as any).env?.VITE_API_BASE_URL || 'http://localhost:3000';

export async function fetchCandidateProfile(id: string) {
  const url = `${API_BASE.replace(/\/$/, '')}/v1/candidate/${encodeURIComponent(id)}`;
  const res = await fetch(url, {
    method: 'GET',
    headers: { 'Content-Type': 'application/json' }
  });

  const payload = await res.json().catch(() => null);

  if (!res.ok || !payload?.ok) {
    const message = payload?.message || `Candidate API error: ${res.status}`;
    throw new Error(message);
  }

  return payload.candidate;
}
