import React, { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';

type Props = {
  onSubmit: (query: string) => void;
  isSearching: boolean;
};

export default function ChatInputBar({ onSubmit, isSearching }: Props) {
  const [draft, setDraft] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    const textarea = textareaRef.current;
    if (!textarea) return;
    textarea.style.height = 'auto';
    textarea.style.height = `${textarea.scrollHeight}px`;
  }, [draft]);

  const handleSubmit = (event?: FormEvent<HTMLFormElement>) => {
    event?.preventDefault();
    const trimmed = draft.trim();
    if (!trimmed || isSearching) return;
    console.log('[ChatInputBar] submitting:', trimmed);
    onSubmit(trimmed);
    setDraft('');
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      handleSubmit();
    }
  };

  return (
    <form className="chat-input-row" onSubmit={handleSubmit}>
      <textarea
        ref={textareaRef}
        className="chat-input"
        placeholder="Ask RecruitBot..."
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
        onKeyDown={handleKeyDown}
        rows={1}
        disabled={isSearching}
      />
      <button type="submit" className="chat-send-button" disabled={isSearching || draft.trim().length === 0}>
        {isSearching ? 'Thinking…' : 'Send'}
      </button>
      <div className="chat-input-hint">Press Enter to send · Shift+Enter for newline</div>
    </form>
  );
}
