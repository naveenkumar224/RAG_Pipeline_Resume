import React from 'react';

export default function ResultSummary({ count, searchType, duration, query }: { count: number; searchType?: string; duration?: number; query?: string }) {
  return (
    <div className="result-summary mb-3">
      <div className="flex items-center justify-between">
        <div className="text-sm font-semibold">Found {count} candidates</div>
        <div className="text-xs text-muted">{searchType || 'search'} · {duration ? `${duration} ms` : '—'}</div>
      </div>
      {query && <div className="text-xs text-muted mt-1">Query: {query}</div>}
    </div>
  );
}
