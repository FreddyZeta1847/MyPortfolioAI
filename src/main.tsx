/**
 * main.tsx
 *
 * Entry point: loads the global styles (Tailwind first, then the shared look so it wins) and
 * renders the App.
 */
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import './styles/base.css';
import './styles/scenes.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
