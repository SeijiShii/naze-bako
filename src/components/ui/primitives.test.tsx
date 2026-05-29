// _shared/ui Phase2 プリミティブ: role/aria/variant/文言を jsdom で検証。
// 実描画色・レイアウトは /flow:design --review-only(headless) に委譲。
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Button } from "./button";
import { StatusChip, TagChip } from "./chip";
import { Input, Textarea } from "./input";

describe("Button", () => {
  it("U-N1: primary が既定、role=button / data-variant=primary", () => {
    render(<Button>貯める</Button>);
    const btn = screen.getByRole("button", { name: "貯める" });
    expect(btn).toHaveAttribute("data-variant", "primary");
    expect(btn).toHaveAttribute("type", "button");
  });

  it("U-N2: loading は disabled + aria-busy（二重送信防止）", async () => {
    const onClick = vi.fn();
    render(
      <Button loading onClick={onClick}>
        送信
      </Button>,
    );
    const btn = screen.getByRole("button");
    expect(btn).toBeDisabled();
    expect(btn).toHaveAttribute("aria-busy", "true");
    await userEvent.click(btn);
    expect(onClick).not.toHaveBeenCalled(); // disabled で発火しない
  });

  it("accent variant が data-variant=accent", () => {
    render(<Button variant="accent">解決済みにする</Button>);
    expect(screen.getByRole("button")).toHaveAttribute(
      "data-variant",
      "accent",
    );
  });

  it("通常クリックは発火する", async () => {
    const onClick = vi.fn();
    render(<Button onClick={onClick}>ok</Button>);
    await userEvent.click(screen.getByRole("button"));
    expect(onClick).toHaveBeenCalledOnce();
  });
});

describe("Chip", () => {
  it("U-N3: StatusChip(resolved) は「解決済み」+ data-status", () => {
    render(<StatusChip status="resolved" />);
    const chip = screen.getByText("解決済み");
    expect(chip).toHaveAttribute("data-status", "resolved");
  });

  it("StatusChip(unexplored/resolved) の文言", () => {
    const { rerender } = render(<StatusChip status="unexplored" />);
    expect(screen.getByText("未調査")).toBeInTheDocument();
    rerender(<StatusChip status="resolved" />);
    expect(screen.getByText("解決済み")).toBeInTheDocument();
  });

  it("TagChip は data-chip=tag", () => {
    render(<TagChip>宇宙</TagChip>);
    expect(screen.getByText("宇宙")).toHaveAttribute("data-chip", "tag");
  });
});

describe("Input / Textarea", () => {
  it("placeholder と入力ができる", async () => {
    render(<Input placeholder="気になったこと" aria-label="title" />);
    const input = screen.getByLabelText("title");
    await userEvent.type(input, "空はなぜ青い");
    expect(input).toHaveValue("空はなぜ青い");
  });

  it("aria-invalid を受け付ける（エラー表示）", () => {
    render(<Input aria-invalid aria-label="t" />);
    expect(screen.getByLabelText("t")).toHaveAttribute("aria-invalid", "true");
  });

  it("Textarea が複数行入力を受け付ける", async () => {
    render(<Textarea aria-label="body" />);
    const ta = screen.getByLabelText("body");
    await userEvent.type(ta, "メモ");
    expect(ta).toHaveValue("メモ");
  });
});
