import React from 'react';
import { useChatStore } from '../../../lib/stores/chatStore';
import { useSearchStore } from '../../../lib/stores/searchStore';
import { useSearch } from '../../../hooks/use-search';
import ChatTopbar from './ChatTopbar';
import WelcomeMessage from './WelcomeMessage';
import SuggestionChips from './SuggestionChips';
import ChatMessages from './ChatMessages';
import ChatInputBar from './ChatInputBar';

export default function ChatMain() {
  const { state: chatState, dispatch } = useChatStore();
  const { state: searchState, dispatch: searchDispatch } = useSearchStore();

  const { submitQuery } = useSearch();

  return (
    <div className="chat-page">
      <ChatTopbar />
      <div className="chat-body">
        {chatState.messages.length === 0 && <WelcomeMessage />}
        {chatState.messages.length === 0 && <SuggestionChips onSelect={submitQuery} />}
        <ChatMessages />
      </div>
      <ChatInputBar onSubmit={submitQuery} isSearching={searchState.isSearching} />
    </div>
  );
}
