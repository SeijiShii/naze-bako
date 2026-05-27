import type { Config } from 'tailwindcss';

// design-system.md トークン（src/styles/tokens.css の CSS 変数）を意味名ユーティリティへマップ。
// 画面・コンポーネントは bg-canvas / text-primary / rounded-lg 等を使い、生値を直書きしない。
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        canvas: 'var(--color-canvas)',
        surface: { DEFAULT: 'var(--color-surface)', raised: 'var(--color-surface-raised)' },
        border: { DEFAULT: 'var(--color-border)', strong: 'var(--color-border-strong)' },
        fg: { DEFAULT: 'var(--color-fg)', muted: 'var(--color-fg-muted)', subtle: 'var(--color-fg-subtle)' },
        primary: {
          DEFAULT: 'var(--color-primary)',
          hover: 'var(--color-primary-hover)',
          fg: 'var(--color-primary-fg)',
          soft: 'var(--color-primary-soft)',
        },
        accent: {
          DEFAULT: 'var(--color-accent)',
          hover: 'var(--color-accent-hover)',
          fg: 'var(--color-accent-fg)',
          soft: 'var(--color-accent-soft)',
        },
        success: 'var(--color-success)',
        danger: 'var(--color-danger)',
      },
      borderRadius: {
        sm: 'var(--radius-sm)',
        md: 'var(--radius-md)',
        lg: 'var(--radius-lg)',
        pill: 'var(--radius-pill)',
      },
      boxShadow: {
        sm: 'var(--shadow-sm)',
        md: 'var(--shadow-md)',
        focus: '0 0 0 3px var(--color-focus-ring)',
      },
      fontFamily: {
        sans: ['Inter', 'Noto Sans JP', 'system-ui', 'sans-serif'],
        heading: ['Zen Maru Gothic', 'Noto Sans JP', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
} satisfies Config;
