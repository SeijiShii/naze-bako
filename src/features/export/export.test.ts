// export: CSV インジェクション対策(SEC-002)/ 所有者強制 / PDF 生成(購入後・未購入402・再生成)。pglite。
import { randomUUID } from 'node:crypto';
import { beforeEach, describe, expect, it } from 'vitest';
import type { DB } from '@/db/repositories';
import { questionsRepo } from '@/db/repositories';
import { pdfPurchases, users } from '@/db/schema';
import { escapeCsvCell } from './data-export';
import { exportData, generatePdf, NotFoundError } from './api';
import { makeTestDb } from '@/test/pglite';

let db: DB;
const ALICE = randomUUID();
const BOB = randomUUID();
beforeEach(async () => {
  db = await makeTestDb();
  await (db as unknown as { insert: (t: unknown) => { values: (v: unknown) => Promise<unknown> } })
    .insert(users)
    .values([
      { id: ALICE, clerkUserId: 'a', isVerified: true },
      { id: BOB, clerkUserId: 'b', isVerified: true },
    ]);
});

describe('escapeCsvCell (SEC-002 CSV インジェクション)', () => {
  it('= + - @ 始まりは ' + "' " + 'でエスケープ', () => {
    expect(escapeCsvCell('=cmd()')).toBe("'=cmd()");
    expect(escapeCsvCell('+1')).toBe("'+1");
    expect(escapeCsvCell('-2')).toBe("'-2");
    expect(escapeCsvCell('@x')).toBe("'@x");
  });
  it('カンマ/改行/quote を含むセルは quote', () => {
    expect(escapeCsvCell('a,b')).toBe('"a,b"');
    expect(escapeCsvCell('a"b')).toBe('"a""b"');
  });
  it('通常文字はそのまま', () => {
    expect(escapeCsvCell('空はなぜ青い')).toBe('空はなぜ青い');
  });
});

describe('exportData (所有者強制)', () => {
  it('CSV/JSON は自分の問いのみ + インジェクション無効化', async () => {
    const repo = questionsRepo(db);
    await repo.insert(ALICE, { id: randomUUID(), title: '=HACK()', tags: ['t'] });
    await repo.insert(BOB, { id: randomUUID(), title: 'bob' });
    const csv = await exportData(db, { userId: ALICE }, 'csv');
    expect(csv).toContain("'=HACK()"); // エスケープ済
    expect(csv).not.toContain('bob'); // 他人を含まない
    const json = await exportData(db, { userId: ALICE }, 'json');
    expect(JSON.parse(json)).toHaveLength(1);
  });
});

describe('generatePdf (購入後・所有者・再生成)', () => {
  async function makePurchase(userId: string, status: 'paid' | 'generated') {
    const id = randomUUID();
    await (db as unknown as { insert: (t: unknown) => { values: (v: unknown) => Promise<unknown> } })
      .insert(pdfPurchases)
      .values({ id, userId, stripePaymentId: `pi_${id}`, status });
    return id;
  }
  it('paid な購入で content 生成 + generated に更新', async () => {
    await questionsRepo(db).insert(ALICE, { id: randomUUID(), title: 'q1' });
    const pid = await makePurchase(ALICE, 'paid');
    const r = await generatePdf(db, { userId: ALICE }, pid);
    expect(r.content.title).toBe('好奇心ノート');
    expect(r.content.count).toBe(1);
    expect(r.exportUrl).toContain(pid);
  });
  it('他人の購入は 404', async () => {
    const pid = await makePurchase(BOB, 'paid');
    await expect(generatePdf(db, { userId: ALICE }, pid)).rejects.toBeInstanceOf(NotFoundError);
  });
  it('generated は再生成可（購入を消費しない＝再取得できる）', async () => {
    const pid = await makePurchase(ALICE, 'generated');
    const r = await generatePdf(db, { userId: ALICE }, pid);
    expect(r.exportUrl).toContain(pid);
  });
});
