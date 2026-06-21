import React from 'react';
import { useSearchStore } from '../lib/stores/searchStore';
import BrandAvatar from './BrandAvatar';
import SearchModeNav from './SearchModeNav';
import HybridWeightPanel from './HybridWeightPanel';
import ResultsLimitSelect from './ResultsLimitSelect';
import ClearChatButton from './ClearChatButton';

export default function ChatSidebar() {
  const { state, dispatch } = useSearchStore();

  return (
    <aside className="chat-sidebar">
      <BrandAvatar />

      <div className="sidebar-divider" />

      <div className="sidebar-section-label">Search mode</div>
      <SearchModeNav
        activeMode={state.searchType}
        onChange={(mode) => dispatch({ type: 'setSearchType', payload: mode })}
      />

      {state.searchType === 'hybrid' && (
        <div className="hybrid-section-wrapper">
          <HybridWeightPanel />
        </div>
      )}

      <div className="sidebar-divider mt-auto" />

      <div className="sidebar-section-label">Results limit</div>
      <ResultsLimitSelect />

      <div className="sidebar-section-label mt-4">Actions</div>
      <ClearChatButton />

      <footer className="sidebar-footer">RecruitBot v2.0</footer>
    </aside>
  );
}
