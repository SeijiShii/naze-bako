// questions UI: 楽観的 reducer + CaptureSheet 検証 + QuestionList(空状態/煽りなし)。
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import type { QuestionCardVM } from '@/components/question-card';
import { CaptureSheet } from './CaptureSheet';
import { QuestionList } from './QuestionList';
import { addOptimistic, confirm, rollback, type OptimisticState } from './optimistic';

const vm = (id: string, title: string): QuestionCardVM => ({
  id,
  title,
  status: 'unexplored',
  tags: [],
  createdAt: '2026-05-27',
});

describe('optimistic reducer', () => {
  const base: OptimisticState = { items: [], pending: new Set() };
  it('addOptimistic で先頭に追加 + pending', () => {
    const s = addOptimistic(base, vm('1', 'q'));
    expect(s.items[0]?.id).toBe('1');
    expect(s.pending.has('1')).toBe(true);
  });
  it('confirm で pending 解除', () => {
    const s = confirm(addOptimistic(base, vm('1', 'q')), '1');
    expect(s.pending.has('1')).toBe(false);
    expect(s.items).toHaveLength(1);
  });
  it('rollback で楽観追加を除去（失敗時）', () => {
    const s = rollback(addOptimistic(base, vm('1', 'q')), '1');
    expect(s.items).toHaveLength(0);
  });
});

describe('CaptureSheet (SEC-002 インライン検証)', () => {
  it('タイトル入力で送信できる', async () => {
    const onSubmit = vi.fn();
    render(<CaptureSheet onSubmit={onSubmit} />);
    await userEvent.type(screen.getByLabelText('title'), '空はなぜ青い');
    await userEvent.click(screen.getByRole('button', { name: '問いを貯める' }));
    expect(onSubmit).toHaveBeenCalledWith({ title: '空はなぜ青い' });
  });
  it('空タイトルは alert を表示し送信しない', async () => {
    const onSubmit = vi.fn();
    render(<CaptureSheet onSubmit={onSubmit} />);
    await userEvent.click(screen.getByRole('button', { name: '問いを貯める' }));
    expect(screen.getByRole('alert')).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });
});

describe('QuestionList', () => {
  it('0 件は空状態(煽りなし)', () => {
    render(<QuestionList questions={[]} />);
    expect(screen.getByText('まだ問いがありません')).toBeInTheDocument();
    expect(screen.queryByText(/溜まって/)).not.toBeInTheDocument();
  });
  it('問いがあれば一覧表示', () => {
    render(<QuestionList questions={[vm('1', 'q1'), vm('2', 'q2')]} />);
    expect(screen.getByRole('heading', { level: 2, name: 'q1' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: 'q2' })).toBeInTheDocument();
  });
});
