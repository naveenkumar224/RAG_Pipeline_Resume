import { createContext, useContext, useReducer, type ReactNode } from 'react';
import { createInitialState } from '../services/ingestionService';
import type { UploadState } from '../types';

export type IngestionState = UploadState & {
  dragging: boolean;
};

type IngestionAction =
  | { type: 'reset' }
  | { type: 'setDragging'; payload: boolean }
  | { type: 'setFile'; payload: { fileName: string; fileSize: number } }
  | { type: 'setStatus'; payload: { status: UploadState['status']; message?: string } }
  | { type: 'setProgress'; payload: number }
  | { type: 'setResult'; payload: Record<string, any> }
  | { type: 'setError'; payload: string };

const initialState: IngestionState = {
  ...createInitialState(),
  dragging: false,
};

const reducer = (state: IngestionState, action: IngestionAction): IngestionState => {
  switch (action.type) {
    case 'reset':
      return initialState;
    case 'setDragging':
      return { ...state, dragging: action.payload };
    case 'setFile':
      return {
        ...state,
        fileName: action.payload.fileName,
        fileSize: action.payload.fileSize,
      };
    case 'setStatus':
      return {
        ...state,
        status: action.payload.status,
        message: action.payload.message,
      };
    case 'setProgress':
      return { ...state, progress: action.payload };
    case 'setResult':
      return { ...state, result: action.payload };
    case 'setError':
      return { ...state, status: 'error', message: action.payload };
    default:
      return state;
  }
};

const IngestionContext = createContext<{
  state: IngestionState;
  dispatch: React.Dispatch<IngestionAction>;
} | null>(null);

export function IngestionProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState);

  return <IngestionContext.Provider value={{ state, dispatch }}>{children}</IngestionContext.Provider>;
}

export function useIngestionStore() {
  const context = useContext(IngestionContext);
  if (!context) {
    throw new Error('useIngestionStore must be used within an IngestionProvider');
  }
  return context;
}
