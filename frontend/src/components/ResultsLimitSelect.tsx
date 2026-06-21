import React from 'react';
import { useSearchStore } from '../lib/stores/searchStore';

const TOP_K_OPTIONS = [3, 5, 10, 20];

export default function ResultsLimitSelect() {
  const { state, dispatch } = useSearchStore();

  return (
    <div className="results-limit-select">
      <label htmlFor="top-k-select" className="select-label">
        Show top
      </label>
      <select
        id="top-k-select"
        value={state.topK}
        onChange={(e) => dispatch({ type: 'setTopK', payload: Number(e.target.value) })}
        className="select-input"
      >
        {TOP_K_OPTIONS.map((k) => (
          <option key={k} value={k}>
            {k}
          </option>
        ))}
      </select>
      <span className="select-suffix">results</span>
    </div>
  );
}
