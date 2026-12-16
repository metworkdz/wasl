/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Public. Optional address of the demo backend, e.g. http://127.0.0.1:8000. Leave empty to run offline. */
  readonly VITE_API_BASE?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
