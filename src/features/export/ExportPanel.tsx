// エクスポート画面（O43 価格透明性）。PDF 購入導線 + 無料データ書き出し + 全データ削除（消去権）。
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { messages } from '@/lib/messages';

export function ExportPanel({
  onBuyPdf,
  onExportData,
  onDeleteAll,
}: {
  onBuyPdf: () => void;
  onExportData: (format: 'csv' | 'json') => void;
  onDeleteAll?: () => void; // セルフサービス全データ削除（消去権、O12×O22）
}) {
  const [confirming, setConfirming] = useState(false);
  return (
    <div className="flex flex-col gap-4">
      <Card>
        <h2 className="font-heading text-lg text-fg">好奇心ノート PDF</h2>
        {/* O43: 金額 + 対価を購入 CTA より前・ファーストビュー内に明示 */}
        <p data-price-disclosure className="mt-1 text-base text-fg">
          100 円で、問いと答えを 1 冊の「好奇心ノート PDF」に書き出せます（買い切り）。
        </p>
        <Button variant="accent" className="mt-3" onClick={onBuyPdf}>
          PDF を作る（100 円）
        </Button>
      </Card>
      <Card>
        <h2 className="font-heading text-lg text-fg">データを書き出す（無料）</h2>
        <p className="mt-1 text-sm text-fg-muted">いつでも自分のデータを持ち出せます。</p>
        <div className="mt-3 flex gap-2">
          <Button variant="quiet" onClick={() => onExportData('csv')}>
            CSV
          </Button>
          <Button variant="quiet" onClick={() => onExportData('json')}>
            JSON
          </Button>
        </div>
      </Card>
      {onDeleteAll && (
        <Card>
          <h2 className="font-heading text-lg text-fg">
            {messages.data.deleteTitle}
          </h2>
          <p className="mt-1 text-sm text-fg-muted">{messages.data.deleteBody}</p>
          {confirming ? (
            <div className="mt-3 flex gap-2">
              <Button variant="ghost-danger" onClick={onDeleteAll}>
                {messages.data.deleteConfirm}
              </Button>
              <Button variant="quiet" onClick={() => setConfirming(false)}>
                {messages.data.deleteCancel}
              </Button>
            </div>
          ) : (
            <Button
              variant="ghost-danger"
              className="mt-3"
              onClick={() => setConfirming(true)}
            >
              {messages.data.deleteCta}
            </Button>
          )}
        </Card>
      )}
    </div>
  );
}
