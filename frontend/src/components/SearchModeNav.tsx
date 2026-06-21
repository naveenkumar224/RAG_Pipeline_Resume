import React from 'react';
import type { SearchMode } from '../lib/stores/searchStore';

interface SearchModeNavProps {
  activeMode: SearchMode;
  onChange: (mode: SearchMode) => void;
}

const MODES: Array<{ value: SearchMode; label: string; description: string }> = [
  { value: 'vector', label: 'Vector Search', description: 'Semantic similarity' },
  { value: 'bm25', label: 'BM25', description: 'Keyword matching' },
  { value: 'hybrid', label: 'Hybrid', description: 'Combined approach' },
];

export default function SearchModeNav({ activeMode, onChange }: SearchModeNavProps) {
  return (
    <div className="search-mode-nav">
      {MODES.map((mode) => (
        <button
          key={mode.value}
          type="button"
          className={`search-mode-button ${activeMode === mode.value ? 'active' : ''}`}
          onClick={() => onChange(mode.value)}
          title={mode.description}
        >
          <div className="search-mode-label">{mode.label}</div>
          <div className="search-mode-description">{mode.description}</div>
          {activeMode === mode.value && <span className="search-mode-checkmark">✓</span>}
        </button>
      ))}
    </div>
  );
}
