import React from 'react';
import { useHybridWeights } from '../hooks/use-hybrid-weights';

export default function HybridWeightPanel() {
  const { bm25Weight, vectorWeight, handleBm25Change, handleVectorChange, applyPreset } = useHybridWeights();

  return (
    <div className="hybrid-weight-panel">
      <div className="panel-label">Search weights</div>

      <div className="weight-row">
        <label htmlFor="bm25-slider">BM25</label>
        <input
          id="bm25-slider"
          type="range"
          min={0}
          max={100}
          value={bm25Weight}
          onChange={(e) => handleBm25Change(Number(e.target.value))}
          className="weight-slider"
        />
        <span className="weight-value">{bm25Weight}%</span>
      </div>

      <div className="weight-row">
        <label htmlFor="vector-slider">Vector</label>
        <input
          id="vector-slider"
          type="range"
          min={0}
          max={100}
          value={vectorWeight}
          onChange={(e) => handleVectorChange(Number(e.target.value))}
          className="weight-slider"
        />
        <span className="weight-value">{vectorWeight}%</span>
      </div>

      <div className="preset-pills">
        <button
          type="button"
          className={`preset-pill ${bm25Weight === 50 && vectorWeight === 50 ? 'active' : ''}`}
          onClick={() => applyPreset(50, 50)}
        >
          50/50
        </button>
        <button
          type="button"
          className={`preset-pill ${bm25Weight === 70 && vectorWeight === 30 ? 'active' : ''}`}
          onClick={() => applyPreset(70, 30)}
        >
          70/30
        </button>
        <button
          type="button"
          className={`preset-pill ${bm25Weight === 30 && vectorWeight === 70 ? 'active' : ''}`}
          onClick={() => applyPreset(30, 70)}
        >
          30/70
        </button>
      </div>
    </div>
  );
}
