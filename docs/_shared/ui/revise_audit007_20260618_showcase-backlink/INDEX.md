# revise_audit007_20260618_showcase-backlink

**状態**: implemented (O62 back-link done / O56 PWA manifest = concept 判断待ち)
<!-- ticket-status: implemented | updated: 20260618 | ht_id: HT-20260617-007 | ref: src/components/legal/legal-footer.tsx -->

AUDIT_20260617_1528.md (HT-20260617-007, High) の 2 点:
1. **O62 showcase back-link 未実装** → ✅ 解消。`LegalFooter` に givers.work への「ほかのアプリ」リンク (target=_blank rel=noopener) を追加。全画面フッタ (AppShell footer) に常設。
2. **O56 PWA manifest 未配置** → ⏳ **concept 判断待ち (Class C)**。naze-bako を PWA (インストール可能) にするか自体が concept §4.7 未決。manifest 配置は判断後に `/flow:design` で。

## 成果物
- 101_REVISE_IMPL_REPORT.md (O62 part)
- 変更: src/components/legal/legal-footer.tsx + src/features/legal/legal.test.tsx

## 残
- O56 PWA manifest: concept §4.7 で PWA 方針を決める → 必要なら `/flow:design` で manifest + アイコン配置。
