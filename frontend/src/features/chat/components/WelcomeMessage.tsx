import React from 'react';
import BotBubble from './BotBubble';

export default function WelcomeMessage() {
  return (
    <div className="welcome-section">
      <BotBubble>
        <div className="welcome-header">Welcome to RecruitBot</div>
        <p className="welcome-copy">
          Ask about resumes, candidate skills, or search strategy. I can explain Vector, BM25, and Hybrid search modes.
        </p>
        <ul className="welcome-bullets">
          <li>🔍 Vector — semantic match on resume content</li>
          <li>📝 BM25 — keyword relevance for exact terms</li>
          <li>⚡ Hybrid — best of both worlds</li>
        </ul>
      </BotBubble>
    </div>
  );
}
