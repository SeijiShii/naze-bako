import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { FeedbackWidget } from './feedback-widget';

describe('FeedbackWidget (UC7, 控えめ)', () => {
  it('既定は控えめなトリガのみ（常時主張しない）', () => {
    render(<FeedbackWidget onSubmit={vi.fn()} />);
    expect(screen.getByRole('button', { name: 'フィードバック' })).toBeInTheDocument();
    expect(screen.queryByRole('group', { name: 'フィードバック' })).not.toBeInTheDocument();
  });

  it('展開して 👍 で reaction 送信 → ありがとう', async () => {
    const onSubmit = vi.fn();
    render(<FeedbackWidget onSubmit={onSubmit} />);
    await userEvent.click(screen.getByRole('button', { name: 'フィードバック' }));
    await userEvent.click(screen.getByRole('button', { name: 'よかった' }));
    expect(onSubmit).toHaveBeenCalledWith({ type: 'reaction', value: 'up' });
    expect(screen.getByText('ありがとうございます。')).toBeInTheDocument();
  });

  it('bug テキストを入力して送信', async () => {
    const onSubmit = vi.fn();
    render(<FeedbackWidget onSubmit={onSubmit} />);
    await userEvent.click(screen.getByRole('button', { name: 'フィードバック' }));
    await userEvent.type(screen.getByLabelText('bug'), '落ちた');
    await userEvent.click(screen.getByRole('button', { name: '送る' }));
    expect(onSubmit).toHaveBeenCalledWith({ type: 'bug', text: '落ちた' });
  });
});
