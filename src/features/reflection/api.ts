// reflection 集計（UC4、read-only）。ownedRepo.findMany(所有者強制 SEC-001)から JS 集計。
// テキスト軽量データ（数十件/月）のため JS 集計で十分。大規模化時は SQL 集計へ revise。
import {
  questionsRepo,
  type DB,
  type Question,
  type QuestionStatus,
} from "@/db/repositories";

export type Period = "month" | "year";

export interface ReflectionSummary {
  period: Period;
  totals: { posted: number; resolved: number; unexplored: number };
  resolveRate: number; // 0..1
  themes: { tag: string; count: number }[]; // よく疑問に思うテーマ（降順）
  timeline: { bucket: string; count: number }[]; // 好奇心の地図（昇順）
}

function bucketOf(d: Date | string, period: Period): string {
  const date = typeof d === "string" ? new Date(d) : d;
  return period === "year"
    ? String(date.getUTCFullYear())
    : date.toISOString().slice(0, 7);
}

export async function getReflection(
  db: DB,
  ctx: { userId: string },
  period: Period = "month",
): Promise<ReflectionSummary> {
  // 所有者強制（自分の問いのみ）。limit なし（全件、MVP 規模）。
  const rows: Question[] = await questionsRepo(db).findMany(ctx.userId, {
    orderByCreatedDesc: true,
  });

  const totals = {
    posted: rows.length,
    resolved: 0,
    unexplored: 0,
  };
  const themeMap = new Map<string, number>();
  const timelineMap = new Map<string, number>();
  for (const q of rows) {
    totals[q.status as QuestionStatus] += 1;
    for (const t of q.tags) themeMap.set(t, (themeMap.get(t) ?? 0) + 1);
    const b = bucketOf(q.createdAt, period);
    timelineMap.set(b, (timelineMap.get(b) ?? 0) + 1);
  }

  const themes = [...themeMap.entries()]
    .map(([tag, count]) => ({ tag, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 10);
  const timeline = [...timelineMap.entries()]
    .map(([bucket, count]) => ({ bucket, count }))
    .sort((a, b) => a.bucket.localeCompare(b.bucket));

  return {
    period,
    totals,
    resolveRate: totals.posted === 0 ? 0 : totals.resolved / totals.posted,
    themes,
    timeline,
  };
}
