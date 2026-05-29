// 調査パネル: status で分岐。未調査=調査開始(AI に聞く / AIを使わずにまとめる) /
// 解決済み=まとめノート表示 + 編集メニュー(もう1回AIに聞く / まとめを書き換える)。
// AiProgress(O45)→ AnswerView / Paywall(O43)/ フォールバック。データ層は注入。
import { useState } from "react";
import { AiProgress } from "@/components/ai-progress";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/input";
import { messages } from "@/lib/messages";
import { AnswerView } from "./AnswerView";
import { Paywall } from "./Paywall";
import type { InvestigateApiResult } from "./api";

type View =
  | "idle"
  | "resolved"
  | "loading"
  | "answer"
  | "paywall"
  | "fallback"
  | "memo";

export function InvestigatePanel({
  questionTitle,
  status,
  resolutionNote,
  onInvestigate,
  onMemo,
  onPurchase,
  onSummarize,
  onBack,
}: {
  questionTitle: string;
  status?: "unexplored" | "resolved"; // 未指定=未調査扱い（後方互換）
  resolutionNote?: string | null; // 解決済みのまとめノート
  onInvestigate: () => Promise<InvestigateApiResult>;
  onMemo: (summary: string) => void | Promise<void>; // AI 不使用で自分の言葉を保存（枠消費なし）
  onPurchase: () => void;
  onSummarize: (summary: string) => void; // まとめを保存/書き換え（resolutionNote 更新 + resolved）
  onBack?: () => void; // 一覧に戻る（状態変更なし）
}) {
  const isResolved = status === "resolved";
  const [view, setView] = useState<View>(isResolved ? "resolved" : "idle");
  const [result, setResult] = useState<Extract<
    InvestigateApiResult,
    { ok: true }
  > | null>(null);
  const [fallbackMsg, setFallbackMsg] = useState("");
  const [memo, setMemo] = useState("");
  // memo 保存先: new=AIを使わずに新規（onMemo）/ edit=既存まとめの書き換え（onSummarize）
  const [memoMode, setMemoMode] = useState<"new" | "edit">("new");

  const homeView: View = isResolved ? "resolved" : "idle";

  const ask = async () => {
    setView("loading");
    const r = await onInvestigate();
    if (r.ok) {
      setResult(r);
      setView("answer");
    } else if (r.reason === "paywall") {
      setView("paywall");
    } else {
      setFallbackMsg(r.message);
      setView("fallback");
    }
  };

  const startNewMemo = () => {
    setMemo("");
    setMemoMode("new");
    setView("memo");
  };
  const startEditMemo = () => {
    setMemo(resolutionNote ?? "");
    setMemoMode("edit");
    setView("memo");
  };
  const saveMemo = () => {
    if (memoMode === "edit") onSummarize(memo);
    else void onMemo(memo);
  };

  return (
    <section aria-label="調査" className="flex flex-col gap-3">
      <h2 className="font-heading text-lg text-fg">{questionTitle}</h2>

      {view === "idle" && (
        <div className="flex flex-wrap gap-2">
          <Button onClick={ask}>AI に聞く</Button>
          <Button variant="quiet" onClick={startNewMemo}>
            AIを使わずにまとめる
          </Button>
          {onBack && (
            <Button variant="quiet" onClick={onBack}>
              一覧に戻る
            </Button>
          )}
        </div>
      )}

      {view === "resolved" && (
        <div className="flex flex-col gap-3">
          <div>
            <p className="mb-1 text-sm text-fg-muted">まとめノート</p>
            <div className="whitespace-pre-wrap rounded-lg bg-primary-soft px-3 py-2 text-base text-fg">
              {resolutionNote?.trim()
                ? resolutionNote
                : "（まとめはまだありません）"}
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button onClick={ask}>もう1回AIに聞く</Button>
            <Button variant="quiet" onClick={startEditMemo}>
              まとめを書き換える
            </Button>
            {onBack && (
              <Button variant="quiet" onClick={onBack}>
                一覧に戻る
              </Button>
            )}
          </div>
        </div>
      )}

      {view === "loading" && <AiProgress phase="reading" />}
      {view === "answer" && result && (
        <AnswerView
          response={result.response}
          searchHints={result.searchHints}
          summaryDraft={result.summaryDraft}
          onSummarize={onSummarize}
        />
      )}

      {view === "memo" && (
        <div className="flex flex-col gap-2">
          <label className="block text-sm text-fg-muted" htmlFor="self-memo">
            {memoMode === "edit"
              ? "まとめを書き換える"
              : "自分の言葉でまとめると?（AI は使いません）"}
          </label>
          <Textarea
            id="self-memo"
            aria-label="self_memo"
            value={memo}
            onChange={(e) => setMemo(e.target.value)}
          />
          <div className="flex flex-wrap gap-2">
            <Button onClick={saveMemo}>まとめを残す</Button>
            <Button variant="quiet" onClick={() => setView(homeView)}>
              戻る
            </Button>
          </div>
        </div>
      )}

      {view === "paywall" && <Paywall onPurchase={onPurchase} />}
      {view === "fallback" && (
        <div className="flex flex-col gap-2">
          <p className="text-base text-fg-muted">
            {fallbackMsg || messages.ai.failFallback}
          </p>
          <Button variant="quiet" onClick={startNewMemo}>
            AIを使わずにまとめる
          </Button>
        </div>
      )}
    </section>
  );
}
