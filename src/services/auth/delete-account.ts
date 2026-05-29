// セルフサービス全データ削除（消去権、CF-20260529-021 / O12×O22）。
// ゲストは運営側で特定できないため、本人がアプリ内で自分の全データを消せる経路を提供する。
// SEC-001: userId スコープのみ。FK 順（子→親、users 最後）で削除（neon-http は tx 非対応のため逐次）。
import { eq } from 'drizzle-orm';
import type { DB } from '@/db/client';
import {
  aiUsage,
  credits,
  feedback,
  investigations,
  pdfPurchases,
  questions,
  users,
} from '@/db/schema';

type Deleter = {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  delete: (t: unknown) => { where: (c: unknown) => Promise<any> };
};

/** ctx.userId の全データを削除する（自分のデータのみ、SEC-001）。再実行は 0 行で冪等的。 */
export async function deleteAllUserData(db: DB, userId: string): Promise<void> {
  const d = db as unknown as Deleter;
  // 子テーブル（FK 参照元）から先に削除し、最後に users 行を消す。
  await d.delete(investigations).where(eq(investigations.userId, userId)); // → questions/users 参照
  await d.delete(questions).where(eq(questions.userId, userId));
  await d.delete(aiUsage).where(eq(aiUsage.userId, userId));
  await d.delete(credits).where(eq(credits.userId, userId));
  await d.delete(pdfPurchases).where(eq(pdfPurchases.userId, userId));
  await d.delete(feedback).where(eq(feedback.userId, userId));
  await d.delete(users).where(eq(users.id, userId));
}
