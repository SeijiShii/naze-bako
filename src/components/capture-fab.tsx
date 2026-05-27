// design-system §5.5: 右下常設 FAB（藍 + 蜂蜜の「?」）。1 タップで投稿シート。
import { cn } from '@/lib/cn';
import { messages } from '@/lib/messages';
import { MarkQuestion } from './illustrations/icons';

export function CaptureFab({ onClick, className }: { onClick: () => void; className?: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={messages.question.capture}
      className={cn(
        'fixed bottom-5 right-5 flex h-14 w-14 items-center justify-center rounded-pill',
        'bg-primary text-primary-fg shadow-md transition-colors hover:bg-primary-hover',
        'focus-visible:outline-none focus-visible:shadow-focus',
        className,
      )}
    >
      <MarkQuestion className="h-7 w-7 text-accent" aria-hidden />
    </button>
  );
}
