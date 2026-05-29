import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ReflectionDashboard } from "./ReflectionDashboard";
import type { ReflectionSummary } from "./api";

const summary = (over: Partial<ReflectionSummary> = {}): ReflectionSummary => ({
  period: "month",
  totals: { posted: 3, resolved: 1, unexplored: 2 },
  resolveRate: 1 / 3,
  themes: [{ tag: "宇宙", count: 2 }],
  timeline: [{ bucket: "2026-05", count: 3 }],
  ...over,
});

describe("ReflectionDashboard (穏やか・煽らない)", () => {
  it("集計を表示（今月の問い/テーマ/好奇心の地図）", () => {
    render(<ReflectionDashboard summary={summary()} />);
    expect(
      screen.getByRole("heading", { name: "今月の問い" }),
    ).toBeInTheDocument();
    expect(screen.getByText("よく疑問に思うテーマ")).toBeInTheDocument();
    expect(screen.getByText("好奇心の地図")).toBeInTheDocument();
    expect(screen.getByText("宇宙")).toBeInTheDocument();
  });
  it("0 件は咎めない空状態（煽りなし）", () => {
    render(
      <ReflectionDashboard
        summary={summary({
          totals: { posted: 0, resolved: 0, unexplored: 0 },
          themes: [],
          timeline: [],
        })}
      />,
    );
    expect(
      screen.getByText(/まだ振り返るものがありません/),
    ).toBeInTheDocument();
    expect(
      screen.queryByText(/ランキング|他の人|溜まって/),
    ).not.toBeInTheDocument();
  });
});
