import React from 'react';
import ReactDOM from 'react-dom/client';
import { Toaster } from 'react-hot-toast';
import App from './App';
import './index.css';
// Ensure app starts in dark mode to match RecruitBot design tokens
try {
  document.documentElement.classList.add('dark');
} catch (e) {
  /* ignore in non-browser env */
}

ReactDOM.createRoot(document.getElementById('root') as HTMLElement).render(
  <React.StrictMode>
    <div className="app-shell">
      <App />
      <Toaster position="bottom-right" />
    </div>
  </React.StrictMode>,
);
