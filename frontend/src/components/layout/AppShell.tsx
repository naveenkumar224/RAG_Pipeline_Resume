import React from 'react';

export default function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ minHeight: '100vh', display: 'flex', gap: 20, padding: 24 }}>
      {children}
    </div>
  );
}
