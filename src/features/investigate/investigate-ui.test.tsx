// investigate UI: O43 Paywall(価格を CTA 前)+ AnswerView(注記/要約導線)。
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { AnswerView } from "./AnswerView";
import { Paywall } from "./Paywall";
import { InvestigatePanel } from "./InvestigatePanel";

describe("Paywall (O43 価格透明性)", () => {
  it("「100 円で 10 回」を購入ボタンより前に明示", () => {
    render(<Paywall onPurchase={vi.fn()} />);
    const price = screen.getByText(/100 円で 10 回/);
    const cta = screen.getByRole("button", { name: "追加する" });
    expect(price).toBeInTheDocument();
    // DOM 順で価格が CTA より前（O43: 後出し禁止）
    expect(
      price.compareDocumentPosition(cta) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });
  it("購入ボタンで onPurchase 発火", async () => {
    const onPurchase = vi.fn();
    render(<Paywall onPurchase={onPurchase} />);
    await userEvent.click(screen.getByRole("button", { name: "追加する" }));
    expect(onPurchase).toHaveBeenCalled();
  });
});

describe("AnswerView (注記 + 要約導線)", () => {
  it("回答 + 概説注記 + 検索ヒント + 要約入力", async () => {
    const onSummarize = vi.fn();
    render(
      <AnswerView
        response="レイリー散乱です"
        searchHints={["レイリー散乱"]}
        onSummarize={onSummarize}
      />,
    );
    expect(screen.getByText("レイリー散乱です")).toBeInTheDocument();
    expect(screen.getByText(/確認のヒント/)).toBeInTheDocument();
    expect(screen.getByText(/概説です/)).toBeInTheDocument();
    await userEvent.type(screen.getByLabelText("user_summary"), "わかった");
    await userEvent.click(screen.getByRole("button", { name: "まとめを残す" }));
    expect(onSummarize).toHaveBeenCalledWith("わかった");
  });

  it("summaryDraft があれば要約欄に prefill される（編集可）", () => {
    render(
      <AnswerView
        response="解説"
        searchHints={[]}
        summaryDraft="短い下書き"
        onSummarize={vi.fn()}
      />,
    );
    expect(screen.getByLabelText("user_summary")).toHaveValue("短い下書き");
  });
});

describe("InvestigatePanel: AIを使わずにまとめる", () => {
  const baseProps = {
    questionTitle: "なぜ空は青い",
    onInvestigate: vi.fn(),
    onPurchase: vi.fn(),
    onSummarize: vi.fn(),
  };

  it("ボタンで入力欄が開き、書いて保存すると onMemo にテキストを渡す", async () => {
    const onMemo = vi.fn();
    render(<InvestigatePanel {...baseProps} onMemo={onMemo} />);
    expect(screen.queryByLabelText("self_memo")).toBeNull(); // idle では未表示
    await userEvent.click(
      screen.getByRole("button", { name: "AIを使わずにまとめる" }),
    );
    await userEvent.type(screen.getByLabelText("self_memo"), "自分の理解");
    await userEvent.click(screen.getByRole("button", { name: "まとめを残す" }));
    expect(onMemo).toHaveBeenCalledWith("自分の理解");
  });
});

describe("InvestigatePanel: 解決済みビュー", () => {
  const resolvedProps = {
    questionTitle: "なぜ空は青い",
    status: "resolved" as const,
    resolutionNote: "光の散乱で青が強く届くから",
    onInvestigate: vi.fn(async () => ({
      ok: false as const,
      reason: "paywall" as const,
    })),
    onMemo: vi.fn(),
    onPurchase: vi.fn(),
    onSummarize: vi.fn(),
  };

  it("R1: まとめノートと編集メニューを表示（調査開始 UI は出ない）", () => {
    render(<InvestigatePanel {...resolvedProps} />);
    expect(screen.getByText("まとめノート")).toBeInTheDocument();
    expect(screen.getByText("光の散乱で青が強く届くから")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "もう1回AIに聞く" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "まとめを書き換える" }),
    ).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "AI に聞く" })).toBeNull();
  });

  it("R2: 書き換えは現ノートを prefill し、編集後 onSummarize に渡す", async () => {
    const onSummarize = vi.fn();
    render(<InvestigatePanel {...resolvedProps} onSummarize={onSummarize} />);
    await userEvent.click(
      screen.getByRole("button", { name: "まとめを書き換える" }),
    );
    const ta = screen.getByLabelText("self_memo");
    expect(ta).toHaveValue("光の散乱で青が強く届くから"); // prefill
    await userEvent.type(ta, "（加筆）");
    await userEvent.click(screen.getByRole("button", { name: "まとめを残す" }));
    expect(onSummarize).toHaveBeenCalledWith(
      "光の散乱で青が強く届くから（加筆）",
    );
  });

  it("R3: もう1回AIに聞くで onInvestigate を呼ぶ", async () => {
    const onInvestigate = vi.fn(async () => ({
      ok: false as const,
      reason: "paywall" as const,
    }));
    render(
      <InvestigatePanel {...resolvedProps} onInvestigate={onInvestigate} />,
    );
    await userEvent.click(
      screen.getByRole("button", { name: "もう1回AIに聞く" }),
    );
    expect(onInvestigate).toHaveBeenCalled();
  });

  it("R4: 未調査は従来の調査開始 UI（resolved ビューは出ない）", () => {
    render(<InvestigatePanel {...resolvedProps} status="unexplored" />);
    expect(screen.queryByText("まとめノート")).toBeNull();
    expect(
      screen.getByRole("button", { name: "AI に聞く" }),
    ).toBeInTheDocument();
  });
});
