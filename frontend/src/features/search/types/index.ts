export type SearchMode = 'bm25' | 'vector' | 'hybrid';

export interface SearchResult {
  id: string;
  title: string;
  snippet: string;
  score?: number;
  source?: string;
  details?: string;
}

export interface CandidateProfile {
  id: string;
  name?: string;
  title?: string;
  company?: string;
  email?: string;
  phoneNumber?: string;
  location?: string;
  skills?: string | string[];
  experienceSummary?: string;
  totalExperience?: number;
  relevantExperience?: number;
  text?: string;
}

export interface SearchResponse {
  ok: boolean;
  query: string;
  topK: number;
  results: SearchResult[];
}
