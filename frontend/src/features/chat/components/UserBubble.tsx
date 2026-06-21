import React from 'react';

type Props = {
  text?: string;
  timestamp: string;
};

export default function UserBubble({ text, timestamp }: Props) {
  return (
    <div className="chat-message user">
      <div className="chat-bubble user-bubble">
        <p>{text}</p>
        <span className="chat-timestamp">{new Date(timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
      </div>
    </div>
  );
}
