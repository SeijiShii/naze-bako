// keyed 本番の AccountProps を実 Clerk から構築する（revise_002 Phase 4、O22 段階的認証の実配線）。
// dev/E2E の devMockAccount（main.tsx）と同じ AccountProps を満たし、共有 orchestration
// （account-actions: signOutOnly / unlinkAndDeleteAll）に Clerk signOut を注入する。
// 連携(onLink)は「匿名データを保持したまま Clerk アカウントへ昇格」させるため、ゲストトークンで
// ctx=匿名を固定したまま link API を叩く（SEC-001 / spec-review R6: ボディ user_id は不信頼）。
import { useEffect } from "react";
import { useAuth, useClerk } from "@clerk/clerk-react";
import {
  apiFetch,
  clearGuestToken,
  getOrCreateGuestToken,
} from "../../lib/api-client";
import type { AccountProps } from "../../App";
import { signOutOnly, unlinkAndDeleteAll } from "./account-actions";

// 連携待ちフラグ。Clerk サインイン（モーダル完了 or リダイレクト）をまたいで
// 「サインイン後に link API を叩くべき」状態を保持する。
const PENDING_LINK_KEY = "nb_pending_link";

function setPendingLink(): void {
  try {
    localStorage.setItem(PENDING_LINK_KEY, "1");
  } catch {
    /* localStorage 不可環境は無視 */
  }
}

function consumePendingLink(): boolean {
  try {
    const v = localStorage.getItem(PENDING_LINK_KEY);
    localStorage.removeItem(PENDING_LINK_KEY);
    return v === "1";
  } catch {
    return false;
  }
}

/**
 * 匿名データを Clerk アカウントへ昇格させる link API 呼び出し。
 * - Authorization は **ゲストトークン**（ctx=匿名 userId のまま link を解決させる。SEC-001）
 * - body.account_token に **Clerk JWT**（サーバの linkVerify が検証して clerkUserId を得る）
 * apiFetch は使わない（サインイン後の apiFetch は Clerk トークンを付け、ctx が新 Clerk ユーザーに
 * なって昇格元の匿名 userId を解決できなくなるため）。
 */
async function callLinkApi(
  getToken: () => Promise<string | null>,
): Promise<boolean> {
  const guestToken = await getOrCreateGuestToken();
  const accountToken = await getToken();
  if (!guestToken || !accountToken) return false;
  const r = await fetch("/api/auth/link", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      authorization: `Bearer ${guestToken}`,
    },
    body: JSON.stringify({ account_token: accountToken }),
  });
  return r.ok;
}

/**
 * keyed 本番の AccountProps を Clerk から構築する。
 * - onLink: 連携待ちフラグを立てて Clerk サインインモーダルを開く。
 * - 完了で isSignedIn=true になると下の effect が「連携待ち」を検出して link API を実行し、
 *   匿名データを昇格 → 再読込（以降 apiFetch は Clerk トークンで昇格済ユーザーを参照）。
 * - onSignOut（非破壊）/ onUnlink（連携解除＝全削除）は共有 orchestration に Clerk signOut を注入。
 */
export function useClerkAccount(): AccountProps {
  const { isSignedIn, getToken, signOut } = useAuth();
  const clerk = useClerk();

  // サインイン完了後の連携: 「サインイン済 + 連携待ち」を検出して link API を実行する。
  // モーダルを閉じた再レンダー・afterSignIn リダイレクトの双方をこの 1 経路で扱う。
  useEffect(() => {
    if (!isSignedIn) return;
    if (!consumePendingLink()) return;
    void (async () => {
      const linked = await callLinkApi(getToken);
      if (linked) {
        window.location.reload();
      } else {
        // 連携失敗（多くは Clerk JWT に verified クレームが無い = dashboard 未設定）。
        // 実機検証で診断するためのエラー出力（debug トレースではなく恒久のエラー報告）。
        console.error(
          "[account-link] link API が失敗しました。Clerk session token に { verified: true } クレームが付与されているか確認してください。",
        );
      }
    })();
  }, [isSignedIn, getToken]);

  const deps = {
    deleteAllRemote: async () => {
      await apiFetch("/api/me", { method: "DELETE" });
    },
    signOut: () => signOut(),
    clearLocal: clearGuestToken,
    reload: () => window.location.reload(),
  };

  return {
    isSignedIn: !!isSignedIn,
    onLink: () => {
      setPendingLink();
      void clerk.openSignIn();
    },
    onSignOut: () => void signOutOnly(deps),
    onUnlink: () => void unlinkAndDeleteAll(deps),
  };
}
