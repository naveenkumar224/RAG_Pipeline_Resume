import { useCallback } from 'react';
import { useSearchStore } from '../lib/stores/searchStore';
import { useChatStore } from '../lib/stores/chatStore';
import * as api from '../lib/api/searchApi';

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

        const data = await api.searchResumes(payload);

        // store results in search store
        searchDispatch({ type: 'setResults', payload: { results: data.results || [], query: data.query || trimmed } });

        // create a simple bot message summarising results
        const count = data.resultCount ?? (data.results ? data.results.length : 0);
        const duration = data.duration ?? 0;

        const content = (
          <div>
            <div style={{ fontWeight: 800, marginBottom: 8 }}>Found {count} candidates · {searchState.searchType} · {duration} ms</div>
            <ul>
              {(data.results || []).slice(0, 5).map((r: any) => (
                <li key={r.candidateId || r.id}>{r.name || r.title || r.candidateId}</li>
              ))}
            </ul>
          </div>
        );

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
