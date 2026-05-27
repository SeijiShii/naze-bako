// アプリシェル wiring（Phase 3.5 bootstrap + app 統合）。nav で全画面に到達可能（視覚レビュー P4.4b 用）。
// データ層は統合の次サブステップで /api（Vercel Functions）へ結線。現状はローカル/スタブで navigable shell。
import { useMemo, useState } from "react";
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
  const { items, error, create } = useQuestions(); // /api/questions に結線（dev-api / 本番 Functions）
  const [investigating, setInvestigating] = useState<string | null>(null);

  // TODO(統合): investigate/billing/export のハンドラも /api へ結線（次スライス）。
  const summary = useMemo(() => reflectionFrom(items), [items]);
  const investigatingQ = items.find((q) => q.id === investigating);

  return (
    <AppShell footer={<LegalFooter />}>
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
            onInvestigate={async () => ({
              ok: true,
              investigationId: "demo",
              response: "（ここに AI の概説が表示されます）",
              searchHints: [],
              source: "free",
            })}
            onMemo={() => setInvestigating(null)}
            onPurchase={() => {}}
            onSummarize={() => setInvestigating(null)}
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
        <ExportPanel onBuyPdf={() => {}} onExportData={() => {}} />
      )}

      <div className="mt-8">
        <FeedbackWidget onSubmit={() => {}} />
      </div>
    </AppShell>
  );
}
