// コスト積算（§4.6.2）: token × .env 単価。ハードコード禁止、prompt 本文は扱わない（SEC-003）。
import type { AiProviderName, AiUsage } from './ai-provider';

export interface CostRates {
  inputPer1k: number;
  outputPer1k: number;
}

/** プロバイダ別単価を .env から取得（未設定は 0 + 警告は呼び出し側で）。 */
export function ratesFromEnv(
  provider: AiProviderName,
  env: Record<string, string | undefined> = process.env,
): CostRates | null {
  const key =
    provider === 'gpt-4o-mini'
      ? ['COST_OPENAI_GPT4O_MINI_PER_1K_INPUT_TOKENS', 'COST_OPENAI_GPT4O_MINI_PER_1K_OUTPUT_TOKENS']
      : ['COST_CLAUDE_HAIKU_PER_1K_INPUT_TOKENS', 'COST_CLAUDE_HAIKU_PER_1K_OUTPUT_TOKENS'];
  const i = env[key[0]!];
  const o = env[key[1]!];
  if (i == null || o == null) return null;
  return { inputPer1k: Number(i), outputPer1k: Number(o) };
}

/** トークン × 単価 → 概算コスト。単価未設定なら 0（運用通知は呼び出し側）。 */
export function estimateCost(usage: AiUsage, rates: CostRates | null): number {
  if (!rates) return 0;
  return (
    (usage.inputTokens / 1000) * rates.inputPer1k +
    (usage.outputTokens / 1000) * rates.outputPer1k
  );
}
