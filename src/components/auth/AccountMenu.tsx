// 連携済ユーザー向けメニュー。サインアウト(非破壊) と 連携解除＝全削除(破壊・2 段階確認) を
// **別導線**で提供し、取り違えを防ぐ（spec-review R2）。実 Clerk signOut / DELETE /api/me の起動は
// onSignOut / onUnlink に注入（App.tsx が account-actions のオーケストレーションを配線）。
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { messages } from "@/lib/messages";

export function AccountMenu({
  onSignOut,
  onUnlink,
}: {
  onSignOut: () => void;
  onUnlink: () => void;
}) {
  const t = messages.account;
  const [confirming, setConfirming] = useState(false);
  return (
    <div className="flex flex-col gap-4">
      {/* サインアウト（非破壊・データ保持） */}
      <Card>
        <h2 className="font-heading text-lg text-fg">{t.signOutCta}</h2>
        <p className="mt-1 text-sm text-fg-muted">{t.signOutNote}</p>
        <Button variant="quiet" className="mt-3" onClick={onSignOut}>
          {t.signOutCta}
        </Button>
      </Card>
      {/* 連携解除＝全削除（破壊的・2 段階確認） */}
      <Card>
        <h2 className="font-heading text-lg text-fg">{t.unlinkTitle}</h2>
        <p className="mt-1 text-sm text-fg-muted">{t.unlinkBody}</p>
        <p className="mt-1 text-sm text-danger">{t.unlinkWarning}</p>
        {confirming ? (
          <div className="mt-3 flex gap-2">
            <Button variant="ghost-danger" onClick={onUnlink}>
              {t.unlinkConfirm}
            </Button>
            <Button variant="quiet" onClick={() => setConfirming(false)}>
              {t.unlinkCancel}
            </Button>
          </div>
        ) : (
          <Button
            variant="ghost-danger"
            className="mt-3"
            onClick={() => setConfirming(true)}
          >
            {t.unlinkCta}
          </Button>
        )}
      </Card>
    </div>
  );
}
