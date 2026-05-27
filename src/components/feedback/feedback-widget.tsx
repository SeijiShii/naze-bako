// 控えめなフィードバックウィジェット（UC7, O40）。常時主張せず、トリガから展開。
import { useState } from "react";
import { ThumbsDown, ThumbsUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/input";
import { messages } from "@/lib/messages";

export interface FeedbackSubmit {
  (
    input:
      | { type: "reaction"; value: "up" | "down" }
      | { type: "bug"; text: string },
  ): void | Promise<void>;
}

export function FeedbackWidget({ onSubmit }: { onSubmit: FeedbackSubmit }) {
  const [open, setOpen] = useState(false);
  const [thanks, setThanks] = useState(false);
  const [bugText, setBugText] = useState("");

  const react = (value: "up" | "down") => {
    void onSubmit({ type: "reaction", value });
    setThanks(true);
  };
  const sendBug = () => {
    if (bugText.trim()) {
      void onSubmit({ type: "bug", text: bugText.trim() });
      setBugText("");
      setThanks(true);
    }
  };

  if (!open) {
    return (
      <button
        type="button"
        aria-label="フィードバック"
        onClick={() => setOpen(true)}
        className="text-sm text-fg-muted hover:text-primary"
      >
        ご意見
      </button>
    );
  }

  return (
    <div
      role="group"
      aria-label="フィードバック"
      className="rounded-lg border border-border bg-surface p-4"
    >
      {thanks ? (
        <p className="text-sm text-fg-muted">{messages.feedback.thanks}</p>
      ) : (
        <div className="flex flex-col gap-3">
          <div className="flex gap-2">
            <Button
              size="sm"
              variant="quiet"
              aria-label="よかった"
              onClick={() => react("up")}
            >
              <ThumbsUp className="h-4 w-4" aria-hidden />
            </Button>
            <Button
              size="sm"
              variant="quiet"
              aria-label="いまいち"
              onClick={() => react("down")}
            >
              <ThumbsDown className="h-4 w-4" aria-hidden />
            </Button>
          </div>
          <Textarea
            aria-label="bug"
            placeholder="気づいたこと・うまく動かないところ（任意）"
            value={bugText}
            onChange={(e) => setBugText(e.target.value)}
          />
          <Button size="sm" onClick={sendBug}>
            送る
          </Button>
        </div>
      )}
    </div>
  );
}
