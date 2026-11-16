/** Typed access to the build-time configuration (`import.meta.env`). */

export const DEFAULT_API_BASE_URL = '/api/v1';

export type AppConfig = {
  /** API base URL without trailing slash. */
  apiBaseUrl: string;
  /** MapLibre style URL; empty string while no map is configured. */
  mapStyleUrl: string;
};

export function readConfig(env: ImportMetaEnv): AppConfig {
  const apiBaseUrl = (env.VITE_API_BASE_URL?.trim() || DEFAULT_API_BASE_URL).replace(/\/+$/, '');
  return {
    apiBaseUrl,
    mapStyleUrl: env.VITE_MAP_STYLE_URL?.trim() ?? '',
  };
}

export const config: AppConfig = readConfig(import.meta.env);
