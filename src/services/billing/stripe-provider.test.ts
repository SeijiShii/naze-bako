// 実 StripeProvider.verifyWebhook の分岐テスト（C20260612-001 リグレッション）。
// 署名は stripe.webhooks.generateTestHeaderString でオフライン生成（実 API 呼び出しなし）。
// 「署名不正(400)」と「署名 valid だが自サービス無関係(200 ack)」の分離を固定する。
import { randomUUID } from "node:crypto";
import { eq } from "drizzle-orm";
import Stripe from "stripe";
import { beforeEach, describe, expect, it } from "vitest";
import type { DB } from "@/db/client";
import { pdfPurchases, users } from "@/db/schema";
import { makeTestDb } from "@/test/pglite";
import { StripeProvider } from "./stripe-provider";
import { handleWebhook, WebhookSignatureError } from "./webhook";

const SECRET = "whsec_test_C20260612001";
const stripe = new Stripe("sk_test_dummy");
const provider = new StripeProvider("sk_test_dummy", SECRET);

/** 指定 payload を webhookSecret で正しく署名したヘッダを返す（オフライン）。 */
function sign(payload: string): string {
  return stripe.webhooks.generateTestHeaderString({ payload, secret: SECRET });
}

function checkoutPayload(metadata: Record<string, string>, extra?: object): string {
  return JSON.stringify({
    id: "evt_test",
    type: "checkout.session.completed",
    data: {
      object: {
        id: "cs_test",
        metadata,
        payment_intent: "pi_test",
        amount_total: 100,
        ...extra,
      },
    },
  });
}

describe("StripeProvider.verifyWebhook: 署名不正 vs 無関係イベントの分離 (C20260612-001)", () => {
  it("RT-01: 署名 valid + metadata.kind なし(他サービスの Checkout) → irrelevant", () => {
    const payload = checkoutPayload({ ownerId: "user_other_service" });
    const r = provider.verifyWebhook(payload, sign(payload));
    expect(r.status).toBe("irrelevant");
  });

  it("RT-02: 署名 valid + 対象外 event type → irrelevant", () => {
    const payload = JSON.stringify({
      id: "evt_pi",
      type: "payment_intent.succeeded",
      data: { object: { id: "pi_x" } },
    });
    const r = provider.verifyWebhook(payload, sign(payload));
    expect(r.status).toBe("irrelevant");
  });

  it("RT-03: 署名不正(改竄 body) → invalid_signature", () => {
    const payload = checkoutPayload({ kind: "ai_credit", userId: "u1" });
    const header = sign(payload);
    const tampered = checkoutPayload({ kind: "ai_credit", userId: "ATTACKER" });
    const r = provider.verifyWebhook(tampered, header);
    expect(r.status).toBe("invalid_signature");
  });

  it("RT-04: 署名ヘッダ欠落 → invalid_signature", () => {
    const payload = checkoutPayload({ kind: "ai_credit", userId: "u1" });
    const r = provider.verifyWebhook(payload, undefined);
    expect(r.status).toBe("invalid_signature");
  });

  it("RT-05: 署名 valid + kind=ai_credit → ok + event 復元", () => {
    const payload = checkoutPayload({ kind: "ai_credit", userId: "u1" });
    const r = provider.verifyWebhook(payload, sign(payload));
    expect(r.status).toBe("ok");
    if (r.status === "ok") {
      expect(r.event.kind).toBe("ai_credit");
      expect(r.event.userId).toBe("u1");
      expect(r.event.stripePaymentId).toBe("pi_test");
      expect(r.event.amount).toBe(100);
    }
  });

  it("RT-11: 署名 valid + metadata 空 → irrelevant (例外を投げない)", () => {
    const payload = checkoutPayload({});
    const r = provider.verifyWebhook(payload, sign(payload));
    expect(r.status).toBe("irrelevant");
  });

  it("RT-12: 署名 valid + 廃止済 kind(donation) → irrelevant", () => {
    const payload = checkoutPayload({ kind: "donation" });
    const r = provider.verifyWebhook(payload, sign(payload));
    expect(r.status).toBe("irrelevant");
  });
});

describe("handleWebhook 統合: 無関係イベントは 200 ack、署名不正は 400 (C20260612-001)", () => {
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

  it("RT-06: 署名 valid な無関係イベント → throw せず handled:false (200 相当)", async () => {
    const payload = checkoutPayload({ ownerId: "user_other_service" });
    const res = await handleWebhook(db, provider, payload, sign(payload));
    expect(res.handled).toBe(false);
  });

  it("RT-07: 署名不正 → WebhookSignatureError (400)", async () => {
    const payload = checkoutPayload({ kind: "ai_credit", userId: U });
    await expect(
      handleWebhook(db, provider, payload, "t=1,v1=deadbeef"),
    ).rejects.toBeInstanceOf(WebhookSignatureError);
  });

  it("RT-08: 署名 valid + ai_credit → 付与される", async () => {
    const payload = checkoutPayload({ kind: "ai_credit", userId: U });
    const res = await handleWebhook(db, provider, payload, sign(payload));
    expect(res.handled).toBe(true);
    const { creditsRepo } = await import("@/db/repositories/credits");
    expect(await creditsRepo(db).remainingTotal(U)).toBe(10);
  });

  it("RT-10: 署名 valid + pdf → pdf_purchase 記録", async () => {
    const payload = checkoutPayload({ kind: "pdf", userId: U });
    await handleWebhook(db, provider, payload, sign(payload));
    const d = db as unknown as { select: (...a: unknown[]) => any }; // eslint-disable-line @typescript-eslint/no-explicit-any
    const rows = await d
      .select()
      .from(pdfPurchases)
      .where(eq(pdfPurchases.userId, U));
    expect(rows).toHaveLength(1);
  });
});
