import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource/rye/latin-400.css';
import './index.css';
import { App } from './App';
import { UpdatePrompt } from './pwa/UpdatePrompt';

createRoot(document.getElementById('root') as HTMLElement).render(
  <StrictMode>
    <App />
    <UpdatePrompt />
  </StrictMode>,
);
