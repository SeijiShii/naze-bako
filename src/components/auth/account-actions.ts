// クライアント側のアカウント操作オーケストレーション（非破壊サインアウト / 連携解除＝全削除）。
// DOM(localStorage)・Clerk(signOut)・HTTP(DELETE /api/me) はすべて注入（O35）で、DOM 非依存にユニットテストできる。
// spec-review R2: 連携解除の「全削除」は service deleteAllUserData を呼ぶ DELETE /api/me を再利用（UI ハンドラ deleteAllData は流用しない）。
// spec-review R3: ローカルトークン破棄(clearGuestToken)は UI 層の責務。サインアウト(非破壊)と連携解除(破壊)を別関数に分離して取り違えを防ぐ。

export interface ClientAuthDeps {
  /** DELETE /api/me を叩き、サーバ側 deleteAllUserData で全データを削除する（連携解除のみ）。 */
  deleteAllRemote: () => Promise<void>;
  /** Clerk クライアントのサインアウト（リンク破棄）。 */
  signOut: () => Promise<void>;
  /** ローカルの guest token を破棄（clearGuestToken）。 */
  clearLocal: () => void;
  /** 新規ゲストとして開き直す（window.location.reload 等）。 */
  reload: () => void;
}

/**
 * 連携解除＝全削除（破壊的）。順序: 全削除(DELETE /api/me) → Clerk サインアウト → ローカル破棄 → 再読込。
 * 削除が失敗したら以降に進まない（中途半端な状態回避）。2 段階確認は呼び出し元 UI（AccountMenu）が持つ。
 */
export async function unlinkAndDeleteAll(deps: ClientAuthDeps): Promise<void> {
  await deps.deleteAllRemote(); // 全削除（R2、失敗時は throw して中断）
  await deps.signOut(); // Clerk リンク破棄
  deps.clearLocal(); // ローカルトークン破棄（R3）
  deps.reload(); // 新規ゲストで再開
}

/**
 * サインアウト（非破壊）。Clerk セッションを切り、ローカルトークンを破棄して再読込するだけ。
 * deleteAllRemote は**呼ばない**（データは DB に保持され、再サインインで復元 = マルチデバイス基盤）。
 * signOut が失敗したらローカル状態は維持する（S2）。
 */
export async function signOutOnly(deps: ClientAuthDeps): Promise<void> {
  await deps.signOut(); // S2: 失敗で throw → clearLocal/reload に進まない
  deps.clearLocal();
  deps.reload();
}
