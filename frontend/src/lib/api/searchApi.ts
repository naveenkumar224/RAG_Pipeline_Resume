const API_BASE = (import.meta as any).env?.VITE_API_BASE_URL || 'http://localhost:3000';

export async function searchResumes(params: {
  query: string;
  searchType: 'vector' | 'keyword' | 'hybrid';
  topK: number;
  bm25Weight?: number;
  vectorWeight?: number;
}) {
  const url = `${API_BASE.replace(/\/$/, '')}/v1/search`;

  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Search API error: ${res.status} ${text}`);
  }

  return res.json();
}

export default { searchResumes };
