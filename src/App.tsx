// アプリシェル wiring（Phase 3.5 bootstrap）。MVP は単一ビュー（問い一覧 + 投稿）。
// データ層は統合段階で /api/questions（Vercel Functions）へ接続。現状は楽観的ローカル state の
// 動作するシェル（E2E/release で実 API + auth + ルーティングを結線）。
import { useState } from 'react';
import { AppShell } from '@/components/app-shell';
import { LegalFooter } from '@/components/legal/legal-footer';
import { CaptureSheet } from '@/features/questions/CaptureSheet';
import { QuestionList } from '@/features/questions/QuestionList';
import { addOptimistic, type OptimisticState } from '@/features/questions/optimistic';

export function App() {
  const [state, setState] = useState<OptimisticState>({ items: [], pending: new Set() });

  const onCapture = (input: { title: string }) => {
    setState((s) =>
      addOptimistic(s, {
        id: crypto.randomUUID(),
        title: input.title,
        status: 'unexplored',
        tags: [],
        createdAt: new Date().toISOString().slice(0, 10),
      }),
    );
    // TODO(統合): POST /api/questions に接続し、確定/失敗で confirm/rollback。
  };

  return (
    <AppShell footer={<LegalFooter />}>
      <div className="mb-6">
        <CaptureSheet onSubmit={onCapture} />
      </div>
      <QuestionList questions={state.items} />
    </AppShell>
  );
}
