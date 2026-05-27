// Web フォント（Google Fonts、no-key、display=swap）。app shell（questions Phase 3.5）で
// <head> に注入する。design-system §3: 本文=Inter+Noto Sans JP / 見出し=Zen Maru Gothic。
export const FONT_HREF =
  'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;700&family=Noto+Sans+JP:wght@400;500;700&family=Zen+Maru+Gothic:wght@500;700&display=swap';

export const fontFamily = {
  sans: "'Inter', 'Noto Sans JP', system-ui, sans-serif",
  heading: "'Zen Maru Gothic', 'Noto Sans JP', system-ui, sans-serif",
} as const;
