import { StrictMode, useEffect, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import { ClerkProvider, useAuth } from "@clerk/clerk-react";
import { App } from "./App";
import { AppShell } from "./components/app-shell";
import { LegalFooter } from "./components/legal/legal-footer";
import { LEGAL_DOCS } from "./features/legal/content";
import { LegalPage } from "./features/legal/LegalPage";
import {
  apiFetch,
  clearGuestToken,
  enableGuestFallback,
  setAuthTokenGetter,
} from "./lib/api-client";
import {
  signOutOnly,
  unlinkAndDeleteAll,
} from "./components/auth/account-actions";
import { useClerkAccount } from "./components/auth/clerk-account";
import type { AccountProps } from "./App";
import { FONT_HREF } from "./styles/fonts";
import "./index.css";

// Web フォント（design-system §3、swap、no-key）。
const link = document.createElement("link");
link.rel = "stylesheet";
link.href = FONT_HREF;
document.head.appendChild(link);

// 軽量ルーティング: /legal/* は法務ページ、それ以外は本体（SPA fallback で全パス index.html）。
// account は keyed=実 Clerk（KeyedRoot）/ keyless=dev mock（KeylessRoot）から注入される。
function Root({ account }: { account?: AccountProps }) {
  const doc = LEGAL_DOCS.find((d) => d.path === window.location.pathname);
  if (doc) {
    return (
      <AppShell footer={<LegalFooter />}>
        <LegalPage doc={doc} />
      </AppShell>
    );
  }
  return <App account={account} />;
}

// keyed 本番: 実 Clerk から AccountProps を構築して注入（連携/サインアウト/連携解除の実配線）。
function KeyedRoot() {
  const account = useClerkAccount();
  return <Root account={account} />;
}

// keyless dev/E2E: stub auth + mock account シーム。
function KeylessRoot() {
  return <Root account={devMockAccount()} />;
}

// dev/E2E 専用: keyless 時に `?e2e_account=signed|guest` でアカウント連携シーム(O22)を注入し、
// AccountMenu/AccountLink を headless E2E で検証可能にする。本番は KeyedRoot が useClerkAccount で
// 実 Clerk から注入するためこの mock には来ない。account-actions の実 orchestration は両者で共有。
// パラメータ未指定なら undefined を返し従来どおりゲストのみ表示（既存 E2E/視覚レビューに非干渉）。
function devMockAccount(): AccountProps | undefined {
  if (CLERK_KEY) return undefined; // keyed 本番は useClerkAccount（KeyedRoot）から注入
  const v = new URLSearchParams(window.location.search).get("e2e_account");
  if (v !== "signed" && v !== "guest") return undefined;
  const deps = {
    deleteAllRemote: async () => {
      await apiFetch("/api/me", { method: "DELETE" });
    },
    signOut: async () => {}, // dev mock（実 Clerk signOut は release）
    clearLocal: clearGuestToken,
    reload: () => window.location.reload(),
  };
  return {
    isSignedIn: v === "signed",
    onLink: () => {}, // 実 Clerk SignIn/SignUp 起動は release
    onSignOut: () => void signOutOnly(deps),
    onUnlink: () => void unlinkAndDeleteAll(deps),
  };
}

// keyed 本番のみ: Clerk セッショントークンを api-client に配線（/api 呼び出しに Bearer 付与）。
// guest fallback は下の enableGuestFallback() がモジュールロード時に有効化済（effect 順依存を避ける）。
function ClerkBridge({ children }: { children: ReactNode }) {
  const { getToken } = useAuth();
  useEffect(() => {
    setAuthTokenGetter(() => getToken());
    return () => setAuthTokenGetter(null);
  }, [getToken]);
  return <>{children}</>;
}

// VITE_CLERK_PUBLISHABLE_KEY があれば Clerk を有効化、無ければ keyless（dev/E2E は dev-api の stub auth）。
// 本番のゲスト/匿名セッション(O22)は自前 guest token (api-client) で起動する。
const CLERK_KEY = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY as
  | string
  | undefined;

// keyed 本番: guest fallback を *レンダー前に同期で* 有効化（初回 /api 呼び出しがトークン無し=401
// になる effect 順依存を回避）。Clerk セッションが無ければ apiFetch が guest token を発行・付与する。
if (CLERK_KEY) enableGuestFallback();

const root = document.getElementById("root");
if (root) {
  createRoot(root).render(
    <StrictMode>
      {CLERK_KEY ? (
        <ClerkProvider publishableKey={CLERK_KEY}>
          <ClerkBridge>
            <KeyedRoot />
          </ClerkBridge>
        </ClerkProvider>
      ) : (
        <KeylessRoot />
      )}
    </StrictMode>,
  );
}
