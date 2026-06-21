import type { SearchMode, SearchResponse } from '../types';

const BASE_URL = (import.meta as any)?.env?.VITE_API_BASE_URL || '';

async function searchResumes(query: string, mode: SearchMode, topK: number): Promise<SearchResponse> {
  const endpoint = mode === 'hybrid' ? '/v1/search/hybrid' : `/v1/search/${mode}`;
  const response = await fetch(`${BASE_URL}${endpoint}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ query, topK }),
  });

  const payload = await response.json();
  if (!response.ok) {
    throw new Error(payload?.message || `Search failed with status ${response.status}`);
  }

  // Normalize backend result shape to frontend-friendly SearchResult
  const rawResults: any[] = Array.isArray(payload?.results) ? payload.results : [];
  const results = rawResults.map((r) => ({
    id: r._id ?? r.id ?? '',
    title:
      r.title ??
      r.name ??
      (typeof r.text === 'string' && r.text.trim()
        ? String(r.text).split(/\r?\n/)[0].slice(0, 80)
        : r._id
        ? `Resume ${String(r._id).slice(-6)}`
        : 'Resume'),
    snippet:
      r.snippet ??
      (typeof r.text === 'string' && r.text.trim() ? String(r.text).slice(0, 260) :
        (typeof r.role === 'string' && r.role.trim() ? r.role.slice(0, 260) :
          (typeof r.company === 'string' && r.company.trim() ? r.company.slice(0, 260) : ''))),
    score: typeof r.score === 'number'
      ? r.score
      : typeof r.bm25Score === 'number'
      ? r.bm25Score
      : typeof r.vectorScore === 'number'
      ? r.vectorScore
      : typeof r.similarity === 'number'
      ? r.similarity
      : undefined,
    source: r.source ?? r.collection ?? undefined,
    details: r.text ?? r.role ?? r.summary ?? undefined,
  }));

  return {
    ok: true,
    query: payload?.query ?? query,
    topK: payload?.topK ?? topK,
    results,
  } as SearchResponse;
}

export default searchResumes;
