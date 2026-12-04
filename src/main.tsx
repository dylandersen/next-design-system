import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './tokens';
import './showcase/showcase.css';
import { StudioApp } from './showcase';

const rootEl = document.getElementById('root');
if (rootEl) {
  createRoot(rootEl).render(
    <StrictMode>
      <StudioApp />
    </StrictMode>,
  );
}
