// _shared/auth: 段階的認証 O22 + SEC-001 userId 出所 + データ引き継ぎ。
// AuthProvider は mock 注入（実 Clerk なし）、DB は pglite。
import { randomUUID } from "node:crypto";
import { eq } from "drizzle-orm";
import { beforeEach, describe, expect, it } from "vitest";
import type { DB } from "@/db/client";
import { ownedRepo } from "@/db/owned-repo";
import { questions, users } from "@/db/schema";
import type { AuthProvider, VerifiedSession } from "./auth-provider";
import { linkAnonymousToAccount } from "./link-account";
import { getAuthContext, requireUser, UnauthorizedError } from "./require-user";
import { resolveUser } from "./user-resolver";
import { makeTestDb } from "@/test/pglite";

let db: DB;
beforeEach(async () => {
  db = await makeTestDb();
});

const provider = (session: VerifiedSession | null): AuthProvider => ({
  verify: async (token) =>
    token === "invalid" || token === undefined ? null : session,
});

describe("resolveUser (subject → users.id, 遅延作成)", () => {
  it("U-N1: 未存在 subject で users 行を作成", async () => {
    const u = await resolveUser(db, {
      clerkUserId: "sub_a",
      isVerified: false,
    });
    expect(u.clerkUserId).toBe("sub_a");
    expect(u.isVerified).toBe(false);
  });
  it("U-N2: 既存 subject は同じ行を返す", async () => {
    const first = await resolveUser(db, {
      clerkUserId: "sub_a",
      isVerified: false,
    });
    const again = await resolveUser(db, {
      clerkUserId: "sub_a",
      isVerified: false,
    });
    expect(again.id).toBe(first.id);
  });
  it("検証状態の昇格を反映（匿名→検証済）", async () => {
    const anon = await resolveUser(db, {
      clerkUserId: "sub_a",
      isVerified: false,
    });
    const promoted = await resolveUser(db, {
      clerkUserId: "sub_a",
      isVerified: true,
    });
    expect(promoted.id).toBe(anon.id);
    expect(promoted.isVerified).toBe(true);
  });
  it("U-RACE: 同一 subject の並行 lazy-create が unique 違反で 500 にならず同一行へ収束", async () => {
    // SPA がロード時に複数 API を並列で投げる状況を再現（本番で /api/quota /api/questions 同時 500 を起こしたバグ）。
    const results = await Promise.all(
      Array.from({ length: 5 }, () =>
        resolveUser(db, { clerkUserId: "race_sub", isVerified: false }),
      ),
    );
    const ids = new Set(results.map((r) => r.id));
    expect(ids.size).toBe(1); // 全リクエストが同一行に収束（重複作成・例外なし）
  });
});

describe("getAuthContext / requireUser (SEC-001 userId 出所)", () => {
  it("U-N3: 匿名セッション → isAnonymous=true, userId あり", async () => {
    const ctx = await getAuthContext(
      db,
      provider({ clerkUserId: "anon", isVerified: false }),
      "t",
    );
    expect(ctx?.isAnonymous).toBe(true);
    expect(ctx?.userId).toBeTruthy();
  });
  it("U-N4: 検証済セッション → isVerified=true", async () => {
    const ctx = await getAuthContext(
      db,
      provider({ clerkUserId: "acc", isVerified: true }),
      "t",
    );
    expect(ctx?.isVerified).toBe(true);
    expect(ctx?.isAnonymous).toBe(false);
  });
  it("U-E1: 無効セッションは requireUser で 401", async () => {
    await expect(
      requireUser(db, provider(null), "invalid"),
    ).rejects.toBeInstanceOf(UnauthorizedError);
  });
  it("U-E2: userId は解決 subject 由来（ボディ user_id を信頼しない）", async () => {
    // getAuthContext は token のみを入力にする = ボディ user_id が混入する経路がない
    const ctx = await requireUser(
      db,
      provider({ clerkUserId: "acc", isVerified: true }),
      "t",
    );
    const resolved = await resolveUser(db, {
      clerkUserId: "acc",
      isVerified: true,
    });
    expect(ctx.userId).toBe(resolved.id);
  });
});

describe("linkAnonymousToAccount (O22 データ引き継ぎ, 案A 昇格)", () => {
  it("U-N5: 匿名を昇格し、子データ(questions)が保持される", async () => {
    const anon = await resolveUser(db, {
      clerkUserId: "anon_x",
      isVerified: false,
    });
    const repo = ownedRepo(db, questions);
    await repo.insert(anon.id, { id: randomUUID(), title: "ゲストの問い" });

    const result = await linkAnonymousToAccount(db, anon.id, "account_y");
    expect(result.mergedUserId).toBe(anon.id);
    expect(result.alreadyLinked).toBe(false);

    // 同じ users.id を維持 → 子データ(user_id 不変)が保持される
    const stillOwned = await repo.findMany(anon.id);
    expect(stillOwned).toHaveLength(1);
    expect(stillOwned[0]?.title).toBe("ゲストの問い");

    // 行は検証済 + clerk_user_id 差し替え
    const d = db as unknown as { select: (...a: unknown[]) => any }; // eslint-disable-line @typescript-eslint/no-explicit-any
    const row = (
      await d.select().from(users).where(eq(users.id, anon.id)).limit(1)
    )[0];
    expect(row.isVerified).toBe(true);
    expect(row.clerkUserId).toBe("account_y");
  });

  it("U-E5: 二重リンクは冪等（alreadyLinked=true）", async () => {
    const anon = await resolveUser(db, {
      clerkUserId: "anon_z",
      isVerified: false,
    });
    await linkAnonymousToAccount(db, anon.id, "acc_z");
    const second = await linkAnonymousToAccount(db, anon.id, "acc_z");
    expect(second.alreadyLinked).toBe(true);
  });
});
