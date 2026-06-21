import React from 'react';

type Props = {
  view: string;
  onChange: (view: string) => void;
  collapsed?: boolean;
  onToggleCollapse?: () => void;
};

const NAV = [
  { id: 'ingestion', label: 'Resume Ingestion', icon: '📤' },
  { id: 'search', label: 'Resume Search', icon: '🔎' },
  { id: 'chat', label: 'RecruitBot Chat', icon: '💬' },
];

export default function Sidebar({ view, onChange, collapsed = false, onToggleCollapse }: Props) {
  return (
    <aside className={`sidebar ${collapsed ? 'collapsed' : ''}`} aria-expanded={!collapsed}>
      <div className="sidebar-header">
        <div className="sidebar-brand">RecruitBot</div>
        <button
          type="button"
          className="collapse-btn"
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          onClick={() => onToggleCollapse && onToggleCollapse()}
        >
          {collapsed ? '»' : '«'}
        </button>
      </div>

      <div className="sidebar-section">
        <div className="sidebar-section-title">Navigation</div>
        <nav className="sidebar-nav" aria-label="Main navigation">
          {NAV.map((item) => (
            <button
              key={item.id}
              type="button"
              title={item.label}
              className={`sidebar-item ${view === item.id ? 'active' : ''}`}
              onClick={() => onChange(item.id)}
            >
              <span className="sidebar-icon" aria-hidden="true">{item.icon}</span>
              <span className="item-label">{item.label}</span>
            </button>
          ))}
        </nav>
      </div>

      
    </aside>
  );
}
