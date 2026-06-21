import React, { createContext, useContext, useReducer, type ReactNode } from 'react';

export type SearchMode = 'vector' | 'bm25' | 'hybrid';

type State = {
  searchType: SearchMode;
  bm25Weight: number;
  vectorWeight: number;
  topK: number;
  results: Array<any>;
  isSearching: boolean;
  lastQuery: string;
};

type Action =
  | { type: 'setSearchType'; payload: SearchMode }
  | { type: 'setWeights'; payload: { bm25: number; vector: number } }
  | { type: 'setTopK'; payload: number }
  | { type: 'setResults'; payload: { results: any[]; query: string } }
  | { type: 'setSearching'; payload: boolean };

const initialState: State = {
  searchType: 'vector',
  bm25Weight: 50,
  vectorWeight: 50,
  topK: 5,
  results: [],
  isSearching: false,
  lastQuery: '',
};

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'setSearchType':
      return { ...state, searchType: action.payload };
    case 'setWeights':
      return { ...state, bm25Weight: action.payload.bm25, vectorWeight: action.payload.vector };
    case 'setTopK':
      return { ...state, topK: action.payload };
    case 'setResults':
      return { ...state, results: action.payload.results, lastQuery: action.payload.query };
    case 'setSearching':
      return { ...state, isSearching: action.payload };
    default:
      return state;
  }
}

const SearchContext = createContext<{ state: State; dispatch: React.Dispatch<Action> } | null>(null);

export function SearchProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState);
  return <SearchContext.Provider value={{ state, dispatch }}>{children}</SearchContext.Provider>;
}

export function useSearchStore() {
  const ctx = useContext(SearchContext);
  if (!ctx) throw new Error('useSearchStore must be used within SearchProvider');
  return ctx;
}

export default useSearchStore;
