// O41 入口の「これは何?」導線: 常設インフォボタン（丸付き?）+ 軽量モーダル。
import { useState, type ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { messages } from '@/lib/messages';

export function InfoButton({ className, children }: { className?: string; children?: ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        aria-label={messages.whatIsThis}
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen(true)}
        className={cn(
          'flex h-7 w-7 items-center justify-center rounded-pill border border-border-strong',
          'text-fg-muted hover:bg-primary-soft focus-visible:outline-none focus-visible:shadow-focus',
          className,
        )}
      >
        <span aria-hidden className="font-heading text-sm">
          ?
        </span>
      </button>
      {open && (
        <div
          role="dialog"
          aria-label={messages.whatIsThis}
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/20 p-4 sm:items-center"
          onClick={() => setOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-lg bg-surface-raised p-6 shadow-md"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="font-heading text-lg text-fg">{messages.app.name}</h2>
            <p className="mt-2 text-base leading-relaxed text-fg-muted">
              {children ?? messages.app.lead}
            </p>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="mt-4 rounded-md px-3 py-1.5 text-sm text-primary hover:bg-primary-soft"
            >
              閉じる
            </button>
          </div>
        </div>
      )}
    </>
  );
}
