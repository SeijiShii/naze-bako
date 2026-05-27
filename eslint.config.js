// ESLint flat config（eslint 9 + typescript-eslint）。
// Phase 4 で「機能コードからの src/db 直接 import 禁止（ownedRepo 経由強制）」ルールを追加予定（SEC-001）。
import js from "@eslint/js";
import tseslint from "typescript-eslint";

export default tseslint.config(
  {
    ignores: [
      "node_modules",
      "dist",
      "src/db/migrations",
      ".vercel",
      "coverage",
    ],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: ["src/**/*.ts"],
    rules: {
      "@typescript-eslint/no-unused-vars": [
        "warn",
        { argsIgnorePattern: "^_" },
      ],
    },
  },
  {
    // SEC-001 ガード（db Phase 4）: features/* は ownedRepo / repositories 経由でのみ
    // user スコープテーブルへアクセスする。schema / client の直接 import を禁止し、
    // 生クエリで所有者条件を書き忘れる経路を作らない。
    files: ["src/features/**/*.ts", "src/features/**/*.tsx"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          paths: [
            {
              name: "@/db/schema",
              message:
                "features は @/db/repositories の ownedRepo 経由でアクセスしてください（SEC-001 所有者強制）。",
            },
            {
              name: "@/db/client",
              message:
                "features は db インスタンスを直接生成せず、注入された DB を repositories 経由で使ってください（SEC-001）。",
            },
          ],
          patterns: [
            {
              group: ["**/db/schema", "**/db/client", "**/db/owned-repo"],
              message:
                "features は @/db/repositories の ownedRepo 経由でアクセスしてください（SEC-001 所有者強制）。",
            },
          ],
        },
      ],
    },
  },
  {
    // テストは feature ランタイムでなく検証コード。seed 等で schema を使うため SEC-001 import 制限を解除。
    files: ["src/features/**/*.test.ts", "src/features/**/*.test.tsx"],
    rules: { "no-restricted-imports": "off" },
  },
  {
    // Node スクリプト(.mjs)は Node グローバルを許可。
    files: ["scripts/**/*.mjs"],
    languageOptions: {
      globals: {
        process: "readonly",
        console: "readonly",
        URL: "readonly",
        setTimeout: "readonly",
        fetch: "readonly", // Node 18+ グローバル fetch（dev-api 叩き / __reset）
        Node: "readonly", // page.evaluate 内 DOM 定数（DOCUMENT_POSITION_*）
      },
    },
  },
);
