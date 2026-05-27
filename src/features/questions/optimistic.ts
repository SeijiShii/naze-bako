// 楽観的 UI の純粋ロジック（投稿を即時反映、失敗でロールバック）。React 非依存でテスト可能。
import type { QuestionCardVM } from '@/components/question-card';

export interface OptimisticState {
  items: QuestionCardVM[];
  pending: Set<string>; // 楽観追加中の id
}

export function addOptimistic(state: OptimisticState, item: QuestionCardVM): OptimisticState {
  return { items: [item, ...state.items], pending: new Set(state.pending).add(item.id) };
}

/** サーバ確定: pending 解除（id は確定後も同じ前提、必要なら置換）。 */
export function confirm(state: OptimisticState, id: string, confirmed?: QuestionCardVM): OptimisticState {
  const pending = new Set(state.pending);
  pending.delete(id);
  const items = confirmed ? state.items.map((it) => (it.id === id ? confirmed : it)) : state.items;
  return { items, pending };
}

/** 失敗ロールバック: 楽観追加を取り除く。 */
export function rollback(state: OptimisticState, id: string): OptimisticState {
  const pending = new Set(state.pending);
  pending.delete(id);
  return { items: state.items.filter((it) => it.id !== id), pending };
}
