// 同意ゲート + 公開ゲート（_shared/legal）。
// - 同意ゲート: 課金/サインアップ前に利用規約+プラポリ(+課金時 特商法)の同意を必須化。
// - 公開ゲート: 特商法表記が未整備なら有料機能(ai_credit/pdf)を出さない（論点-BILL-003）。

export type ConsentKind = "terms" | "privacy" | "tokushoho";

/** その操作に必要な同意項目。課金は特商法も必須。 */
export function requiredConsents(forPaidPurchase: boolean): ConsentKind[] {
  return forPaidPurchase
    ? ["terms", "privacy", "tokushoho"]
    : ["terms", "privacy"];
}

/** 必要な同意がすべて取得済みか。 */
export function hasAllConsents(
  given: ReadonlySet<ConsentKind>,
  forPaidPurchase: boolean,
): boolean {
  return requiredConsents(forPaidPurchase).every((c) => given.has(c));
}

/**
 * 公開ゲート: 有料機能(ai_credit/pdf)を出してよいか。
 * 特商法表記が整備済み(env LEGAL_TOKUSHOHO_READY=1)のときのみ true。
 */
export function paidFeaturesEnabled(
  env: Record<string, string | undefined> = process.env,
): boolean {
  return env.LEGAL_TOKUSHOHO_READY === "1";
}
