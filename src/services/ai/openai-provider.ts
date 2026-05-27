// 実 OpenAI プロバイダ（O35 の実装アーム、release で実キー配線）。AiProvider 準拠。
// store=false（学習拒否）を尊重し、出力トークン上限でコスト暴走を防ぐ。実キーは server side のみ。
import OpenAI from 'openai';
import type { AiCompletionOpts, AiProvider, AiUsage } from './ai-provider';

const MODEL = 'gpt-4o-mini';

export class OpenAiProvider implements AiProvider {
  readonly name = 'gpt-4o-mini' as const;
  private readonly client: OpenAI;

  constructor(apiKey = process.env.OPENAI_API_KEY) {
    if (!apiKey) throw new Error('OPENAI_API_KEY is not set');
    this.client = new OpenAI({ apiKey });
  }

  async complete(prompt: string, opts: AiCompletionOpts): Promise<{ text: string; usage: AiUsage }> {
    const res = await this.client.chat.completions.create({
      model: MODEL,
      max_completion_tokens: opts.maxOutputTokens, // コスト暴走防止（出力上限）
      store: opts.store, // 学習拒否（必ず false）
      messages: [{ role: 'user', content: prompt }],
    });
    const text = res.choices[0]?.message?.content ?? '';
    return {
      text,
      usage: {
        inputTokens: res.usage?.prompt_tokens ?? 0,
        outputTokens: res.usage?.completion_tokens ?? 0,
      },
    };
  }
}
