// データ可搬性エクスポート（無料、§4.7.5）。CSV インジェクション対策（SEC-002）。
import type { Question } from '@/db/repositories';

/** CSV インジェクション対策: = + - @ で始まるセルを ' でエスケープ + 必要時 quote。 */
export function escapeCsvCell(value: unknown): string {
  let s = value == null ? '' : String(value);
  if (/^[=+\-@]/.test(s)) s = `'${s}`; // 数式インジェクション無効化
  if (/[",\n]/.test(s)) s = `"${s.replace(/"/g, '""')}"`;
  return s;
}

const HEADERS = ['id', 'title', 'body', 'status', 'tags', 'resolution_note', 'created_at'] as const;

export function toCsv(questions: Question[]): string {
  const lines = [HEADERS.join(',')];
  for (const q of questions) {
    lines.push(
      [
        q.id,
        q.title,
        q.body ?? '',
        q.status,
        q.tags.join('|'),
        q.resolutionNote ?? '',
        typeof q.createdAt === 'string' ? q.createdAt : q.createdAt.toISOString(),
      ]
        .map(escapeCsvCell)
        .join(','),
    );
  }
  return lines.join('\n');
}

export function toJson(questions: Question[]): string {
  return JSON.stringify(
    questions.map((q) => ({
      id: q.id,
      title: q.title,
      body: q.body,
      status: q.status,
      tags: q.tags,
      resolutionNote: q.resolutionNote,
      createdAt: typeof q.createdAt === 'string' ? q.createdAt : q.createdAt.toISOString(),
    })),
    null,
    2,
  );
}
