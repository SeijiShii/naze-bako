import { StrictMode, useEffect, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import { ClerkProvider, useAuth } from "@clerk/clerk-react";
import { App } from "./App";
import { AppShell } from "./components/app-shell";
import { LegalFooter } from "./components/legal/legal-footer";
import { LEGAL_DOCS } from "./features/legal/content";
import { LegalPage } from "./features/legal/LegalPage";
import { getOrCreateGuestToken, setAuthTokenGetter } from "./lib/api-client";
import { FONT_HREF } from "./styles/fonts";
import "./index.css";

// Web フォント（design-system §3、swap、no-key）。
const link = document.createElement("link");
link.rel = "stylesheet";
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

// keyed 本番のみ: Clerk セッショントークンを api-client に配線（/api 呼び出しに Bearer 付与）。
function ClerkBridge({ children }: { children: ReactNode }) {
  const { getToken } = useAuth();
  useEffect(() => {
    // Clerk セッションがあればその JWT、無ければゲスト(匿名)トークンに fallback（O22）。
    setAuthTokenGetter(
      async () => (await getToken()) ?? (await getOrCreateGuestToken()),
    );
    return () => setAuthTokenGetter(null);
  }, [getToken]);
  return <>{children}</>;
}

// VITE_CLERK_PUBLISHABLE_KEY があれば Clerk を有効化、無ければ keyless（dev/E2E は dev-api の stub auth）。
// 注: 本番のゲスト/匿名セッション(Clerk Anonymous, O22)の起動 UX は release で実 Clerk アプリ設定時に確定。
const CLERK_KEY = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY as
  | string
  | undefined;

const root = document.getElementById("root");
if (root) {
  createRoot(root).render(
    <StrictMode>
      {CLERK_KEY ? (
        <ClerkProvider publishableKey={CLERK_KEY}>
          <ClerkBridge>
            <Root />
          </ClerkBridge>
        </ClerkProvider>
      ) : (
        <Root />
      )}
    </StrictMode>,
  );
}
