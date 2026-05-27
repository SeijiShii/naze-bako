// _shared/ui Phase3 複合: 問い主役階層 / O41 入口理解 / O45 進捗 / 空状態(咎めない) を jsdom 検証。
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { AiProgress } from './ai-progress';
import { AppShell } from './app-shell';
import { CaptureFab } from './capture-fab';
import { EmptyState } from './empty-state';
import { InfoButton } from './info-button';
import { QuestionCard } from './question-card';

describe('QuestionCard (問いが主役)', () => {
  const vm = {
    id: 'q1',
    title: 'なんで空は青い?',
    status: 'unexplored' as const,
    tags: ['宇宙', '光'],
    createdAt: '2026-05-27',
  };
  it('L2-1: 問い文が heading(h2)として表示される', () => {
    render(<QuestionCard question={vm} />);
    const heading = screen.getByRole('heading', { level: 2, name: 'なんで空は青い?' });
    expect(heading).toBeInTheDocument();
  });
  it('ステータスチップとタグが表示される', () => {
    render(<QuestionCard question={vm} />);
    expect(screen.getByText('未調査')).toBeInTheDocument();
    expect(screen.getByText('宇宙')).toBeInTheDocument();
    expect(screen.getByText('光')).toBeInTheDocument();
  });
  it('onOpen が id 付きで発火', async () => {
    const onOpen = vi.fn();
    render(<QuestionCard question={vm} onOpen={onOpen} />);
    await userEvent.click(screen.getByRole('heading', { level: 2 }));
    expect(onOpen).toHaveBeenCalledWith('q1');
  });
});

describe('InfoButton (O41 入口の「これは何?」)', () => {
  it('aria-label「これは何?」、クリックで dialog 表示', async () => {
    render(<InfoButton />);
    const btn = screen.getByRole('button', { name: 'これは何?' });
    expect(btn).toHaveAttribute('aria-haspopup', 'dialog');
    await userEvent.click(btn);
    const dialog = screen.getByRole('dialog', { name: 'これは何?' });
    expect(dialog).toBeInTheDocument();
    // concept 由来のリード文（初見者がサービスの正体を理解できる）
    expect(screen.getByText(/好奇心のノート/)).toBeInTheDocument();
  });
});

describe('AiProgress (O45 進捗体験)', () => {
  it('phase に応じた段階文言（嘘進捗でない）+ role=status', () => {
    const { rerender } = render(<AiProgress phase="reading" />);
    const status = screen.getByRole('status');
    expect(status).toHaveAttribute('data-phase', 'reading');
    expect(screen.getByText('問いを読み解いています…')).toBeInTheDocument();
    rerender(<AiProgress phase="summarizing" />);
    expect(screen.getByText('やさしくまとめています…')).toBeInTheDocument();
  });
});

describe('EmptyState (咎めない空状態)', () => {
  it('咎めない文言 + 投稿への軽い誘い', async () => {
    const onCapture = vi.fn();
    render(<EmptyState onCapture={onCapture} />);
    expect(screen.getByText('まだ問いがありません')).toBeInTheDocument();
    expect(screen.getByText('気になったこと、ひとつ貯めてみますか?')).toBeInTheDocument();
    // 「溜まってます」等の煽り表現がない
    expect(screen.queryByText(/溜まって/)).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: '問いを貯める' }));
    expect(onCapture).toHaveBeenCalled();
  });
});

describe('CaptureFab', () => {
  it('aria-label「問いを貯める」、クリック発火', async () => {
    const onClick = vi.fn();
    render(<CaptureFab onClick={onClick} />);
    await userEvent.click(screen.getByRole('button', { name: '問いを貯める' }));
    expect(onClick).toHaveBeenCalled();
  });
});

describe('AppShell', () => {
  it('タイトルと InfoButton を備える', () => {
    render(
      <AppShell>
        <p>本文</p>
      </AppShell>,
    );
    expect(screen.getByRole('heading', { level: 1, name: 'なんで?の貯金箱' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'これは何?' })).toBeInTheDocument();
    expect(screen.getByText('本文')).toBeInTheDocument();
  });
});
