import { config } from '../config';

/** Normalized API error: HTTP status plus a German message that is safe to show to users. */
export class ApiError extends Error {
  readonly status: number;
  /** Machine-readable error code (e.g. `NETWORK`, `HTTP_404`, or a code from the API body). */
  readonly code: string;
  /** German text for the user interface. */
  readonly userMessage: string;
  /** Raw payload from the server (for logging/debugging, never shown directly). */
  readonly details?: unknown;

  constructor(init: { status: number; code: string; message?: string; details?: unknown }) {
    const userMessage = userMessageForStatus(init.status);
    super(init.message ?? userMessage);
    this.name = 'ApiError';
    this.status = init.status;
    this.code = init.code;
    this.userMessage = userMessage;
    this.details = init.details;
  }
}

export function userMessageForStatus(status: number): string {
  if (status === 0) {
    return 'Keine Verbindung zum Server. Prüfe deine Internetverbindung und versuche es erneut.';
  }
  if (status === 400 || status === 422) {
    return 'Die Eingaben sind nicht gültig. Bitte prüfe sie und versuche es erneut.';
  }
  if (status === 401) return 'Bitte melde dich an, um fortzufahren.';
  if (status === 403) return 'Dafür fehlt dir die Berechtigung.';
  if (status === 404) return 'Das haben wir nicht gefunden.';
  if (status === 409) {
    return 'Das ist so nicht möglich, weil es mit bestehenden Daten in Konflikt steht.';
  }
  if (status === 429) {
    return 'Zu viele Anfragen. Bitte warte einen Moment und versuche es dann erneut.';
  }
  if (status >= 500) {
    return 'Auf dem Server ist ein Fehler aufgetreten. Bitte versuche es später erneut.';
  }
  return 'Etwas ist schiefgelaufen. Bitte versuche es erneut.';
}

/** Hook point for the access token (kept in memory only). The auth task registers its getter. */
export type AccessTokenProvider = () => string | null;

let accessTokenProvider: AccessTokenProvider = () => null;

export function setAccessTokenProvider(provider: AccessTokenProvider): void {
  accessTokenProvider = provider;
}

export type ApiRequestOptions = {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  /** Serialized as JSON. */
  body?: unknown;
  query?: Record<string, string | number | boolean | null | undefined>;
  headers?: Record<string, string>;
  signal?: AbortSignal;
  /** Overrides the configured API base URL (tests). */
  baseUrl?: string;
};

function buildUrl(path: string, query: ApiRequestOptions['query'], baseUrl: string): string {
  const url = `${baseUrl}${path.startsWith('/') ? path : `/${path}`}`;
  if (!query) return url;
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value !== undefined && value !== null) params.set(key, String(value));
  }
  const qs = params.toString();
  return qs ? `${url}?${qs}` : url;
}

async function readBody(response: Response): Promise<unknown> {
  if (response.status === 204) return undefined;
  const text = await response.text();
  if (!text) return undefined;
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

function errorCodeFromBody(status: number, body: unknown): string {
  if (body && typeof body === 'object') {
    const record = body as Record<string, unknown>;
    if (typeof record.code === 'string') return record.code;
    if (typeof record.error === 'string') return record.error;
  }
  return `HTTP_${status}`;
}

/** Typed JSON fetch against the GameRadar API. Throws `ApiError` on any failure. */
export async function apiFetch<T>(path: string, options: ApiRequestOptions = {}): Promise<T> {
  const {
    method = 'GET',
    body,
    query,
    headers = {},
    signal,
    baseUrl = config.apiBaseUrl,
  } = options;

  const requestHeaders: Record<string, string> = { Accept: 'application/json', ...headers };
  if (body !== undefined) requestHeaders['Content-Type'] = 'application/json';
  const token = accessTokenProvider();
  if (token) requestHeaders.Authorization = `Bearer ${token}`;

  let response: Response;
  try {
    response = await fetch(buildUrl(path, query, baseUrl), {
      method,
      headers: requestHeaders,
      body: body === undefined ? undefined : JSON.stringify(body),
      // The refresh token will live in an httpOnly cookie on the same origin.
      credentials: 'same-origin',
      signal,
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') throw error;
    throw new ApiError({
      status: 0,
      code: 'NETWORK',
      message: error instanceof Error ? error.message : undefined,
    });
  }

  const payload = await readBody(response);
  if (!response.ok) {
    throw new ApiError({
      status: response.status,
      code: errorCodeFromBody(response.status, payload),
      details: payload,
    });
  }
  return payload as T;
}
