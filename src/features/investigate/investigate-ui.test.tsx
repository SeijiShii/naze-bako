// investigate UI: O43 Paywall(価格を CTA 前)+ AnswerView(注記/要約導線)。
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { AnswerView } from './AnswerView';
import { Paywall } from './Paywall';

describe('Paywall (O43 価格透明性)', () => {
  it('「100 円で 10 回」を購入ボタンより前に明示', () => {
    render(<Paywall onPurchase={vi.fn()} />);
    const price = screen.getByText(/100 円で 10 回/);
    const cta = screen.getByRole('button', { name: '追加する' });
    expect(price).toBeInTheDocument();
    // DOM 順で価格が CTA より前（O43: 後出し禁止）
    expect(price.compareDocumentPosition(cta) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });
  it('購入ボタンで onPurchase 発火', async () => {
    const onPurchase = vi.fn();
    render(<Paywall onPurchase={onPurchase} />);
    await userEvent.click(screen.getByRole('button', { name: '追加する' }));
    expect(onPurchase).toHaveBeenCalled();
  });
});

describe('AnswerView (注記 + 要約導線)', () => {
  it('回答 + 概説注記 + 検索ヒント + 要約入力', async () => {
    const onSummarize = vi.fn();
    render(<AnswerView response="レイリー散乱です" searchHints={['レイリー散乱']} onSummarize={onSummarize} />);
    expect(screen.getByText('レイリー散乱です')).toBeInTheDocument();
    expect(screen.getByText(/確認のヒント/)).toBeInTheDocument();
    expect(screen.getByText(/概説です/)).toBeInTheDocument();
    await userEvent.type(screen.getByLabelText('user_summary'), 'わかった');
    await userEvent.click(screen.getByRole('button', { name: 'まとめを残す' }));
    expect(onSummarize).toHaveBeenCalledWith('わかった');
  });
});
