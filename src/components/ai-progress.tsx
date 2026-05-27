// O45 体感遅延の進捗体験: 素のスピナーでなく実段階に紐づくブランド文言 + 電球の軽い動き。
// 嘘進捗・わざと遅延は NG。phase は呼び出し側が実処理段階に合わせて切り替える。
import { messages } from '@/lib/messages';
import { BulbSpark } from './illustrations/icons';

export type AiPhase = 'reading' | 'summarizing';

const LABEL: Record<AiPhase, string> = {
  reading: messages.ai.progressReading,
  summarizing: messages.ai.progressSummarizing,
};

export function AiProgress({ phase }: { phase: AiPhase }) {
  return (
    <div role="status" aria-live="polite" data-phase={phase} className="flex items-center gap-3">
      <BulbSpark className="h-6 w-6 animate-pulse text-accent" aria-hidden />
      <span className="text-base text-fg-muted">{LABEL[phase]}</span>
    </div>
  );
}
