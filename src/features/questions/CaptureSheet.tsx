// 投稿シート（design-system §5.4/§5.5）。タイトルだけでも貯められる。検証エラーはインライン。
import { useState, type FormEvent } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { messages } from '@/lib/messages';
import { validateCreate, ValidationError } from './schema';

export function CaptureSheet({
  onSubmit,
}: {
  onSubmit: (input: { title: string }) => void | Promise<void>;
}) {
  const [title, setTitle] = useState('');
  const [error, setError] = useState<string | null>(null);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    try {
      const v = validateCreate({ title });
      setError(null);
      void onSubmit({ title: v.title });
      setTitle('');
    } catch (err) {
      setError(err instanceof ValidationError ? err.message : messages.error.generic);
    }
  };

  return (
    <form onSubmit={submit} aria-label={messages.question.capture} className="flex flex-col gap-2">
      <Input
        aria-label="title"
        aria-invalid={error ? true : undefined}
        placeholder={messages.question.titlePlaceholder}
        value={title}
        onChange={(e) => setTitle(e.target.value)}
      />
      {error && (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}
      <Button type="submit">{messages.question.capture}</Button>
    </form>
  );
}
