/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_APP_MODE?: "sain" | "upload" | string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
