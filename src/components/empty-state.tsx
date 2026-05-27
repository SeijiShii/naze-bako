// design-system §5.7: 空状態（貯金箱 SVG + 咎めないコピー）。
import { messages } from '@/lib/messages';
import { BankQuestion } from './illustrations/icons';

export function EmptyState({ onCapture }: { onCapture?: () => void }) {
  return (
    <div className="flex flex-col items-center gap-3 py-12 text-center">
      <BankQuestion className="h-16 w-16 text-primary" aria-hidden />
      <p className="font-heading text-lg text-fg">{messages.question.emptyTitle}</p>
      <p className="text-base text-fg-muted">{messages.question.emptyInvite}</p>
      {onCapture && (
        <button
          type="button"
          onClick={onCapture}
          className="mt-2 rounded-md bg-primary px-4 py-2 text-primary-fg hover:bg-primary-hover focus-visible:outline-none focus-visible:shadow-focus"
        >
          {messages.question.capture}
        </button>
      )}
    </div>
  );
}
