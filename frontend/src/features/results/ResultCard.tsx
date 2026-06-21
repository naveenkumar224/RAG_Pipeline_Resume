import React from 'react';
import RankBadge from './RankBadge';
import ScorePill from './ScorePill';

export default function ResultCard({ result, rank, onSelect, searchType }: { result: any; rank: number; onSelect: (id: string) => void; searchType?: string }) {
  return (
    <button type="button" onClick={() => onSelect(result.id)} className="result-card w-full text-left p-3 rounded-md hover:shadow-md border border-white/5 flex gap-3 items-start">
      <RankBadge rank={rank} />
      <div className="flex-1">
        <div className="flex items-center justify-between">
          <div className="font-semibold">{result.title}</div>
          <ScorePill score={result.score} searchType={searchType} />
        </div>
        {result.experienceYears && <div className="text-xs text-muted">{result.experienceYears} yrs</div>}
        <div className="text-sm text-muted mt-2">{result.snippet}</div>
      </div>
    </button>
  );
}
