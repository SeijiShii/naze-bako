// design-system §5.2: 問い文が主役（最大の見出し階層）+ ステータス/タグ + メタ。
import { Card } from "./ui/card";
import { StatusChip, TagChip, type QuestionStatus } from "./ui/chip";

// ui を db から切り離すための view-model（db Question 型は直接参照しない）。
export interface QuestionCardVM {
  id: string;
  title: string;
  status: QuestionStatus;
  tags: string[];
  createdAt: Date | string;
  resolutionNote?: string | null; // 解決済みのまとめノート（調査パネルの resolved ビューで表示）
}

export function QuestionCard({
  question,
  onOpen,
}: {
  question: QuestionCardVM;
  onOpen?: (id: string) => void;
}) {
  const created =
    typeof question.createdAt === "string"
      ? question.createdAt
      : question.createdAt.toISOString().slice(0, 10);
  return (
    <Card
      data-question-card={question.id}
      onClick={onOpen ? () => onOpen(question.id) : undefined}
      className={onOpen ? "cursor-pointer" : undefined}
    >
      <div className="mb-2 flex items-center gap-2">
        <StatusChip status={question.status} />
        <time className="text-sm text-fg-muted" dateTime={created}>
          {created}
        </time>
      </div>
      {/* 問い文が主役: h2 階層・最大 */}
      <h2 className="font-heading text-lg font-medium text-fg">
        {question.title}
      </h2>
      {question.tags.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {question.tags.map((t) => (
            <TagChip key={t}>{t}</TagChip>
          ))}
        </div>
      )}
    </Card>
  );
}
