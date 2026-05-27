// 振り返りダッシュボード（design-system、穏やか・煽らない）。可視化は自作 CSS バー（トークン追従）。
import { Card } from "@/components/ui/card";
import type { ReflectionSummary } from "./api";

function Bar({
  label,
  value,
  max,
}: {
  label: string;
  value: number;
  max: number;
}) {
  const pct = max === 0 ? 0 : Math.round((value / max) * 100);
  return (
    <div className="flex items-center gap-2">
      <span className="w-24 shrink-0 text-sm text-fg-muted">{label}</span>
      <div className="h-3 flex-1 rounded-pill bg-primary-soft">
        <div
          className="h-3 rounded-pill bg-primary"
          style={{ width: `${pct}%` }}
          aria-hidden
        />
      </div>
      <span className="w-8 text-right text-sm text-fg-muted">{value}</span>
    </div>
  );
}

export function ReflectionDashboard({
  summary,
}: {
  summary: ReflectionSummary;
}) {
  if (summary.totals.posted === 0) {
    return (
      <Card>
        <p className="text-base text-fg-muted">
          まだ振り返るものがありません。気になったこと、ひとつ貯めてみますか?
        </p>
      </Card>
    );
  }
  const maxTimeline = Math.max(...summary.timeline.map((t) => t.count), 1);
  const maxTheme = Math.max(...summary.themes.map((t) => t.count), 1);
  return (
    <div className="flex flex-col gap-4">
      <Card>
        <h2 className="mb-2 font-heading text-lg text-fg">今月の問い</h2>
        <p className="text-sm text-fg-muted">
          ぜんぶで {summary.totals.posted} 件。スッキリ{" "}
          {summary.totals.resolved}・もやもや {summary.totals.mulling}・これから{" "}
          {summary.totals.unexplored}。
        </p>
      </Card>
      {summary.themes.length > 0 && (
        <Card>
          <h2 className="mb-2 font-heading text-lg text-fg">
            よく疑問に思うテーマ
          </h2>
          <div className="flex flex-col gap-2">
            {summary.themes.map((t) => (
              <Bar key={t.tag} label={t.tag} value={t.count} max={maxTheme} />
            ))}
          </div>
        </Card>
      )}
      <Card>
        <h2 className="mb-2 font-heading text-lg text-fg">好奇心の地図</h2>
        <div className="flex flex-col gap-2">
          {summary.timeline.map((t) => (
            <Bar
              key={t.bucket}
              label={t.bucket}
              value={t.count}
              max={maxTimeline}
            />
          ))}
        </div>
      </Card>
    </div>
  );
}
