/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_PORTAL_MODE?: 'web' | 'itch' | 'crazygames' | 'poki';
  readonly VITE_LEADERBOARD_API?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
