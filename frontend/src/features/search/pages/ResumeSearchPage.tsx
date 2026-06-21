import { useEffect, useState, type FormEvent } from 'react';
import searchResumes from '../services/searchApi';
import { useCandidateModal } from '../../../hooks/use-candidate-modal';
import CandidateModal from '../../../components/CandidateModal';
import type { SearchMode, SearchResult } from '../types';

const SEARCH_MODES: Array<{ value: SearchMode; label: string }> = [
  { value: 'bm25', label: 'BM25' },
  { value: 'vector', label: 'Vector' },
  { value: 'hybrid', label: 'Hybrid' },
];

export default function ResumeSearchPage() {
  const [query, setQuery] = useState('');
  const [mode, setMode] = useState<SearchMode>('hybrid');
  const [topK, setTopK] = useState(8);
  const [results, setResults] = useState<SearchResult[]>([]);
  const [recentQueries, setRecentQueries] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedQuery, setSubmittedQuery] = useState('');
  const candidateModal = useCandidateModal();

  const loadRecentQueries = () => {
    try {
      const saved = window.localStorage.getItem('resume-search-history');
      if (saved) {
        const parsed = JSON.parse(saved) as string[];
        setRecentQueries(Array.isArray(parsed) ? parsed : []);
      }
    } catch (error) {
      setRecentQueries([]);
    }
  };

  const saveRecentQuery = (newQuery: string) => {
    setRecentQueries((current) => {
      const next = [newQuery, ...current.filter((item) => item !== newQuery)].slice(0, 6);
      try {
        window.localStorage.setItem('resume-search-history', JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

  const handleSearch = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const trimmedQuery = query.trim();
    if (!trimmedQuery) {
      setError('Please enter a search query.');
      return;
    }

    setError(null);
    setResults([]);
    setLoading(true);
    setSubmittedQuery(trimmedQuery);

    try {
      const response = await searchResumes(trimmedQuery, mode, topK);
      setResults(response.results || []);
      saveRecentQuery(trimmedQuery);
    } catch (err: any) {
      setError(err?.message || 'Search request failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleRecentQuery = async (recentQuery: string) => {
    setQuery(recentQuery);
    setError(null);
    setResults([]);
    setLoading(true);
    setSubmittedQuery(recentQuery);

    try {
      const response = await searchResumes(recentQuery, mode, topK);
      setResults(response.results || []);
      saveRecentQuery(recentQuery);
    } catch (err: any) {
      setError(err?.message || 'Search request failed.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRecentQueries();
  }, []);

  return (
    <div className="page-card">
      <div className="page-header-row">
        <div>
          <h1 className="page-headline">Resume search</h1>
          <p className="page-copy">Search ingested resumes using BM25, vector, or hybrid retrieval.</p>
        </div>
      </div>

      <div className="panel search-panel">
        <form className="search-form" onSubmit={handleSearch}>
          <label className="field-label" htmlFor="query">
            Search query
          </label>
          <input
            id="query"
            type="text"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            className="input"
            placeholder="Ask something about candidates, skills, or experience"
            disabled={loading}
          />

          <div className="search-controls">
            <div className="control-group">
              <label className="field-label" htmlFor="mode">
                Search mode
              </label>
              <select
                id="mode"
                value={mode}
                onChange={(event) => setMode(event.target.value as SearchMode)}
                className="input"
                disabled={loading}
              >
                {SEARCH_MODES.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="control-group">
              <label className="field-label" htmlFor="topK">
                Results
              </label>
              <input
                id="topK"
                type="number"
                min={1}
                max={20}
                value={topK}
                onChange={(event) => setTopK(Math.max(1, Math.min(20, Number(event.target.value))))}
                className="input"
                disabled={loading}
              />
            </div>
          </div>

          <div className="button-row">
            <button type="submit" className="button primary" disabled={loading}>
              {loading ? 'Searching…' : 'Search resumes'}
            </button>
          </div>

          {recentQueries.length > 0 && (
            <div className="recent-searches-panel">
              <div className="recent-searches-header">Recent searches</div>
              <div className="recent-searches-list">
                {recentQueries.map((recentQuery) => (
                  <button
                    key={recentQuery}
                    type="button"
                    className="recent-search-item"
                    onClick={() => handleRecentQuery(recentQuery)}
                  >
                    {recentQuery}
                  </button>
                ))}
              </div>
            </div>
          )}
        </form>
      </div>

      {error && <div className="feedback error">{error}</div>}

      {submittedQuery && !loading && !error && (
        <div className="search-summary">
          <p className="page-copy">
            Showing {results.length} result{results.length === 1 ? '' : 's'} for “{submittedQuery}” using {mode.toUpperCase()} search.
          </p>
        </div>
      )}

      <div className="search-results">
        {results.length > 0 ? (
          results.map((item) => (
            <div key={item.id} className="search-card">
              <div className="search-card-header">
                <h3>{item.title || `Resume ${item.id}`}</h3>
                {typeof item.score === 'number' && <span className="search-score">{item.score.toFixed(2)}</span>}
              </div>
              <p>{item.snippet || 'No preview available.'}</p>
              {item.source && <div className="search-meta">Source: {item.source}</div>}
              <div className="search-card-actions">
                <button type="button" className="button secondary" onClick={() => candidateModal.openCandidateModal(item.id)}>
                  View candidate profile
                </button>
              </div>
            </div>
          ))
        ) : (
          submittedQuery && !loading && <div className="panel feedback">No results found for this query.</div>
        )}
      </div>

      <CandidateModal
        isOpen={candidateModal.isOpen}
        candidate={candidateModal.candidate}
        loading={candidateModal.loading}
        error={candidateModal.error}
        onClose={candidateModal.closeModal}
      />
    </div>
  );
}
