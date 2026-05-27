// 好奇心ノート PDF の内容構築（UC5）。実レンダラ(HTML→PDF)は release（論点-EXP-001）。
// ここは構造化コンテンツを生成（テスト可能）。表紙=貯金箱モチーフ、各問い + 解決メモ。
import type { Question } from '@/db/repositories';

export interface PdfContent {
  title: string;
  generatedAt: string;
  entries: { title: string; status: string; resolutionNote: string | null; tags: string[] }[];
  count: number;
}

export function buildPdfContent(questions: Question[], now = new Date()): PdfContent {
  return {
    title: '好奇心ノート',
    generatedAt: now.toISOString().slice(0, 10),
    count: questions.length,
    entries: questions.map((q) => ({
      title: q.title,
      status: q.status,
      resolutionNote: q.resolutionNote ?? null,
      tags: q.tags,
    })),
  };
}
