import '@fontsource-variable/newsreader';
import '@fontsource-variable/newsreader/wght-italic.css';
import '@fontsource-variable/plus-jakarta-sans';
import '@fontsource-variable/jetbrains-mono';
import '@/app/globals.css';

import React from 'react';
import { createRoot } from 'react-dom/client';
import { AppShell } from './AppShell';

function boot() {
  const rootEl = document.getElementById('app-root');
  if (!rootEl) return;
  const root = createRoot(rootEl);
  root.render(<AppShell />);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot, { once: true });
} else {
  boot();
}
