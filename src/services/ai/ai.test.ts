// _shared/ai: PII scrub(SEC-003) + コスト + 注記 + パイプライン + フォールバック + レート制限(SEC-004)。
// AiProvider は mock 注入（実 API なし = no-key）。
import { describe, expect, it, vi } from 'vitest';
import { scrubPII } from '@/lib/pii-scrub';
import { inMemoryRateLimiter } from '@/lib/rate-limit';
import type { AiProvider } from './ai-provider';
import { estimateCost, ratesFromEnv } from './cost';
import { investigate } from './investigate';

const okProvider = (text = '空が青いのは「レイリー散乱」によります。', usage = { inputTokens: 100, outputTokens: 50 }): AiProvider => ({
  name: 'gpt-4o-mini',
  complete: vi.fn(async (_prompt, opts) => {
    // store=false が必ず付与されることを検証可能にする
    expect(opts.store).toBe(false);
    return { text, usage };
  }),
});

describe('scrubPII (SEC-003)', () => {
  it('メール/電話/長い数字列を伏字化', () => {
    const r = scrubPII('連絡は a@b.com か 090-1234-5678、番号 12345678901 まで');
    expect(r.scrubbed).not.toContain('a@b.com');
    expect(r.scrubbed).not.toContain('090-1234-5678');
    expect(r.scrubbed).toContain('[メール]');
    expect(r.hitCount).toBeGreaterThanOrEqual(3);
  });
  it('PII なしは無変更・hitCount=0', () => {
    const r = scrubPII('空はなぜ青いのか');
    expect(r.scrubbed).toBe('空はなぜ青いのか');
    expect(r.hitCount).toBe(0);
  });
});

describe('estimateCost', () => {
  it('token × 単価', () => {
    const c = estimateCost({ inputTokens: 1000, outputTokens: 2000 }, { inputPer1k: 0.1, outputPer1k: 0.2 });
    expect(c).toBeCloseTo(0.1 + 0.4);
  });
  it('単価未設定(null)は 0', () => {
    expect(estimateCost({ inputTokens: 1000, outputTokens: 1000 }, null)).toBe(0);
  });
  it('ratesFromEnv は env から取得、未設定は null', () => {
    expect(ratesFromEnv('gpt-4o-mini', {})).toBeNull();
    const r = ratesFromEnv('gpt-4o-mini', {
      COST_OPENAI_GPT4O_MINI_PER_1K_INPUT_TOKENS: '0.00015',
      COST_OPENAI_GPT4O_MINI_PER_1K_OUTPUT_TOKENS: '0.0006',
    });
    expect(r?.inputPer1k).toBe(0.00015);
  });
});

describe('investigate パイプライン', () => {
  it('U-N3: scrub→complete(store=false)→注記付与→usage 返却', async () => {
    const res = await investigate(okProvider(), { questionTitle: '空はなぜ青い? 連絡 a@b.com' }, {
      rates: { inputPer1k: 0.1, outputPer1k: 0.2 },
    });
    expect(res.ok).toBe(true);
    if (!res.ok) return;
    expect(res.disclaimerShown).toBe(true);
    expect(res.response).toContain('概説です'); // 注記強制付与
    expect(res.searchHints).toContain('レイリー散乱'); // 検索語サジェスト
    expect(res.scrubHitCount).toBeGreaterThanOrEqual(1); // メールを scrub
    expect(res.costEstimate).toBeCloseTo((100 / 1000) * 0.1 + (50 / 1000) * 0.2);
  });

  it('U-E1: provider 失敗でフォールバック（自分でメモ誘導）', async () => {
    const failing: AiProvider = {
      name: 'gpt-4o-mini',
      complete: vi.fn(async () => {
        throw new Error('timeout');
      }),
    };
    const res = await investigate(failing, { questionTitle: 'x' });
    expect(res.ok).toBe(false);
    if (res.ok) return;
    expect(res.reason).toBe('provider_error');
    expect(res.message).toContain('自分でメモ');
  });

  it('U-E2: 空出力でフォールバック', async () => {
    const res = await investigate(okProvider('   ', { inputTokens: 1, outputTokens: 0 }), {
      questionTitle: 'x',
    });
    expect(res.ok).toBe(false);
  });
});

describe('rate-limit (SEC-004)', () => {
  it('limit まで許可、超過で block', () => {
    let t = 0;
    const rl = inMemoryRateLimiter({ limit: 2, windowMs: 1000, now: () => t });
    expect(rl.check('ip1').allowed).toBe(true);
    expect(rl.check('ip1').allowed).toBe(true);
    expect(rl.check('ip1').allowed).toBe(false); // 超過
    expect(rl.check('ip2').allowed).toBe(true); // 別 key は独立
    t = 1001; // window 経過
    expect(rl.check('ip1').allowed).toBe(true);
  });
});
