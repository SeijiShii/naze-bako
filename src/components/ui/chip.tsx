import type { HTMLAttributes } from 'react';
import { cn } from '@/lib/cn';
import { messages } from '@/lib/messages';

// design-system §5.3 / §2.4: status は状態色、tag は primary-soft
export type QuestionStatus = 'unexplored' | 'resolved' | 'mulling';

const STATUS_CLASS: Record<QuestionStatus, string> = {
  unexplored: 'bg-[color:var(--color-status-unexplored-bg)] text-[color:var(--color-status-unexplored-fg)]',
  resolved: 'bg-[color:var(--color-status-resolved-bg)] text-[color:var(--color-status-resolved-fg)]',
  mulling: 'bg-[color:var(--color-status-mulling-bg)] text-[color:var(--color-status-mulling-fg)]',
};

const base = 'inline-flex items-center rounded-pill px-2.5 py-0.5 text-xs font-medium';

export function StatusChip({ status, className }: { status: QuestionStatus; className?: string }) {
  return (
    <span data-status={status} className={cn(base, STATUS_CLASS[status], className)}>
      {messages.question.status[status]}
    </span>
  );
}

export function TagChip({ children, className, ...rest }: HTMLAttributes<HTMLSpanElement>) {
  return (
    <span
      data-chip="tag"
      className={cn(base, 'bg-primary-soft text-primary', className)}
      {...rest}
    >
      {children}
    </span>
  );
}
