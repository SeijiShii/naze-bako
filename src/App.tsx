// アプリシェル wiring（Phase 3.5 bootstrap + app 統合）。nav で全画面に到達可能（視覚レビュー P4.4b 用）。
// データ層は統合の次サブステップで /api（Vercel Functions）へ結線。現状はローカル/スタブで navigable shell。
import { useEffect, useMemo, useState } from "react";
import { AppShell } from "@/components/app-shell";
import { LegalFooter } from "@/components/legal/legal-footer";
import { FeedbackWidget } from "@/components/feedback/feedback-widget";
import { CaptureSheet } from "@/features/questions/CaptureSheet";
import { QuestionList } from "@/features/questions/QuestionList";
import { useQuestions } from "@/features/questions/use-questions";
import { ReflectionDashboard } from "@/features/reflection/ReflectionDashboard";
import type { ReflectionSummary } from "@/features/reflection/api";
import { ExportPanel } from "@/features/export/ExportPanel";
import { InvestigatePanel } from "@/features/investigate/InvestigatePanel";
import type { QuestionStatus } from "@/db/repositories";

type View = "home" | "reflection" | "export";
const TABS: { id: View; label: string }[] = [
  { id: "home", label: "問い" },
  { id: "reflection", label: "振り返り" },
  { id: "export", label: "書き出し" },
];

function reflectionFrom(
  items: { status: QuestionStatus; tags: string[]; createdAt: string | Date }[],
): ReflectionSummary {
  const totals = {
    posted: items.length,
    resolved: 0,
    mulling: 0,
    unexplored: 0,
  };
  const themes = new Map<string, number>();
  const timeline = new Map<string, number>();
  for (const q of items) {
    totals[q.status] += 1;
    for (const t of q.tags) themes.set(t, (themes.get(t) ?? 0) + 1);
    const iso =
      typeof q.createdAt === "string" ? q.createdAt : q.createdAt.toISOString();
    const b = iso.slice(0, 7);
    timeline.set(b, (timeline.get(b) ?? 0) + 1);
  }
  return {
    period: "month",
    totals,
    resolveRate: totals.posted ? totals.resolved / totals.posted : 0,
    themes: [...themes]
      .map(([tag, count]) => ({ tag, count }))
      .sort((a, b) => b.count - a.count),
    timeline: [...timeline].map(([bucket, count]) => ({ bucket, count })),
  };
}

export function App() {
  const [view, setView] = useState<View>("home");
  const { items, error, create, update } = useQuestions(); // /api/questions に結線（dev-api / 本番 Functions）
  const [investigating, setInvestigating] = useState<string | null>(null);
  const [flash, setFlash] = useState<string | null>(null); // 控えめな確認（UC3 スッキリ）

  // 振り返りはサーバ集計（/api/reflection、SQL 集計）を正とする。未取得時は手元の問いから即時表示。
  const localSummary = useMemo(() => reflectionFrom(items), [items]);
  const [serverSummary, setServerSummary] = useState<ReflectionSummary | null>(
    null,
  );
  useEffect(() => {
    if (view !== "reflection") return;
    let alive = true;
    void fetch("/api/reflection")
      .then((r) => r.json())
      .then((s: ReflectionSummary) => {
        if (alive) setServerSummary(s);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [view]);
  const summary = serverSummary ?? localSummary;
  const investigatingQ = items.find((q) => q.id === investigating);

  // データ書き出し（無料）: サーバ生成の CSV/JSON を取得しダウンロード。
  const exportData = async (format: "csv" | "json") => {
    const r = await fetch(`/api/export/data?format=${format}`);
    const text: string = await r.json();
    const blob = new Blob([text], {
      type: format === "csv" ? "text/csv" : "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `naze-bako.${format}`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // UC3 状態遷移。分かった→resolved（一言を添える）/ もやもや→mulling。chip がサーバ正で更新される。
  const resolveQuestion = async (id: string, note: string) => {
    await update(id, { status: "resolved", resolutionNote: note || undefined });
    setInvestigating(null);
    setFlash("スッキリ！ 記録しました。");
    setTimeout(() => setFlash(null), 2400);
  };
  const mullQuestion = async (id: string) => {
    await update(id, { status: "mulling" });
    setInvestigating(null);
  };
  // 自分でメモ（AI 不使用・枠消費なし、UC2）: 記録して閉じる。
  const memoQuestion = async (id: string, summary: string) => {
    await fetch(`/api/questions/${id}/memo`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ summary }),
    });
    setInvestigating(null);
  };

  // フィードバック送信（匿名可、O40）: route 文脈のみ付与（PII なし）。
  const submitFeedback = (
    input:
      | { type: "reaction"; value: "up" | "down" }
      | { type: "bug"; text: string },
  ) =>
    void fetch("/api/feedback", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ ...input, context: { route: view } }),
    });

  return (
    <AppShell footer={<LegalFooter />}>
      {flash && (
        <p
          role="status"
          aria-live="polite"
          className="mb-3 rounded-lg bg-primary-soft px-3 py-2 text-sm text-primary"
        >
          {flash}
        </p>
      )}
      <nav
        aria-label="メニュー"
        className="mb-4 flex gap-2 border-b border-border pb-2"
      >
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            aria-current={view === t.id ? "page" : undefined}
            onClick={() => {
              setView(t.id);
              setInvestigating(null);
            }}
            className={
              view === t.id
                ? "text-primary font-medium"
                : "text-fg-muted hover:text-primary"
            }
          >
            {t.label}
          </button>
        ))}
      </nav>

      {view === "home" &&
        (investigatingQ ? (
          <InvestigatePanel
            questionTitle={investigatingQ.title}
            onInvestigate={async () => {
              const r = await fetch(
                `/api/questions/${investigatingQ.id}/investigate`,
                {
                  method: "POST",
                  headers: { "content-type": "application/json" },
                },
              );
              return r.json();
            }}
            onMemo={(summary) => void memoQuestion(investigatingQ.id, summary)}
            onPurchase={() => {}}
            onSummarize={(summary) =>
              void resolveQuestion(investigatingQ.id, summary)
            }
            onMull={() => void mullQuestion(investigatingQ.id)}
          />
        ) : (
          <>
            <div className="mb-6">
              <CaptureSheet onSubmit={(input) => void create(input.title)} />
            </div>
            {error && (
              <p role="alert" className="mb-3 text-sm text-danger">
                {error}
              </p>
            )}
            <QuestionList
              questions={items}
              onOpen={(id) => setInvestigating(id)}
            />
          </>
        ))}

      {view === "reflection" && <ReflectionDashboard summary={summary} />}
      {view === "export" && (
        <ExportPanel
          onBuyPdf={() => {}}
          onExportData={(format) => void exportData(format)}
        />
      )}

      <div className="mt-8">
        <FeedbackWidget onSubmit={submitFeedback} />
      </div>
    </AppShell>
  );
}
