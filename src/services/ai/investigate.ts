// AI 調査パイプライン（ai SPEC §1）: 整形 → PII scrub(SEC-003) → AI(store=false) →
// 概説/出典注記の強制付与 → コスト概算。永続化(investigations 行)と枠消費は investigate feature の責務。
// 失敗時はフォールバック（「自分でメモ」誘導）を返す（機能停止しない）。
import { scrubPII } from '@/lib/pii-scrub';
import { messages } from '@/lib/messages';
import type { AiProvider, AiProviderName } from './ai-provider';
import { estimateCost, ratesFromEnv, type CostRates } from './cost';
import { buildDisclaimer } from './disclaimer';

export interface InvestigateInput {
  questionTitle: string;
  questionBody?: string;
  userHint?: string;
}

export interface InvestigateOk {
  ok: true;
  response: string;
  disclaimerShown: true;
  searchHints: string[];
  provider: AiProviderName;
  inputTokens: number;
  outputTokens: number;
  costEstimate: number;
  scrubHitCount: number;
}
export interface InvestigateFallback {
  ok: false;
  reason: 'provider_error' | 'empty_output';
  message: string;
}
export type InvestigateResult = InvestigateOk | InvestigateFallback;

const MAX_OUTPUT_TOKENS = 800; // コスト暴走防止（§4.6.7 縮退時さらに下げる）

export async function investigate(
  provider: AiProvider,
  input: InvestigateInput,
  opts?: { rates?: CostRates | null; maxOutputTokens?: number },
): Promise<InvestigateResult> {
  const raw = [input.questionTitle, input.questionBody, input.userHint]
    .filter(Boolean)
    .join('\n');
  const { scrubbed, hitCount } = scrubPII(raw); // SEC-003: 送信前必須

  let text: string;
  let usage: { inputTokens: number; outputTokens: number };
  try {
    const res = await provider.complete(scrubbed, {
      store: false, // 学習拒否
      maxOutputTokens: opts?.maxOutputTokens ?? MAX_OUTPUT_TOKENS,
    });
    text = res.text;
    usage = res.usage;
  } catch {
    return { ok: false, reason: 'provider_error', message: messages.ai.failFallback };
  }
  if (!text || text.trim().length === 0) {
    return { ok: false, reason: 'empty_output', message: messages.ai.failFallback };
  }

  const { body, searchHints } = buildDisclaimer(text);
  const rates = opts?.rates ?? ratesFromEnv(provider.name);
  return {
    ok: true,
    response: body,
    disclaimerShown: true,
    searchHints,
    provider: provider.name,
    inputTokens: usage.inputTokens,
    outputTokens: usage.outputTokens,
    costEstimate: estimateCost(usage, rates),
    scrubHitCount: hitCount,
  };
}
