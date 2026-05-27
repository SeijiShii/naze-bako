// _shared/service-info: 集計(PII 非含) + トークン認証 + キャッシュ。pglite（no-key）。
import { randomUUID } from 'node:crypto';
import { beforeEach, describe, expect, it } from 'vitest';
import type { DB } from '@/db/client';
import { ownedRepo } from '@/db/owned-repo';
import { questions, users } from '@/db/schema';
import { collectServiceInfo } from './collect';
import { createServiceInfoHandler, ServiceInfoUnauthorized } from './handler';
import { makeTestDb } from '@/test/pglite';

let db: DB;
beforeEach(async () => {
  db = await makeTestDb();
  const A = randomUUID();
  const B = randomUUID();
  await (db as unknown as { insert: (t: unknown) => { values: (v: unknown) => Promise<unknown> } })
    .insert(users)
    .values([
      { id: A, clerkUserId: 'a', isVerified: true },
      { id: B, clerkUserId: 'b', isVerified: false },
    ]);
  const repo = ownedRepo(db, questions);
  await repo.insert(A, { id: randomUUID(), title: 'q1' });
  await repo.insert(B, { id: randomUUID(), title: 'q2' });
});

describe('collectServiceInfo (集計、PII 非含)', () => {
  it('users/questions を正しく集計', async () => {
    const info = await collectServiceInfo(db, { uptimeSec: 10 });
    expect(info.users.total).toBe(2);
    expect(info.users.verified).toBe(1);
    expect(info.questions.total).toBe(2);
    expect(info.status).toBe('ok');
  });
  it('レスポンスに PII(clerk_user_id/問い文)が含まれない', async () => {
    const info = await collectServiceInfo(db, { uptimeSec: 10 });
    const json = JSON.stringify(info);
    expect(json).not.toContain('clerk');
    expect(json).not.toContain('q1');
    expect(json).not.toContain('q2');
  });
});

describe('handler (トークン + キャッシュ)', () => {
  it('トークン不一致は 401', async () => {
    const handle = createServiceInfoHandler({ db, expectedToken: 'secret' });
    await expect(handle('wrong')).rejects.toBeInstanceOf(ServiceInfoUnauthorized);
    await expect(handle(undefined)).rejects.toBeInstanceOf(ServiceInfoUnauthorized);
  });
  it('トークン未設定なら常に 401（安全側）', async () => {
    const handle = createServiceInfoHandler({ db, expectedToken: undefined });
    await expect(handle('anything')).rejects.toBeInstanceOf(ServiceInfoUnauthorized);
  });
  it('正当トークンで ServiceInfo、cacheMs 内は同一応答', async () => {
    let t = 1000;
    const handle = createServiceInfoHandler({ db, expectedToken: 's', cacheMs: 60000, now: () => t });
    const a = await handle('s');
    t = 30000; // cache 内
    const b = await handle('s');
    expect(b.generatedAt).toBe(a.generatedAt); // キャッシュ応答
    t = 70000; // cache 失効
    const c = await handle('s');
    expect(c.generatedAt).not.toBe(a.generatedAt); // 再集計
  });
});
