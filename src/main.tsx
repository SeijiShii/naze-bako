import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { FONT_HREF } from './styles/fonts';
import './index.css';

// Web フォント（design-system §3、swap、no-key）。
const link = document.createElement('link');
link.rel = 'stylesheet';
link.href = FONT_HREF;
document.head.appendChild(link);

const root = document.getElementById('root');
if (root) {
  createRoot(root).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
}
