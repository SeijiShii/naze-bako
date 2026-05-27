// ESLint flat config（eslint 9 + typescript-eslint）。
// Phase 4 で「機能コードからの src/db 直接 import 禁止（ownedRepo 経由強制）」ルールを追加予定（SEC-001）。
import js from '@eslint/js';
import tseslint from 'typescript-eslint';

export default tseslint.config(
  { ignores: ['node_modules', 'dist', 'src/db/migrations', '.vercel', 'coverage'] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: ['src/**/*.ts'],
    rules: {
      '@typescript-eslint/no-unused-vars': ['warn', { argsIgnorePattern: '^_' }],
      // TODO(SEC-001, db Phase 4): no-restricted-imports で features/* からの
      // '@/db/schema' / '@/db/client' 直接 import を禁止し ownedRepo 経由を強制する。
    },
  },
);
