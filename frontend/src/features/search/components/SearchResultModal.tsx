import type { SearchResult } from '../types';

export default function SearchResultModal({
  result,
  onClose,
}: {
  result: SearchResult;
  onClose: () => void;
}) {
  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" onClick={onClose}>
      <div className="modal-panel" onClick={(event) => event.stopPropagation()}>
        <div className="modal-header">
          <div>
            <h2>{result.title || `Candidate ${result.id}`}</h2>
            {result.source && <p className="modal-subtitle">Source: {result.source}</p>}
          </div>
          <button type="button" className="button secondary" onClick={onClose}>
            Close
          </button>
        </div>

        <div className="modal-section">
          <div className="modal-label">Snippet</div>
          <p>{result.snippet || 'No snippet available.'}</p>
        </div>

        {result.details && (
          <div className="modal-section">
            <div className="modal-label">Details</div>
            <p>{result.details}</p>
          </div>
        )}

        {typeof result.score === 'number' && (
          <div className="modal-section modal-meta">
            <strong>Relevance score</strong>
            <span>{result.score.toFixed(2)}</span>
          </div>
        )}
      </div>
    </div>
  );
}
