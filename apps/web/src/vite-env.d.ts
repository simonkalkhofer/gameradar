/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Base URL of the REST API. Default: `/api/v1` (proxied by Vite / nginx). */
  readonly VITE_API_BASE_URL?: string;
  /** MapLibre style URL (tile source). Empty until the map task. */
  readonly VITE_MAP_STYLE_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
