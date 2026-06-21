import React from 'react';
import { SearchProvider } from '../../../lib/stores/searchStore';
import { ChatProvider } from '../../../lib/stores/chatStore';
import ChatMain from '../components/ChatMain';

export default function ChatPage() {
  return (
    <div className="page-card chat-page">
      <SearchProvider>
        <ChatProvider>
          <ChatMain />
        </ChatProvider>
      </SearchProvider>
    </div>
  );
}
