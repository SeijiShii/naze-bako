# なんで?の貯金箱

ふと浮かんだ「なんでだろう?」をその場で 1 タップ貯めておき、後で自分や AI と一緒に調べて「スッキリ」を記録する、好奇心のための小さなノート。

## 概要

検索や AI チャットが「答えを得て終わり」なのに対し、本サービスは**疑問のライフサイクル(浮かぶ→貯める→調べる→腑に落ちる)を管理**し、自分の好奇心の軌跡をコレクション化する。AI は調査の補助役であって主役ではなく、回答には必ず「概説であり出典確認を」の注記と、自分の言葉での要約導線を添える。MVP は単一ユーザー(自分の好奇心ノート)、1〜2 ヶ月・1 人開発で運用開始。

## 主要機能

- **貯める**: 疑問を 1 タップで投稿(ステータス=未調査)
- **あとで調べる**: AI に聞く or 自分でメモ。出典/概説注記つき(AI 調査は月 20 回無料、超過は ¥100/10 回の買い切り・無期限)
- **スッキリ記録**: 「分かったこと」を一言残して解決済みに(もやもやタグも可)
- **振り返る**: 月次/年次で問いとテーマを眺める好奇心の地図
- **エクスポート**: 好奇心ノート PDF 書き出し(¥100 買い切り)
- **投げ銭**: 役立ったら ¥100 で任意支援(非ブロッキング・機能アンロックなし)

## 技術スタック

- フロント: Vite + React + TypeScript + shadcn/ui + Tailwind
- バック: Vercel Functions(AI 呼び出しを server side に隠蔽)
- DB: Neon (Postgres) + Drizzle ORM
- 認証: Clerk(ゲスト + 段階的認証)
- 外部 AI: OpenAI gpt-4o-mini / Claude Haiku(`store=false`、送信前 PII scrub)
- 課金: Stripe(一律 ¥100 単発)
- 監視: Sentry + 自前コストログ

## Getting Started (Local Development)

### 前提条件

- Node.js(nvm / asdf 等で管理)
- Vercel CLI(`npm i -g vercel`、Functions ローカル実行用)
- `.env.local` の準備(`.env.example` をコピーして実値を埋める。詳細は [docs/PREREQUISITES.md](./docs/PREREQUISITES.md))
- Neon dev ブランチ DB

> AI / Stripe / Clerk のキーは `.env.local` のみに置き、リポジトリに含めない(server side で使用)。

### 起動

```bash
# scripts/dev.sh（統合 launcher、実装後）
./scripts/dev.sh

# または個別に
npm run dev      # Vite dev server (5173)
vercel dev       # Functions API (3000)
```

### よく使うコマンド

| 用途 | コマンド |
|---|---|
| dev サーバー起動 | `./scripts/dev.sh` または `npm run dev` + `vercel dev` |
| DB マイグレーション | `npm run db:migrate`(drizzle-kit) |
| dev DB リセット | `npm run db:reset` |
| 型チェック | `npm run typecheck` |
| ユニットテスト | `npm run test` |

詳細: [docs/concept.md §4.5](./docs/concept.md)

## 開発状態

企画 (concept 初版、MVP 設計前)。

## 設計ドキュメント

- [全体概念・要件・設計](./docs/concept.md) — プロジェクト中央書類 (`/flow:concept` で生成・更新)
- [開発シナリオ](./docs/SCENARIO.md) — next-step 判断用ナラティブ
- [機能フォルダ INDEX](./docs/INDEX.md) — 全機能フォルダ + 横断フォルダのリスト
- [AI 用エントリポイント](./docs/DOC_MAP.md) — 目的別アクセスガイド
- [実装前準備チェックリスト](./docs/PREREQUISITES.md) — API キー / アカウント / 法務書類

## ライセンス

All Rights Reserved（個人開発・公開サービス。OSS 化の方針は未定）。
