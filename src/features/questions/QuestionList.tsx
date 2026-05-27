// 一覧（design-system §5.2、煽りバッジなし）。0 件は EmptyState。status フィルタは任意。
import { EmptyState } from '@/components/empty-state';
import { QuestionCard, type QuestionCardVM } from '@/components/question-card';

export function QuestionList({
  questions,
  onOpen,
  onCapture,
}: {
  questions: QuestionCardVM[];
  onOpen?: (id: string) => void;
  onCapture?: () => void;
}) {
  if (questions.length === 0) return <EmptyState onCapture={onCapture} />;
  return (
    <ul className="flex flex-col gap-3">
      {questions.map((q) => (
        <li key={q.id}>
          <QuestionCard question={q} onOpen={onOpen} />
        </li>
      ))}
    </ul>
  );
}
