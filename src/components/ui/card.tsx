import type { HTMLAttributes } from 'react';
import { cn } from '@/lib/cn';

// design-system §5.2: surface + border + shadow.sm + radius.lg、余白広め
export function Card({ className, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn('rounded-lg border border-border bg-surface p-6 shadow-sm', className)}
      {...rest}
    />
  );
}
