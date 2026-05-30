// 未連携ゲスト向けの連携導線（O22 段階的認証）。「他の端末にも引き継ぐ＝アカウント連携」を案内する。
// 実 Clerk SignIn/SignUp の起動は onLink に注入（main.tsx に ClerkProvider が無い間は no-op / release で配線、R8）。
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { messages } from "@/lib/messages";

export function AccountLink({ onLink }: { onLink: () => void }) {
  const t = messages.account;
  return (
    <Card>
      <h2 className="font-heading text-lg text-fg">{t.linkTitle}</h2>
      <p className="mt-1 text-sm text-fg-muted">{t.linkBody}</p>
      <Button variant="primary" className="mt-3" onClick={onLink}>
        {t.linkCta}
      </Button>
      <p className="mt-2 text-xs text-fg-muted">{t.linkNote}</p>
    </Card>
  );
}
