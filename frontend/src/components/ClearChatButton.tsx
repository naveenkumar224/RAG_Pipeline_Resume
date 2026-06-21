import React from 'react';
import { useChatStore } from '../lib/stores/chatStore';

export default function ClearChatButton() {
  const { dispatch } = useChatStore();

  const handleClear = () => {
    dispatch({ type: 'clear' });
  };

  return (
    <button type="button" className="clear-chat-button" onClick={handleClear} title="Clear conversation">
      ✕ Clear chat
    </button>
  );
}
