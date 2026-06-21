import React from 'react';
import AppShell from '../components/layout/AppShell';
import { SearchProvider } from '../lib/stores/searchStore';
import { ChatProvider } from '../lib/stores/chatStore';
import ChatMain from '../features/chat/components/ChatMain';
import ChatSidebar from '../components/ChatSidebar';

export default function ChatPage() {
  return (
    <SearchProvider>
      <ChatProvider>
        <AppShell>
          <ChatSidebar />
          <main className="chat-main-panel">
            <ChatMain />
          </main>
        </AppShell>
      </ChatProvider>
    </SearchProvider>
  );
}
