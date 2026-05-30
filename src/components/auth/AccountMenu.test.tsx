// AccountMenu: サインアウト(非破壊) と 連携解除＝全削除(2段階確認・破壊) の UI 分離を検証。
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { AccountMenu } from './AccountMenu';
import { messages } from '@/lib/messages';

const t = messages.account;

describe('AccountMenu (導線分離)', () => {
  it('サインアウトは 1 タップで onSignOut を呼ぶ（非破壊・確認なし）', async () => {
    const onSignOut = vi.fn();
    const onUnlink = vi.fn();
    render(<AccountMenu onSignOut={onSignOut} onUnlink={onUnlink} />);
    await userEvent.click(screen.getByRole('button', { name: t.signOutCta }));
    expect(onSignOut).toHaveBeenCalledOnce();
    expect(onUnlink).not.toHaveBeenCalled();
  });

  it('連携解除は 2 段階確認（CTA → 確認）でないと onUnlink を呼ばない', async () => {
    const onSignOut = vi.fn();
    const onUnlink = vi.fn();
    render(<AccountMenu onSignOut={onSignOut} onUnlink={onUnlink} />);
    // 1 段階目: 確認ボタンはまだ表示されていない
    expect(screen.queryByRole('button', { name: t.unlinkConfirm })).toBeNull();
    await userEvent.click(screen.getByRole('button', { name: t.unlinkCta }));
    expect(onUnlink).not.toHaveBeenCalled(); // CTA だけでは削除しない
    // 2 段階目: 確認で初めて onUnlink
    await userEvent.click(screen.getByRole('button', { name: t.unlinkConfirm }));
    expect(onUnlink).toHaveBeenCalledOnce();
    expect(onSignOut).not.toHaveBeenCalled();
  });

  it('「取り消せません」の警告文を表示する', () => {
    render(<AccountMenu onSignOut={vi.fn()} onUnlink={vi.fn()} />);
    expect(screen.getByText(t.unlinkWarning)).toBeTruthy();
  });
});
