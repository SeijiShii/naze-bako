# revise_audit006_20260618_v3-summary

**状態**: shipped (5回目本番デプロイ dpl_28MfZmH5y3、2026-06-18)
<!-- ticket-status: shipped | updated: 20260618 | ht_id: HT-20260617-006 | ref: dpl_28MfZmH5y3pcuHr2JKMtkR34PVoo -->

O48 service-info 契約 v3 (summary) 未追従の drift を解消。`collect.ts` を `schemaVersion: 1` → `3` に上げ、showcase (givers.work) 一覧表示用の `summary` 短文サマリ (concept §1 導出・O38 一般向け) を producer-side で露出する。

- 起点: AUDIT_20260617_1528.md (origin=audit-all, HT-20260617-006, severity High)
- 契約 SoT: perspectives O48 v3 (2026-06-10, CF-20260610-004)
- 成果物: 001_REVISE_SPEC.md / 101_REVISE_IMPL_REPORT.md
- 残: なし (consumer 側 HUB 追従は O63、service-hub 側 PJ の責務)
