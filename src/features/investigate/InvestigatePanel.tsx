// 調査パネル: 「AI に聞く / AIを使わずにまとめる」→ AiProgress(O45)→ AnswerView / Paywall(O43)/ フォールバック。
// データ層は注入（onInvestigate/onMemo は app 統合で /api へ接続。現状は呼び出し側が結線）。
import { useState } from "react";
import { AiProgress } from "@/components/ai-progress";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/input";
import { messages } from "@/lib/messages";
import { AnswerView } from "./AnswerView";
import { Paywall } from "./Paywall";
import type { InvestigateApiResult } from "./api";

type View = "idle" | "loading" | "answer" | "paywall" | "fallback" | "memo";

export function InvestigatePanel({
  questionTitle,
  onInvestigate,
  onMemo,
  onPurchase,
  onSummarize,
  onMull,
}: {
  questionTitle: string;
  onInvestigate: () => Promise<InvestigateApiResult>;
  onMemo: (summary: string) => void | Promise<void>; // AI 不使用で自分の言葉を保存（枠消費なし）
  onPurchase: () => void;
  onSummarize: (summary: string) => void;
  onMull?: () => void | Promise<void>; // UC3: もやもや（また考える）
}) {
  const [view, setView] = useState<View>("idle");
  const [result, setResult] = useState<Extract<
    InvestigateApiResult,
    { ok: true }
  > | null>(null);
  const [fallbackMsg, setFallbackMsg] = useState("");
  const [memo, setMemo] = useState("");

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

  // AIを使わずにまとめる: 入力欄を開く（idle / フォールバック 共通）
  const startMemo = () => {
    setMemo("");
    setView("memo");
  };

  return (
    <section aria-label="調査" className="flex flex-col gap-3">
      <h2 className="font-heading text-lg text-fg">{questionTitle}</h2>
      {view === "idle" && (
        <div className="flex flex-wrap gap-2">
          <Button onClick={ask}>AI に聞く</Button>
          <Button variant="quiet" onClick={startMemo}>
            AIを使わずにまとめる
          </Button>
          {onMull && (
            <Button variant="quiet" onClick={() => void onMull()}>
              また考える
            </Button>
          )}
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
            自分の言葉でまとめると?（AI は使いません）
          </label>
          <Textarea
            id="self-memo"
            aria-label="self_memo"
            value={memo}
            onChange={(e) => setMemo(e.target.value)}
          />
          <div className="flex flex-wrap gap-2">
            <Button onClick={() => void onMemo(memo)}>まとめを残す</Button>
            <Button variant="quiet" onClick={() => setView("idle")}>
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
          <Button variant="quiet" onClick={startMemo}>
            AIを使わずにまとめる
          </Button>
        </div>
      )}
    </section>
  );
}
