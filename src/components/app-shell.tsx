// design-system §1 原則: ヘッダ(タイトル + InfoButton) / コンテンツ / FAB のレイアウト。
import type { ReactNode } from 'react';
import { messages } from '@/lib/messages';
import { InfoButton } from './info-button';

export function AppShell({
  children,
  footer,
}: {
  children: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <div className="min-h-screen bg-canvas font-sans text-fg">
      <header className="flex items-center justify-between border-b border-border px-4 py-3">
        <h1 className="font-heading text-xl text-primary">{messages.app.name}</h1>
        <InfoButton />
      </header>
      <main className="mx-auto max-w-2xl px-4 py-6">{children}</main>
      {footer && <footer className="mx-auto max-w-2xl px-4 py-6 text-sm text-fg-muted">{footer}</footer>}
    </div>
  );
}
