# 101 REVISE IMPL REPORT — O62 showcase back-link

## 実装 (TDD: RED → GREEN)
- **RED**: `legal.test.tsx > LegalFooter` に「O62: givers.work back-link を出す」テスト追加 (name=「ほかのアプリ」/ href=https://givers.work / target=_blank / rel⊇noopener) → fail。
- **GREEN**: `src/components/legal/legal-footer.tsx`
  - `SHOWCASE_URL = 'https://givers.work'` を export。
  - 法務リンク nav に「ほかのアプリ」リンク (target=_blank rel="noopener noreferrer", design-system トークン) を追加。
  - `LegalFooter` は `App.tsx` / `main.tsx` の `AppShell footer={<LegalFooter />}` に常設 = 全画面から showcase へ到達可能。

## 検証
- `legal.test.tsx`: green (LegalFooter back-link 含む)。
- フルスイート: **207 passed (30 files)** / `tsc --noEmit` OK / `vite build` OK。

## 変更ファイル
- src/components/legal/legal-footer.tsx
- src/features/legal/legal.test.tsx

## 残 (O56 PWA manifest)
concept §4.7 で PWA 方針未決のため未着手 (Class C concept 判断)。本レポートは O62 part のみ。
