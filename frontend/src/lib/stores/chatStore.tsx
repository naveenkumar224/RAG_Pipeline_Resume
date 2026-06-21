import React, { createContext, useContext, useReducer, type ReactNode } from 'react';

export type Message = {
  id: string;
  type: 'user' | 'bot';
  text?: string;
  content?: any;
  timestamp: string;
};

type State = {
  messages: Message[];
};

type Action =
  | { type: 'addUser'; payload: { text: string } }
  | { type: 'addBot'; payload: { content: any } }
  | { type: 'clear' };

const initialState: State = { messages: [] };

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'addUser':
      return {
        messages: [
          ...state.messages,
          { id: crypto?.randomUUID?.() ?? String(Date.now()), type: 'user', text: action.payload.text, timestamp: new Date().toISOString() },
        ],
      };
    case 'addBot':
      return { messages: [...state.messages, { id: crypto?.randomUUID?.() ?? String(Date.now()), type: 'bot', content: action.payload.content, timestamp: new Date().toISOString() }] };
    case 'clear':
      return { messages: [] };
    default:
      return state;
  }
}

const ChatContext = createContext<{ state: State; dispatch: React.Dispatch<Action> } | null>(null);

export function ChatProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState);
  return <ChatContext.Provider value={{ state, dispatch }}>{children}</ChatContext.Provider>;
}

export function useChatStore() {
  const ctx = useContext(ChatContext);
  if (!ctx) throw new Error('useChatStore must be used within ChatProvider');
  return ctx;
}

export default useChatStore;
