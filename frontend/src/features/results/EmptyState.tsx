import React from 'react';

export default function EmptyState({ title, subtitle }: { title?: string; subtitle?: string }) {
  return (
    <div className="empty-state p-6 text-center">
      <div className="text-lg font-semibold">{title || 'No candidates found'}</div>
      {subtitle && <div className="text-sm text-muted mt-2">{subtitle}</div>}
    </div>
  );
}
