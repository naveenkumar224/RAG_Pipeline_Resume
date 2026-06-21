import React from 'react';
import { useSearchStore } from '../../../lib/stores/searchStore';

const modeMap = {
  vector: { title: 'Vector Search', badge: 'VECTOR', colorClass: 'chat-badge-vector' },
  bm25: { title: 'BM25 Keyword', badge: 'BM25', colorClass: 'chat-badge-bm25' },
  hybrid: { title: 'Hybrid Search', badge: 'HYBRID', colorClass: 'chat-badge-hybrid' },
};

type SearchMode = keyof typeof modeMap;

export default function ChatTopbar() {
  const { state } = useSearchStore();
  const mode = state.searchType as SearchMode;
  const modeMeta = modeMap[mode] || modeMap.vector;

  return (
    <div className="chat-topbar">
      <div className="chat-topbar-left">
        <div className="chat-avatar">RB</div>
        <div>
          <div className="chat-topbar-title">RecruitBot</div>
          <div className="chat-topbar-subtitle">{modeMeta.title} · Semantic similarity</div>
        </div>
      </div>
      <div className={`chat-mode-badge ${modeMeta.colorClass}`}>{modeMeta.badge}</div>
    </div>
  );
}
