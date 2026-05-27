import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { AppShell } from './components/app-shell';
import { LegalFooter } from './components/legal/legal-footer';
import { LEGAL_DOCS } from './features/legal/content';
import { LegalPage } from './features/legal/LegalPage';
import { FONT_HREF } from './styles/fonts';
import './index.css';

// Web フォント（design-system §3、swap、no-key）。
const link = document.createElement('link');
link.rel = 'stylesheet';
link.href = FONT_HREF;
document.head.appendChild(link);

// 軽量ルーティング: /legal/* は法務ページ、それ以外は本体（SPA fallback で全パス index.html）。
function Root() {
  const doc = LEGAL_DOCS.find((d) => d.path === window.location.pathname);
  if (doc) {
    return (
      <AppShell footer={<LegalFooter />}>
        <LegalPage doc={doc} />
      </AppShell>
    );
  }
  return <App />;
}

const root = document.getElementById('root');
if (root) {
  createRoot(root).render(
    <StrictMode>
      <Root />
    </StrictMode>,
  );
}
