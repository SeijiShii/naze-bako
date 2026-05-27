import { forwardRef, type InputHTMLAttributes, type TextareaHTMLAttributes } from 'react';
import { cn } from '@/lib/cn';

// design-system §5.4: surface + border-strong + radius.sm、focus で shadow.focus
const fieldBase =
  'w-full rounded-sm border border-border-strong bg-surface px-3 py-2 text-base text-fg ' +
  'placeholder:text-fg-subtle focus-visible:outline-none focus-visible:shadow-focus ' +
  'aria-[invalid=true]:border-danger';

export const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(
  function Input({ className, ...rest }, ref) {
    return <input ref={ref} className={cn(fieldBase, 'h-10', className)} {...rest} />;
  },
);

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaHTMLAttributes<HTMLTextAreaElement>>(
  function Textarea({ className, ...rest }, ref) {
    return <textarea ref={ref} className={cn(fieldBase, 'min-h-20', className)} {...rest} />;
  },
);
