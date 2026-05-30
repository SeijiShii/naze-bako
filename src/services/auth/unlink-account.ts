// 連携解除＝全データ削除（破壊的、消去権の行使、O12×O22）。サインアウト(非破壊)とは別経路。
// 既存 service deleteAllUserData（= DELETE /api/me が呼ぶもの）を再利用する（spec-review R2）。
// SEC-001: ctx.userId スコープのみ。ローカルトークン破棄(localStorage)は Node 実行で DOM 不可のため
// 呼び出し元 UI の責務（spec-review R3/P11 副作用層分離）。Clerk ユーザー本体破棄(論点-AUTH-004)は
// 実キー必須のため /flow:release で releaseClerkUser として注入する。
import type { DB } from '@/db/client';
import { deleteAllUserData } from './delete-account';
import { UnauthorizedError } from './require-user';

export interface UnlinkAccountDeps {
  /** 論点-AUTH-004（案B 完全消去）: 連携解除時に Clerk ユーザー本体も破棄する。実キー必須 → release で注入。 */
  releaseClerkUser?: (userId: string) => Promise<void>;
}

/**
 * 連携解除＝全削除フローのオーケストレーション。
 * 1) DB の全子データ + users 行を削除（deleteAllUserData 再利用、SEC-001）
 * 2) Clerk ユーザー本体破棄（注入時のみ、release）
 * 失敗は伝播し中途半端な状態（DB 残りで Clerk だけ消える等）を避ける（U3）。
 */
export async function unlinkAccount(
  db: DB,
  userId: string,
  deps: UnlinkAccountDeps = {},
): Promise<void> {
  if (!userId) throw new UnauthorizedError(); // U2: 未認証は削除を実行しない
  await deleteAllUserData(db, userId); // U1/U3/U4: 全削除（DB エラーは伝播 / 0 行で冪等）
  await deps.releaseClerkUser?.(userId); // 論点-AUTH-004: release で Clerk 本体破棄
}
