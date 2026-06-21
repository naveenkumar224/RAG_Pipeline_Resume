import React from 'react';
import type { SearchResult } from '../search/types';
import ResultCard from './ResultCard';
import ResultSummary from './ResultSummary';
import EmptyState from './EmptyState';
import CandidateModal from '../../components/CandidateModal';
import { useCandidateModal } from '../../hooks/use-candidate-modal';

export default function ResultsList({ results, query, searchType, duration }: { results: SearchResult[]; query?: string; searchType?: string; duration?: number }) {
  const candidateModal = useCandidateModal();

  if (!results || results.length === 0) return <EmptyState title="No candidates found" subtitle="Try a different query or broaden your search." />;

  return (
    <div className="results-list">
      <ResultSummary count={results.length} searchType={searchType} duration={duration} query={query} />
      <div className="grid gap-2">
        {results.map((r, i) => (
          <ResultCard key={r.id} result={r} rank={i + 1} onSelect={candidateModal.openCandidateModal} searchType={searchType} />
        ))}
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
