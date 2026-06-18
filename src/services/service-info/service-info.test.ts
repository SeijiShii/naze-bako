// _shared/service-info: 集計(PII 非含・現契約 metrics[]) + MAU + HUB 共通シークレット認証ルート。pglite（no-key）。
import { randomUUID } from "node:crypto";
import { beforeEach, describe, expect, it } from "vitest";
import type { DB } from "@/db/client";
import { ownedRepo } from "@/db/owned-repo";
import { questions, users } from "@/db/schema";
import { collectServiceInfo, type Metric } from "./collect";
import {
  __resetServiceInfoCache,
  handleHubServiceInfo,
  SERVICE_INFO_PATH,
} from "./route";
import { makeTestDb } from "@/test/pglite";

type Ins = {
  insert: (t: unknown) => { values: (v: unknown) => Promise<unknown> };
};
const metric = (metrics: Metric[], key: string): number | undefined =>
  metrics.find((m) => m.key === key)?.value;

let db: DB;
beforeEach(async () => {
  db = await makeTestDb();
  __resetServiceInfoCache();
  const A = randomUUID();
  const B = randomUUID();
  await (db as unknown as Ins).insert(users).values([
    { id: A, clerkUserId: "a", isVerified: true },
    { id: B, clerkUserId: "b", isVerified: false },
  ]);
  const repo = ownedRepo(db, questions);
  await repo.insert(A, { id: randomUUID(), title: "q1" });
  await repo.insert(B, { id: randomUUID(), title: "q2" });
});

describe("collectServiceInfo (現契約 schema + 集計)", () => {
  it("schemaVersion(v3)/service/metrics[] 形式を返す", async () => {
    const info = await collectServiceInfo(db, { uptimeSec: 10 });
    expect(info.schemaVersion).toBe(3); // O48 v3 (summary、2026-06-10 改訂)
    expect(info.service).toBe("nazebako");
    expect(info.status).toBe("ok");
    expect(Array.isArray(info.metrics)).toBe(true);
    expect(info.generatedAt).toMatch(/\dT\d/); // ISO8601
  });

  it("O48 v3: summary(短文サマリ) を露出する（showcase 一覧表示用）", async () => {
    const info = await collectServiceInfo(db, { uptimeSec: 10 });
    expect(typeof info.summary).toBe("string");
    expect((info.summary ?? "").length).toBeGreaterThan(0);
    expect((info.summary ?? "").length).toBeLessThanOrEqual(120); // ~120 文字目安
    // degraded 経路でも summary は静的なので維持される
    expect(info.summary).toBe(
      "ふと浮かんだ「なんで?」を1タップで貯めて、落ち着いたら自分やAIと一緒に調べ、「分かったこと」を一言で残す好奇心ノートです。",
    );
  });

  it("既存集計を metrics[] に詰める", async () => {
    const info = await collectServiceInfo(db, { uptimeSec: 10 });
    expect(metric(info.metrics, "users_total")).toBe(2);
    expect(metric(info.metrics, "users_verified")).toBe(1);
    expect(metric(info.metrics, "questions_total")).toBe(2);
    expect(metric(info.metrics, "investigations_24h")).toBe(0);
    expect(metric(info.metrics, "errors_24h")).toBe(0);
    expect(metric(info.metrics, "uptime_sec")).toBe(10);
  });

  it("MAU: 30日内 active を数え、59日前のみは 0", async () => {
    const now = new Date("2026-05-30T00:00:00Z");
    const single = await makeTestDb();
    const u = randomUUID();
    const io = single as unknown as Ins;
    await io
      .insert(users)
      .values({ id: u, clerkUserId: "x", isVerified: false });
    await io.insert(questions).values({
      id: randomUUID(),
      userId: u,
      title: "old",
      createdAt: new Date("2026-04-01T00:00:00Z"),
    });
    const infoOld = await collectServiceInfo(single, { now });
    expect(metric(infoOld.metrics, "mau")).toBe(0); // 59日前のみ → 非active

    await io.insert(questions).values({
      id: randomUUID(),
      userId: u,
      title: "recent",
      createdAt: new Date("2026-05-25T00:00:00Z"),
    });
    const infoNew = await collectServiceInfo(single, { now });
    expect(metric(infoNew.metrics, "mau")).toBe(1); // 5日前 active → 1
  });

  it("同一 user が質問+調査でも MAU は distinct で 1", async () => {
    const now = new Date("2026-05-30T00:00:00Z");
    const single = await makeTestDb();
    const u = randomUUID();
    const io = single as unknown as Ins;
    await io
      .insert(users)
      .values({ id: u, clerkUserId: "one", isVerified: true });
    await io.insert(questions).values({
      id: randomUUID(),
      userId: u,
      title: "a",
      createdAt: new Date("2026-05-25T00:00:00Z"),
    });
    const info = await collectServiceInfo(single, { now });
    expect(metric(info.metrics, "mau")).toBe(1);
  });

  it("レスポンスに PII(clerk_user_id/問い文)が含まれない", async () => {
    const info = await collectServiceInfo(db, { uptimeSec: 10 });
    const json = JSON.stringify(info);
    expect(json).not.toContain("clerk");
    expect(json).not.toContain("q1");
    expect(json).not.toContain("q2");
  });

  it("集計失敗時は status=degraded（200、HUB が判定）", async () => {
    const broken = {
      select: () => {
        throw new Error("db down");
      },
    } as unknown as DB;
    const info = await collectServiceInfo(broken, {
      now: new Date("2026-05-30T00:00:00Z"),
    });
    expect(info.status).toBe("degraded");
    expect(info.metrics).toEqual([]);
  });
});

describe("handleHubServiceInfo (HUB 共通シークレット認証ルート)", () => {
  const base = { method: "GET", path: SERVICE_INFO_PATH };

  it("対象 path/method 以外は null", async () => {
    expect(
      await handleHubServiceInfo({
        ...base,
        path: "/api/other",
        authHeader: "Bearer s",
        db,
        expectedSecret: "s",
      }),
    ).toBeNull();
    expect(
      await handleHubServiceInfo({
        ...base,
        method: "POST",
        authHeader: "Bearer s",
        db,
        expectedSecret: "s",
      }),
    ).toBeNull();
  });

  it("正秘密で 200 + 現契約 body", async () => {
    const r = await handleHubServiceInfo({
      ...base,
      authHeader: "Bearer s3cret",
      db,
      expectedSecret: "s3cret",
    });
    expect(r?.status).toBe(200);
    const body = r?.body as {
      schemaVersion: number;
      summary?: string;
      metrics: Metric[];
    };
    expect(body.schemaVersion).toBe(3); // O48 v3
    expect(typeof body.summary).toBe("string"); // v3 summary が handler 経由で流れる
    expect(body.metrics.some((m) => m.key === "mau")).toBe(true);
  });

  it("秘密不一致は 401", async () => {
    const r = await handleHubServiceInfo({
      ...base,
      authHeader: "Bearer wrong",
      db,
      expectedSecret: "s3cret",
    });
    expect(r?.status).toBe(401);
  });

  it("Authorization 欠落は 401", async () => {
    const r = await handleHubServiceInfo({
      ...base,
      authHeader: undefined,
      db,
      expectedSecret: "s3cret",
    });
    expect(r?.status).toBe(401);
  });

  it("expectedSecret 未設定は常に 401（fail-safe）", async () => {
    const r = await handleHubServiceInfo({
      ...base,
      authHeader: "Bearer anything",
      db,
      expectedSecret: undefined,
    });
    expect(r?.status).toBe(401);
  });

  it("cacheMs 内は同一応答、失効で再集計", async () => {
    let t = 1000;
    const call = () =>
      handleHubServiceInfo({
        ...base,
        authHeader: "Bearer s",
        db,
        expectedSecret: "s",
        cacheMs: 60000,
        now: () => t,
      });
    const a = (await call())?.body as { generatedAt: string };
    t = 30000;
    const b = (await call())?.body as { generatedAt: string };
    expect(b.generatedAt).toBe(a.generatedAt); // キャッシュ
    t = 70000;
    const c = (await call())?.body as { generatedAt: string };
    expect(c.generatedAt).not.toBe(a.generatedAt); // 再集計
  });
});

describe("iconUrl 露出（O48 v2 favicon-projection / revise 003）", () => {
  const base = { method: "GET", path: SERVICE_INFO_PATH };

  it("baseUrl 指定で iconUrl=<baseUrl>/favicon.svg を露出", async () => {
    const info = await collectServiceInfo(db, {
      baseUrl: "https://naze-bako.givers.work",
    });
    expect(info.iconUrl).toBe("https://naze-bako.givers.work/favicon.svg");
  });

  it("baseUrl 末尾スラッシュは重複させない", async () => {
    const info = await collectServiceInfo(db, { baseUrl: "http://localhost/" });
    expect(info.iconUrl).toBe("http://localhost/favicon.svg");
  });

  it("baseUrl 未指定なら iconUrl=undefined（後方互換）", async () => {
    const info = await collectServiceInfo(db, { uptimeSec: 10 });
    expect(info.iconUrl).toBeUndefined();
  });

  it("集計失敗(degraded)でも baseUrl 指定なら iconUrl を露出（favicon は集計非依存）", async () => {
    const broken = {
      select: () => {
        throw new Error("db down");
      },
    } as unknown as DB;
    const info = await collectServiceInfo(broken, {
      now: new Date("2026-05-30T00:00:00Z"),
      baseUrl: "https://naze-bako.givers.work",
    });
    expect(info.status).toBe("degraded");
    expect(info.iconUrl).toBe("https://naze-bako.givers.work/favicon.svg");
  });

  it("handleHubServiceInfo は baseUrl を collect へ委譲し body.iconUrl を返す", async () => {
    const r = await handleHubServiceInfo({
      ...base,
      authHeader: "Bearer s",
      db,
      expectedSecret: "s",
      baseUrl: "https://naze-bako.givers.work",
    });
    expect(r?.status).toBe(200);
    const body = r?.body as { iconUrl?: string };
    expect(body.iconUrl).toBe("https://naze-bako.givers.work/favicon.svg");
  });
});
