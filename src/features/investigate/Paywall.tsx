// O43 価格透明性: 金額 + 対価を購入 CTA より前・ファーストビュー内に明示。
import { Button } from '@/components/ui/button';
import { messages } from '@/lib/messages';

export function Paywall({ onPurchase }: { onPurchase: () => void }) {
  return (
    <div role="group" aria-label="追加回数の購入" className="rounded-lg border border-border bg-accent-soft p-4">
      <p className="text-base text-fg">{messages.billing.noCredits}</p>
      {/* O43: 「100 円で 10 回」を CTA(ボタン)より前に明示 */}
      <p data-price-disclosure className="mt-1 font-medium text-fg">
        {messages.billing.creditOffer}
      </p>
      <Button variant="accent" className="mt-3" onClick={onPurchase}>
        追加する
      </Button>
    </div>
  );
}
