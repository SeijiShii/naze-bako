import { describe, it, expect } from 'vitest';
import { readRawBody } from '../../../api/webhooks/stripe';

// CF-20260607-001: 生 body は Vercel ランチャ非介入の状態で stream から自前読取する。
// 複数チャンク連結 + UTF-8 マルチバイトのチャンク境界跨ぎを壊さないことを固定する
// （Stripe 署名検証はバイト列一致が前提なので 1 バイトでもズレると検証が落ちる）。
async function* streamOf(chunks: Buffer[]): AsyncGenerator<Buffer> {
  for (const c of chunks) yield c;
}

describe('readRawBody — 生 body 読取 (CF-20260607-001)', () => {
  it('複数チャンクを順に連結する', async () => {
    const body = await readRawBody(streamOf([Buffer.from('{"a":'), Buffer.from('1}')]) as never);
    expect(body).toBe('{"a":1}');
  });

  it('UTF-8 マルチバイトがチャンク境界で割れても文字化けしない', async () => {
    const full = Buffer.from('日本語テスト', 'utf8');
    const at = 4; // マルチバイト文字の途中で割る
    const body = await readRawBody(
      streamOf([full.subarray(0, at), full.subarray(at)]) as never,
    );
    expect(body).toBe('日本語テスト');
  });

  it('空 body は空文字列', async () => {
    const body = await readRawBody(streamOf([]) as never);
    expect(body).toBe('');
  });
});
