import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { FeedbackWidget } from "./feedback-widget";

afterEach(() => vi.useRealTimers());

describe("FeedbackWidget (UC7, 控えめ)", () => {
  it("既定は控えめなトリガのみ（常時主張しない）", () => {
    render(<FeedbackWidget onSubmit={vi.fn()} />);
    expect(
      screen.getByRole("button", { name: "フィードバック" }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("group", { name: "フィードバック" }),
    ).not.toBeInTheDocument();
  });

  it("展開して 👍 で reaction 送信 → ありがとう", async () => {
    const onSubmit = vi.fn();
    render(<FeedbackWidget onSubmit={onSubmit} />);
    await userEvent.click(
      screen.getByRole("button", { name: "フィードバック" }),
    );
    await userEvent.click(screen.getByRole("button", { name: "よかった" }));
    expect(onSubmit).toHaveBeenCalledWith({ type: "reaction", value: "up" });
    expect(screen.getByText("ありがとうございます。")).toBeInTheDocument();
  });

  it("bug テキストを入力して送信", async () => {
    const onSubmit = vi.fn();
    render(<FeedbackWidget onSubmit={onSubmit} />);
    await userEvent.click(
      screen.getByRole("button", { name: "フィードバック" }),
    );
    await userEvent.type(screen.getByLabelText("bug"), "落ちた");
    await userEvent.click(screen.getByRole("button", { name: "送る" }));
    expect(onSubmit).toHaveBeenCalledWith({ type: "bug", text: "落ちた" });
  });

  it("閉じるでトリガに戻る（claim C20260529-001 #1）", async () => {
    render(<FeedbackWidget onSubmit={vi.fn()} />);
    await userEvent.click(
      screen.getByRole("button", { name: "フィードバック" }),
    );
    expect(
      screen.getByRole("group", { name: "フィードバック" }),
    ).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "閉じる" }));
    expect(
      screen.queryByRole("group", { name: "フィードバック" }),
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "フィードバック" }),
    ).toBeInTheDocument();
  });

  it("お礼は一過性で自動収納（claim C20260529-001 #2）", () => {
    vi.useFakeTimers();
    render(<FeedbackWidget onSubmit={vi.fn()} />);
    fireEvent.click(screen.getByRole("button", { name: "フィードバック" }));
    fireEvent.click(screen.getByRole("button", { name: "よかった" }));
    expect(screen.getByText("ありがとうございます。")).toBeInTheDocument();
    act(() => vi.advanceTimersByTime(2000));
    expect(
      screen.queryByText("ありがとうございます。"),
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "フィードバック" }),
    ).toBeInTheDocument();
  });
});
