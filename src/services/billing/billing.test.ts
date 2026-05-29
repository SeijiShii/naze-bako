// _shared/billing: 消費順(無料枠→クレジット)/ webhook 冪等 / 署名検証 / checkout。
// PaymentProvider mock + pglite（実 Stripe なし=no-key、実課金は release）。
import { randomUUID } from "node:crypto";
import { eq } from "drizzle-orm";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { DB } from "@/db/client";
import { pdfPurchases, users } from "@/db/schema";
import { createCheckout } from "./checkout";
import type { PaymentProvider, WebhookEvent } from "./payment-provider";
import {
  consumeForInvestigation,
  getQuota,
  PaymentRequiredError,
} from "./quota";
import { handleWebhook, WebhookSignatureError } from "./webhook";
import { makeTestDb } from "@/test/pglite";

let db: DB;
const U = randomUUID();
beforeEach(async () => {
  db = await makeTestDb();
  await (
    db as unknown as {
      insert: (t: unknown) => { values: (v: unknown) => Promise<unknown> };
    }
  )
    .insert(users)
    .values({ id: U, clerkUserId: "c_u", isVerified: true });
});

const provider = (event: WebhookEvent | null): PaymentProvider => ({
  createCheckout: vi.fn(async () => ({
    checkoutUrl: "https://stripe.test/cs_1",
    sessionId: "cs_1",
  })),
  verifyWebhook: (_raw, sig) =>
    sig === "bad" || sig === undefined ? null : event,
});

describe("quota: 消費順 無料枠→クレジット (R3, 超過売りなし)", () => {
  it("検証済は月20の無料枠を消費", async () => {
    const r = await consumeForInvestigation(db, U, true);
    expect(r.source).toBe("free");
    const q = await getQuota(db, U, true);
    expect(q.freeUsed).toBe(1);
    expect(q.freeRemaining).toBe(19);
  });

  it("無料枠 0 + クレジットありなら credit を消費", async () => {
    // 無料枠を使い切る（匿名 lifetime=5 で短く）
    for (let i = 0; i < 5; i++) await consumeForInvestigation(db, U, false);
    await expect(consumeForInvestigation(db, U, false)).rejects.toBeInstanceOf(
      PaymentRequiredError,
    );
    // クレジット付与 → credit から消費
    const { creditsRepo } = await import("@/db/repositories/credits");
    await creditsRepo(db).grant(U, "pi_1", 10);
    const r = await consumeForInvestigation(db, U, false);
    expect(r.source).toBe("credit");
    expect(r.remaining).toBe(9);
  });

  it("無料0+クレジット0 は 402", async () => {
    for (let i = 0; i < 5; i++) await consumeForInvestigation(db, U, false);
    await expect(consumeForInvestigation(db, U, false)).rejects.toBeInstanceOf(
      PaymentRequiredError,
    );
  });
});

describe("webhook: 署名検証 + 冪等", () => {
  it("署名不正は 400", async () => {
    await expect(
      handleWebhook(db, provider(null), "{}", "bad"),
    ).rejects.toBeInstanceOf(WebhookSignatureError);
  });

  it("ai_credit: 付与され、二重 webhook は冪等", async () => {
    const ev: WebhookEvent = {
      type: "checkout.completed",
      kind: "ai_credit",
      stripePaymentId: "pi_c",
      userId: U,
      amount: 100,
    };
    await handleWebhook(db, provider(ev), "{}", "ok");
    await handleWebhook(db, provider(ev), "{}", "ok"); // 二重
    const { creditsRepo } = await import("@/db/repositories/credits");
    expect(await creditsRepo(db).remainingTotal(U)).toBe(10); // 二重付与されない
  });

  it("pdf: pdf_purchase 記録、二重は冪等", async () => {
    const ev: WebhookEvent = {
      type: "checkout.completed",
      kind: "pdf",
      stripePaymentId: "pi_p",
      userId: U,
      amount: 100,
    };
    await handleWebhook(db, provider(ev), "{}", "ok");
    await handleWebhook(db, provider(ev), "{}", "ok");
    const d = db as unknown as { select: (...a: unknown[]) => any }; // eslint-disable-line @typescript-eslint/no-explicit-any
    const rows = await d
      .select()
      .from(pdfPurchases)
      .where(eq(pdfPurchases.userId, U));
    expect(rows).toHaveLength(1);
  });

  it("未知 kind は無視（donation 廃止後）", async () => {
    const ev = {
      type: "checkout.completed",
      kind: "donation",
      stripePaymentId: "pi_d",
      userId: null,
      amount: 100,
    } as unknown as WebhookEvent;
    const res = await handleWebhook(db, provider(ev), "{}", "ok");
    expect(res.handled).toBe(false);
  });
});

describe("checkout", () => {
  it("ai_credit/pdf は userId 必須、付与で成功", async () => {
    await expect(
      createCheckout(provider(null), {
        kind: "ai_credit",
        successUrl: "s",
        cancelUrl: "c",
      }),
    ).rejects.toThrow();
    const r = await createCheckout(provider(null), {
      kind: "pdf",
      userId: "u1",
      successUrl: "s",
      cancelUrl: "c",
    });
    expect(r.checkoutUrl).toContain("stripe");
  });
});
