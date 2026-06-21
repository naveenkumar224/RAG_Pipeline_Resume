import React from 'react';

export default function ScorePill({ score, searchType }: { score?: number; searchType?: string }) {
  const label = typeof score === 'number' ? score.toFixed(2) : '--';
  const colorClass = searchType === 'bm25' ? 'text-pink-300 bg-pink-900/20' : searchType === 'hybrid' ? 'text-green-300 bg-green-900/20' : 'text-indigo-300 bg-indigo-900/20';
  return <span className={`px-2 py-1 rounded-full text-xs font-semibold ${colorClass}`}>{label}</span>;
}
