// _shared/ai: 外部 AI プロバイダ抽象（O35 injectable）。
// 実 OpenAiProvider/ClaudeProvider は release（実キー必須）。テストは mock 注入。store=false を必ず付与。
export type AiProviderName = 'gpt-4o-mini' | 'claude-haiku';

export interface AiCompletionOpts {
  store: false; // 学習拒否（必ず false）
  maxOutputTokens: number; // コスト暴走防止（出力上限）
}

export interface AiUsage {
  inputTokens: number;
  outputTokens: number;
}

export interface AiProvider {
  readonly name: AiProviderName;
  complete(prompt: string, opts: AiCompletionOpts): Promise<{ text: string; usage: AiUsage }>;
}
