// _shared/legal: 法務コンテンツ + 同意ゲート + 公開ゲート。
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { ConsentGate } from "@/components/legal/consent-gate";
import { LegalFooter } from "@/components/legal/legal-footer";
import { PRIVACY, TERMS, TOKUSHOHO } from "./content";
import { hasAllConsents, paidFeaturesEnabled, requiredConsents } from "./gate";

describe("法務コンテンツ（必須条項）", () => {
  it("プラポリに第三者提供・AI が含まれる", () => {
    expect(PRIVACY.body).toContain("第三者");
    expect(PRIVACY.body).toContain("AI");
  });
  it("利用規約に AI 免責(概説)が含まれる", () => {
    expect(TERMS.body).toContain("概説");
  });
  it("特商法に価格・返金原則不可が含まれ、販売者情報が確定済", () => {
    expect(TOKUSHOHO.body).toContain("100 円");
    expect(TOKUSHOHO.body).toContain("返金は原則不可");
    expect(TOKUSHOHO.body).toContain("四伊清司"); // 販売事業者名
    expect(TOKUSHOHO.body).toContain("quadii.shii@gmail.com"); // 連絡先
    expect(TOKUSHOHO.body).toContain("請求があれば遅滞なく開示"); // 所在地・電話は請求時開示
    expect(TOKUSHOHO.needsOperatorInfo).toBe(false);
  });
});

describe("同意ゲート (gate.ts)", () => {
  it("課金時は特商法も必須", () => {
    expect(requiredConsents(true)).toContain("tokushoho");
    expect(requiredConsents(false)).not.toContain("tokushoho");
  });
  it("hasAllConsents", () => {
    expect(hasAllConsents(new Set(["terms", "privacy"]), false)).toBe(true);
    expect(hasAllConsents(new Set(["terms", "privacy"]), true)).toBe(false); // tokushoho 不足
    expect(
      hasAllConsents(new Set(["terms", "privacy", "tokushoho"]), true),
    ).toBe(true);
  });
});

describe("公開ゲート (paidFeaturesEnabled)", () => {
  it("特商法未整備(env なし)では有料機能を出さない", () => {
    expect(paidFeaturesEnabled({})).toBe(false);
    expect(paidFeaturesEnabled({ LEGAL_TOKUSHOHO_READY: "1" })).toBe(true);
  });
});

describe("ConsentGate コンポーネント", () => {
  it("未同意なら子をブロックし同意 UI を表示", () => {
    render(
      <ConsentGate forPaidPurchase>
        <button>購入する</button>
      </ConsentGate>,
    );
    expect(
      screen.getByRole("group", { name: "同意の確認" }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "購入する" }),
    ).not.toBeInTheDocument();
  });
  it("全同意済みなら子を表示", () => {
    render(
      <ConsentGate
        forPaidPurchase
        initialConsents={new Set(["terms", "privacy", "tokushoho"])}
      >
        <button>購入する</button>
      </ConsentGate>,
    );
    expect(
      screen.getByRole("button", { name: "購入する" }),
    ).toBeInTheDocument();
  });
  it("チェックで同意が揃うと子が表示される", async () => {
    render(
      <ConsentGate forPaidPurchase={false}>
        <button>続ける</button>
      </ConsentGate>,
    );
    await userEvent.click(screen.getByRole("checkbox", { name: /利用規約/ }));
    await userEvent.click(
      screen.getByRole("checkbox", { name: /プライバシー/ }),
    );
    expect(screen.getByRole("button", { name: "続ける" })).toBeInTheDocument();
  });
});

describe("LegalFooter", () => {
  it("3 法務ページへのリンク", () => {
    render(<LegalFooter />);
    expect(
      screen.getByRole("link", { name: "プライバシーポリシー" }),
    ).toHaveAttribute("href", PRIVACY.path);
    expect(screen.getByRole("link", { name: "利用規約" })).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "特定商取引法に基づく表記" }),
    ).toBeInTheDocument();
  });

  it("O62: showcase(givers.work) への back-link を出す", () => {
    render(<LegalFooter />);
    const link = screen.getByRole("link", { name: "ほかのアプリ" });
    expect(link).toHaveAttribute("href", "https://givers.work");
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", expect.stringContaining("noopener"));
  });
});
