/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Base URL of the REST API. Default: `/api/v1` (proxied by Vite / nginx). */
  readonly VITE_API_BASE_URL?: string;
  /** MapLibre style URL (light theme; tile source). Empty = no map, the list stays usable. */
  readonly VITE_MAP_STYLE_URL?: string;
  /** Optional MapLibre style URL for the dark theme. */
  readonly VITE_MAP_STYLE_URL_DARK?: string;
  /** `true` (development builds only): serve sports/venues from `src/dev/fixtures`. */
  readonly VITE_USE_FIXTURES?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
