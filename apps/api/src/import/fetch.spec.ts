import { mkdtemp, readFile, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import {
  fetchText,
  ImportFetchError,
  MAX_RESPONSE_BYTES,
  USER_AGENT,
  type FetchTextOptions,
} from './fetch.js';
import { downloadSource, readRaw, writeRaw } from './raw-store.js';
import { RAW_SOURCES } from './sources.js';

type Call = { url: string; init: RequestInit };

/** Fake `fetch`: answers with the given responders in order; the last one repeats. */
function fakeFetch(...responders: (() => Response | Promise<Response>)[]): {
  impl: typeof fetch;
  calls: Call[];
} {
  const calls: Call[] = [];
  const impl = (async (url: string | URL | Request, init?: RequestInit) => {
    calls.push({ url: String(url), init: init ?? {} });
    const responder = responders[Math.min(calls.length - 1, responders.length - 1)];
    if (!responder) throw new Error('no responder');
    return responder();
  }) as typeof fetch;
  return { impl, calls };
}

const ok =
  (body: string, headers: Record<string, string> = {}) =>
  () =>
    new Response(body, { status: 200, headers });
const status = (code: number) => () => new Response('error', { status: code });
const failWith =
  (name: string, message = name) =>
  () => {
    const error = new Error(message);
    error.name = name;
    throw error;
  };

const fast: FetchTextOptions = { retryDelayMs: 0 };

describe('fetchText', () => {
  it('returns text and byte size and sends a generic user agent without cookies', async () => {
    const { impl, calls } = fakeFetch(ok('{"a":1}'));
    const result = await fetchText('https://example.test/data', { ...fast, fetchImpl: impl });
    expect(result).toEqual({ text: '{"a":1}', bytes: 7, status: 200 });
    const headers = calls[0]?.init.headers as Record<string, string>;
    expect(headers['User-Agent']).toBe(USER_AGENT);
    expect(USER_AGENT).toBe('venue-import-script');
    expect(calls[0]?.init.credentials).toBe('omit');
    expect(Object.keys(headers).map((key) => key.toLowerCase())).not.toContain('cookie');
    expect(calls[0]?.init.signal).toBeInstanceOf(AbortSignal);
  });

  it('retries exactly once after a timeout and then succeeds', async () => {
    const { impl, calls } = fakeFetch(failWith('TimeoutError'), ok('{}'));
    const result = await fetchText('https://example.test/data', { ...fast, fetchImpl: impl });
    expect(result.text).toBe('{}');
    expect(calls).toHaveLength(2);
  });

  it('reports a timeout after the single retry failed', async () => {
    const { impl, calls } = fakeFetch(failWith('TimeoutError'));
    await expect(
      fetchText('https://example.test/data', { ...fast, fetchImpl: impl, timeoutMs: 5 }),
    ).rejects.toMatchObject({
      kind: 'timeout',
      message: expect.stringContaining('timed out after 5 ms'),
    });
    expect(calls).toHaveLength(2);
  });

  it('retries once on HTTP 503 and then fails with a clear message', async () => {
    const { impl, calls } = fakeFetch(status(503));
    const error = await fetchText('https://example.test/data', { ...fast, fetchImpl: impl }).catch(
      (e: unknown) => e,
    );
    expect(error).toBeInstanceOf(ImportFetchError);
    expect(error).toMatchObject({ kind: 'http', status: 503 });
    expect((error as Error).message).toContain('HTTP 503');
    expect(calls).toHaveLength(2);
  });

  it('does not retry client errors such as HTTP 404', async () => {
    const { impl, calls } = fakeFetch(status(404));
    await expect(
      fetchText('https://example.test/data', { ...fast, fetchImpl: impl }),
    ).rejects.toMatchObject({ kind: 'http', status: 404 });
    expect(calls).toHaveLength(1);
  });

  it('reports network errors', async () => {
    const { impl } = fakeFetch(failWith('TypeError', 'fetch failed'));
    await expect(
      fetchText('https://example.test/data', { ...fast, fetchImpl: impl }),
    ).rejects.toMatchObject({ kind: 'network', message: expect.stringContaining('fetch failed') });
  });

  it('aborts without retry when the declared size exceeds the 10 MB limit', async () => {
    expect(MAX_RESPONSE_BYTES).toBe(10 * 1024 * 1024);
    const { impl, calls } = fakeFetch(
      ok('{}', { 'content-length': String(MAX_RESPONSE_BYTES + 1) }),
    );
    await expect(
      fetchText('https://example.test/data', { ...fast, fetchImpl: impl }),
    ).rejects.toMatchObject({ kind: 'too_large' });
    expect(calls).toHaveLength(1);
  });

  it('aborts when a streamed body without content-length grows past the limit', async () => {
    const chunk = new Uint8Array(400);
    const stream = new ReadableStream<Uint8Array>({
      pull(controller) {
        controller.enqueue(chunk);
      },
    });
    const { impl, calls } = fakeFetch(() => new Response(stream, { status: 200 }));
    await expect(
      fetchText('https://example.test/data', { ...fast, fetchImpl: impl, maxBytes: 1000 }),
    ).rejects.toMatchObject({ kind: 'too_large' });
    expect(calls).toHaveLength(1);
  });
});

describe('downloadSource and raw storage', () => {
  let dir: string;
  beforeEach(async () => {
    dir = await mkdtemp(path.join(os.tmpdir(), 'venue-import-test-'));
  });
  afterEach(async () => {
    await rm(dir, { recursive: true, force: true });
  });

  it('sends the Overpass query as form data via POST and records metadata', async () => {
    const { impl, calls } = fakeFetch(ok('{"elements":[]}'));
    const { text, meta } = await downloadSource(RAW_SOURCES.osm, {
      ...fast,
      fetchImpl: impl,
      now: () => new Date('2026-01-02T03:04:05.000Z'),
    });
    expect(calls[0]?.init.method).toBe('POST');
    const body = String(calls[0]?.init.body);
    expect(body.startsWith('data=')).toBe(true);
    expect(decodeURIComponent(body.slice(5))).toContain('"leisure"="pitch"');
    expect(decodeURIComponent(body.slice(5))).toContain('[timeout:90]');
    expect(meta).toMatchObject({
      source: 'OSM',
      layer: 'overpass',
      fetchedAt: '2026-01-02T03:04:05.000Z',
      bytes: text.length,
      license: expect.stringContaining('ODbL'),
    });
  });

  it('requests WFS layers as GeoJSON in EPSG:4326 with GET', async () => {
    const { impl, calls } = fakeFetch(ok('{"features":[]}'));
    await downloadSource(RAW_SOURCES.playgrounds, { ...fast, fetchImpl: impl });
    expect(calls[0]?.init.method).toBe('GET');
    expect(calls[0]?.url).toContain('typeName=ogdwien%3ASPIELPLATZPUNKTOGD');
    expect(calls[0]?.url).toContain('outputFormat=json');
    expect(calls[0]?.url).toContain('srsName=EPSG%3A4326');
  });

  it('rejects a response that is not JSON', async () => {
    const { impl } = fakeFetch(ok('<html>busy</html>'));
    await expect(downloadSource(RAW_SOURCES.osm, { ...fast, fetchImpl: impl })).rejects.toThrow(
      /not valid JSON/,
    );
  });

  it('writes raw data with metadata and reads it back unchanged', async () => {
    const { impl } = fakeFetch(ok('{"features":[1]}'));
    const { text, meta } = await downloadSource(RAW_SOURCES.districts, {
      ...fast,
      fetchImpl: impl,
    });
    await writeRaw(dir, text, meta);
    expect(await readFile(path.join(dir, `${meta.name}.json`), 'utf8')).toBe(text);
    const read = await readRaw(dir, meta.name);
    expect(read.json).toEqual({ features: [1] });
    expect(read.meta).toEqual(meta);
  });

  it('explains how to proceed when offline raw data is missing', async () => {
    await expect(readRaw(dir, 'does-not-exist')).rejects.toThrow(/Run without --offline/);
  });
});
