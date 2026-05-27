// ConsentGate: 必要な同意が揃うまで子(課金導線等)をブロックし、同意 UI を表示。
import { useState, type ReactNode } from 'react';
import { hasAllConsents, requiredConsents, type ConsentKind } from '@/features/legal/gate';
import { LEGAL_DOCS } from '@/features/legal/content';

const LABEL: Record<ConsentKind, string> = {
  terms: '利用規約',
  privacy: 'プライバシーポリシー',
  tokushoho: '特定商取引法に基づく表記',
};

export function ConsentGate({
  forPaidPurchase,
  initialConsents,
  children,
}: {
  forPaidPurchase: boolean;
  initialConsents?: ReadonlySet<ConsentKind>;
  children: ReactNode;
}) {
  const [given, setGiven] = useState<Set<ConsentKind>>(new Set(initialConsents ?? []));
  if (hasAllConsents(given, forPaidPurchase)) return <>{children}</>;

  const need = requiredConsents(forPaidPurchase);
  const docByKind = (k: ConsentKind) => LEGAL_DOCS.find((d) => d.path.includes(k) || LABEL[k] === d.title);
  return (
    <div role="group" aria-label="同意の確認" className="rounded-lg border border-border bg-surface p-4">
      <p className="mb-3 text-base text-fg">続けるには以下への同意が必要です。</p>
      <ul className="space-y-2">
        {need.map((k) => (
          <li key={k}>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={given.has(k)}
                onChange={(e) =>
                  setGiven((prev) => {
                    const next = new Set(prev);
                    if (e.target.checked) next.add(k);
                    else next.delete(k);
                    return next;
                  })
                }
              />
              <a href={docByKind(k)?.path} className="text-primary hover:underline">
                {LABEL[k]}
              </a>
              に同意する
            </label>
          </li>
        ))}
      </ul>
    </div>
  );
}
