import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { ExportPanel } from './ExportPanel';

describe('ExportPanel (O43 価格透明性)', () => {
  it('PDF の金額+対価を購入 CTA より前に明示', () => {
    render(<ExportPanel onBuyPdf={vi.fn()} onExportData={vi.fn()} />);
    const price = screen.getByText(/100 円で.*好奇心ノート PDF/);
    const cta = screen.getByRole('button', { name: 'PDF を作る（100 円）' });
    expect(price.compareDocumentPosition(cta) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });
  it('CSV/JSON 書き出しボタンが併記され発火', async () => {
    const onExportData = vi.fn();
    render(<ExportPanel onBuyPdf={vi.fn()} onExportData={onExportData} />);
    await userEvent.click(screen.getByRole('button', { name: 'CSV' }));
    expect(onExportData).toHaveBeenCalledWith('csv');
    await userEvent.click(screen.getByRole('button', { name: 'JSON' }));
    expect(onExportData).toHaveBeenCalledWith('json');
  });
  it('PDF 購入ボタン発火', async () => {
    const onBuyPdf = vi.fn();
    render(<ExportPanel onBuyPdf={onBuyPdf} onExportData={vi.fn()} />);
    await userEvent.click(screen.getByRole('button', { name: 'PDF を作る（100 円）' }));
    expect(onBuyPdf).toHaveBeenCalled();
  });
});
