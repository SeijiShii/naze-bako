/// <reference types="vite/client" />

interface ImportMetaEnv {
  // クライアント公開可（Clerk publishable のみ。SECRET 系は VITE_ を付けない）。
  readonly VITE_CLERK_PUBLISHABLE_KEY?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
