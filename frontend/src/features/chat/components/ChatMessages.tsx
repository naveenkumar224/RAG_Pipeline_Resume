import React, { useEffect, useRef } from 'react';
import { useChatStore } from '../../../lib/stores/chatStore';
import { useSearchStore } from '../../../lib/stores/searchStore';
import UserBubble from './UserBubble';
import BotBubble from './BotBubble';
import LoadingDots from './LoadingDots';

export default function ChatMessages() {
  const { state } = useChatStore();
  const { state: searchState } = useSearchStore();
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [state.messages.length, searchState.isSearching]);

  return (
    <div className="chat-messages" role="log" aria-live="polite">
      {state.messages.length === 0 && <div className="chat-empty-placeholder">No messages yet. Start with a suggestion or ask a question.</div>}
      {state.messages.map((message) => {
        if (message.type === 'user') {
          return <UserBubble key={message.id} text={message.text} timestamp={message.timestamp} />;
        }
        return (
          <BotBubble key={message.id}>
            {typeof message.content === 'string' ? <p>{message.content}</p> : message.content}
          </BotBubble>
        );
      })}
      {searchState.isSearching && (
        <BotBubble>
          <LoadingDots />
        </BotBubble>
      )}
      <div ref={scrollRef} />
    </div>
  );
}
