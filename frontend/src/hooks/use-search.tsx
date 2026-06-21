import { useCallback } from 'react';
import { useSearchStore } from '../lib/stores/searchStore';
import { useChatStore } from '../lib/stores/chatStore';
import * as api from '../lib/api/searchApi';
import ResultsList from '../features/results/ResultsList';

export function useSearch() {
  const { state: searchState, dispatch: searchDispatch } = useSearchStore();
  const { dispatch: chatDispatch } = useChatStore();

  const submitQuery = useCallback(
    async (query: string) => {
      const trimmed = query.trim();
      if (!trimmed) return;

      // Add user message
      chatDispatch({ type: 'addUser', payload: { text: trimmed } });

      // mark searching
      searchDispatch({ type: 'setSearching', payload: true });

      try {
        const payload = {
          query: trimmed,
          searchType: searchState.searchType === 'bm25' ? 'keyword' : searchState.searchType,
          topK: searchState.topK,
          bm25Weight: (searchState.bm25Weight || 50) / 100,
          vectorWeight: (searchState.vectorWeight || 50) / 100,
        } as any;

        console.log('[useSearch] submitting search payload:', payload);
        const data = await api.searchResumes(payload);

        // normalize results to frontend shape
        const raw = Array.isArray(data.results) ? data.results : [];
        const normalized = raw.map((r: any) => ({
          id: r._id ?? r.id ?? r.candidateId ?? String(Math.random()).slice(2),
          title: r.name ?? r.title ?? (typeof r.text === 'string' ? r.text.split('\n')[0].slice(0, 80) : r._id ?? 'Resume'),
          snippet: r.snippet ?? (typeof r.text === 'string' ? r.text.slice(0, 260) : r.role ?? r.company ?? ''),
          score: typeof r.score === 'number' ? r.score : r.similarity ?? r.vectorScore ?? r.bm25Score,
          experienceYears: r.experienceYears ?? r.experience?.years ?? undefined,
          details: r.text ?? r.details ?? undefined,
          source: r.source ?? undefined,
        }));

        // store results in search store
        searchDispatch({ type: 'setResults', payload: { results: normalized, query: data.query || trimmed } });

        const duration = data.duration ?? 0;

        // add a bot message rendering the ResultsList component
        const content = <ResultsList results={normalized} query={data.query ?? trimmed} searchType={searchState.searchType} duration={duration} />;
        chatDispatch({ type: 'addBot', payload: { content } });
      } catch (err: any) {
        chatDispatch({ type: 'addBot', payload: { content: `Search failed: ${err?.message || err}` } });
      } finally {
        searchDispatch({ type: 'setSearching', payload: false });
      }
    },
    [chatDispatch, searchDispatch, searchState.searchType, searchState.topK, searchState.bm25Weight, searchState.vectorWeight],
  );

  return { submitQuery };
}

export default useSearch;
