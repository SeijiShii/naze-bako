// export サーバロジック: データ可搬性(CSV/JSON) + PDF 生成(購入後、所有者強制)。
import { pdfPurchasesRepo, questionsRepo, type DB } from '@/db/repositories';
import { toCsv, toJson } from './data-export';
import { buildPdfContent, type PdfContent } from './pdf';

export class NotFoundError extends Error {
  readonly status = 404;
  constructor() {
    super('見つかりませんでした');
    this.name = 'NotFoundError';
  }
}
export class PdfNotPaidError extends Error {
  readonly status = 402;
  constructor() {
    super('購入が必要です');
    this.name = 'PdfNotPaidError';
  }
}

/** 無料データ書き出し（自分の問いのみ、CSV はインジェクション対策済み）。 */
export async function exportData(db: DB, ctx: { userId: string }, format: 'csv' | 'json'): Promise<string> {
  const rows = await questionsRepo(db).findMany(ctx.userId, { orderByCreatedDesc: true });
  return format === 'csv' ? toCsv(rows) : toJson(rows);
}

/**
 * PDF 生成（購入後）。所有者の pdf_purchase が paid なら content 生成 → generated に更新。
 * 実 PDF レンダリング + ストレージ署名 URL は release（論点-EXP-001/002）。生成失敗で購入は消費しない。
 */
export async function generatePdf(
  db: DB,
  ctx: { userId: string },
  purchaseId: string,
): Promise<{ content: PdfContent; exportUrl: string }> {
  const purchase = await pdfPurchasesRepo(db).findOne(ctx.userId, purchaseId);
  if (!purchase) throw new NotFoundError(); // 他人 or 不在
  if (purchase.status !== 'paid' && purchase.status !== 'generated') throw new PdfNotPaidError();

  const rows = await questionsRepo(db).findMany(ctx.userId, { orderByCreatedDesc: true });
  const content = buildPdfContent(rows);
  // 実生成は release。ここでは生成済みマークと署名 URL プレースホルダ（再生成可=購入は消費しない）。
  const exportUrl = `/exports/${purchaseId}.pdf`;
  await pdfPurchasesRepo(db).update(ctx.userId, purchaseId, { status: 'generated', exportUrl });
  return { content, exportUrl };
}
