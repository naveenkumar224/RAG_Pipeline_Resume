import { useCallback } from 'react';
import { useSearchStore } from '../lib/stores/searchStore';

export function useHybridWeights() {
  const { state, dispatch } = useSearchStore();

  const handleBm25Change = useCallback(
    (value: number) => {
      dispatch({ type: 'setWeights', payload: { bm25: value, vector: 100 - value } });
    },
    [dispatch]
  );

  const handleVectorChange = useCallback(
    (value: number) => {
      dispatch({ type: 'setWeights', payload: { bm25: 100 - value, vector: value } });
    },
    [dispatch]
  );

  const applyPreset = useCallback(
    (bm25: number, vector: number) => {
      dispatch({ type: 'setWeights', payload: { bm25, vector } });
    },
    [dispatch]
  );

  return {
    bm25Weight: state.bm25Weight,
    vectorWeight: state.vectorWeight,
    handleBm25Change,
    handleVectorChange,
    applyPreset,
  };
}
