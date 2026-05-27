// 実 Claude プロバイダ（代替、O35 実装アーム、release で実キー配線）。AiProvider 準拠。
// Anthropic は store 概念がない（既定で学習非利用）。出力トークン上限でコスト暴走を防ぐ。
import Anthropic from '@anthropic-ai/sdk';
import type { AiCompletionOpts, AiProvider, AiUsage } from './ai-provider';

const MODEL = 'claude-haiku-4-5-20251001';

export class ClaudeProvider implements AiProvider {
  readonly name = 'claude-haiku' as const;
  private readonly client: Anthropic;

  constructor(apiKey = process.env.ANTHROPIC_API_KEY) {
    if (!apiKey) throw new Error('ANTHROPIC_API_KEY is not set');
    this.client = new Anthropic({ apiKey });
  }

  async complete(prompt: string, opts: AiCompletionOpts): Promise<{ text: string; usage: AiUsage }> {
    const res = await this.client.messages.create({
      model: MODEL,
      max_tokens: opts.maxOutputTokens, // コスト暴走防止（出力上限）
      messages: [{ role: 'user', content: prompt }],
    });
    const text = res.content
      .filter((b): b is Anthropic.TextBlock => b.type === 'text')
      .map((b) => b.text)
      .join('');
    return {
      text,
      usage: {
        inputTokens: res.usage.input_tokens,
        outputTokens: res.usage.output_tokens,
      },
    };
  }
}
