/** Network access of the venue import. Pure of file access; `fetch` can be replaced for tests. */

/** Responses larger than this abort the import (never worked around). */
export const MAX_RESPONSE_BYTES = 10 * 1024 * 1024;
export const DEFAULT_TIMEOUT_MS = 60_000;
/** Generic client name on purpose: no project, person or contact data in requests. */
export const USER_AGENT = 'venue-import-script';

export type FetchErrorKind = 'timeout' | 'network' | 'http' | 'too_large';

export class ImportFetchError extends Error {
  constructor(
    message: string,
    readonly kind: FetchErrorKind,
    readonly url: string,
    readonly status?: number,
  ) {
    super(message);
    this.name = 'ImportFetchError';
  }
}

export type FetchTextOptions = {
  fetchImpl?: typeof fetch;
  method?: 'GET' | 'POST';
  body?: string;
  headers?: Record<string, string>;
  timeoutMs?: number;
  maxBytes?: number;
  /** Number of additional attempts after a retryable failure (default 1 = one retry). */
  retries?: number;
  retryDelayMs?: number;
};

export type FetchTextResult = { text: string; bytes: number; status: number };

async function readLimited(response: Response, maxBytes: number, url: string): Promise<Buffer> {
  const declared = Number(response.headers.get('content-length'));
  if (Number.isFinite(declared) && declared > maxBytes) {
    await response.body?.cancel().catch(() => undefined);
    throw new ImportFetchError(
      `Response from ${url} is larger than the limit (${declared} > ${maxBytes} bytes). Aborted.`,
      'too_large',
      url,
    );
  }
  if (!response.body) return Buffer.alloc(0);
  const reader = response.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > maxBytes) {
      await reader.cancel().catch(() => undefined);
      throw new ImportFetchError(
        `Response from ${url} exceeds the limit of ${maxBytes} bytes. Aborted.`,
        'too_large',
        url,
      );
    }
    chunks.push(value);
  }
  return Buffer.concat(chunks);
}

function isRetryable(error: ImportFetchError): boolean {
  if (error.kind === 'timeout' || error.kind === 'network') return true;
  return error.kind === 'http' && (error.status === 429 || (error.status ?? 0) >= 500);
}

async function attempt(url: string, options: FetchTextOptions): Promise<FetchTextResult> {
  const fetchImpl = options.fetchImpl ?? fetch;
  const timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT_MS;
  const maxBytes = options.maxBytes ?? MAX_RESPONSE_BYTES;
  let response: Response;
  try {
    response = await fetchImpl(url, {
      method: options.method ?? 'GET',
      body: options.body,
      headers: { 'User-Agent': USER_AGENT, Accept: 'application/json', ...options.headers },
      signal: AbortSignal.timeout(timeoutMs),
      credentials: 'omit',
    });
  } catch (error) {
    const name = (error as { name?: string }).name;
    if (name === 'TimeoutError' || name === 'AbortError') {
      throw new ImportFetchError(
        `Request to ${url} timed out after ${timeoutMs} ms.`,
        'timeout',
        url,
      );
    }
    throw new ImportFetchError(
      `Request to ${url} failed: ${(error as Error).message}`,
      'network',
      url,
    );
  }
  if (!response.ok) {
    await response.body?.cancel().catch(() => undefined);
    throw new ImportFetchError(
      `Request to ${url} failed with HTTP ${response.status}.`,
      'http',
      url,
      response.status,
    );
  }
  let buffer: Buffer;
  try {
    buffer = await readLimited(response, maxBytes, url);
  } catch (error) {
    if (error instanceof ImportFetchError) throw error;
    const name = (error as { name?: string }).name;
    const kind = name === 'TimeoutError' || name === 'AbortError' ? 'timeout' : 'network';
    throw new ImportFetchError(
      `Reading the response of ${url} failed: ${(error as Error).message}`,
      kind,
      url,
    );
  }
  return { text: buffer.toString('utf8'), bytes: buffer.byteLength, status: response.status };
}

/** Fetches text with timeout, size limit and at most one retry on transient errors. */
export async function fetchText(
  url: string,
  options: FetchTextOptions = {},
): Promise<FetchTextResult> {
  const retries = options.retries ?? 1;
  let lastError: ImportFetchError | undefined;
  for (let tryNo = 0; tryNo <= retries; tryNo++) {
    try {
      return await attempt(url, options);
    } catch (error) {
      if (!(error instanceof ImportFetchError)) throw error;
      lastError = error;
      if (!isRetryable(error) || tryNo === retries) break;
      const delay = options.retryDelayMs ?? 3000;
      if (delay > 0) await new Promise((resolve) => setTimeout(resolve, delay));
    }
  }
  throw lastError as ImportFetchError;
}
