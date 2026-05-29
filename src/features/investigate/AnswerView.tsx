// AI 回答表示 + 概説/出典注記 + 検索語サジェスト + 自分の言葉での要約導線。
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/input";
import { messages } from "@/lib/messages";

export function AnswerView({
  response,
  searchHints,
  summaryDraft = "",
  onSummarize,
}: {
  response: string;
  searchHints: string[];
  summaryDraft?: string; // AI 生成の短いまとめ。要約欄に下書きとして prefill（ユーザーが編集して確定）
  onSummarize: (summary: string) => void;
}) {
  const [summary, setSummary] = useState(summaryDraft);
  return (
    <div className="flex flex-col gap-3">
      <div className="whitespace-pre-wrap text-base text-fg">{response}</div>
      {searchHints.length > 0 && (
        <p className="text-sm text-fg-muted">
          確認のヒント: {searchHints.join(" / ")}
        </p>
      )}
      <div>
        <label className="mb-1 block text-sm text-fg-muted" htmlFor="summary">
          自分の言葉でまとめると?
        </label>
        <Textarea
          id="summary"
          aria-label="user_summary"
          value={summary}
          onChange={(e) => setSummary(e.target.value)}
        />
        <Button className="mt-2" onClick={() => onSummarize(summary)}>
          まとめを残す
        </Button>
      </div>
      <p className="text-xs text-fg-subtle">{messages.ai.disclaimer}</p>
    </div>
  );
}
