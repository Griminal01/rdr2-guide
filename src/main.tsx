import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource/ultra/latin-400.css';
import './index.css';
import { App } from './App';
import { OfflineReady } from './pwa/OfflineReady';

createRoot(document.getElementById('root') as HTMLElement).render(
  <StrictMode>
    <App />
    <OfflineReady />
  </StrictMode>,
);
