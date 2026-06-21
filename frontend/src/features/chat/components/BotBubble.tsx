import React from 'react';

type Props = {
  children: React.ReactNode;
};

export default function BotBubble({ children }: Props) {
  return (
    <div className="chat-message assistant">
      <div className="chat-bubble assistant-bubble">{children}</div>
    </div>
  );
}
