import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fetchText, ImportFetchError, type FetchTextOptions } from './fetch.js';
import { RAW_SOURCES, RAW_SOURCE_KEYS, type RawSourceDef, type RawSourceKey } from './sources.js';
import type { SourceMeta } from './types.js';

export type RawData = { meta: SourceMeta; json: unknown };
export type RawSet = Record<RawSourceKey, RawData>;

/** Downloads one source and returns the raw text plus metadata. */
export async function downloadSource(
  def: RawSourceDef,
  options: FetchTextOptions & { now?: () => Date } = {},
): Promise<{ text: string; meta: SourceMeta }> {
  const request: FetchTextOptions =
    def.method === 'POST'
      ? {
          ...options,
          method: 'POST',
          body: `data=${encodeURIComponent(def.query ?? '')}`,
          headers: { 'Content-Type': 'application/x-www-form-urlencoded', ...options.headers },
        }
      : options;
  const { text, bytes } = await fetchText(def.url, request);
  try {
    JSON.parse(text);
  } catch {
    throw new ImportFetchError(`Response from ${def.url} is not valid JSON.`, 'http', def.url);
  }
  const meta: SourceMeta = {
    ...def,
    fetchedAt: (options.now?.() ?? new Date()).toISOString(),
    bytes,
  };
  return { text, meta };
}

export function rawPaths(dir: string, name: string): { data: string; meta: string } {
  return { data: path.join(dir, `${name}.json`), meta: path.join(dir, `${name}.meta.json`) };
}

export async function writeRaw(dir: string, text: string, meta: SourceMeta): Promise<void> {
  await mkdir(dir, { recursive: true });
  const paths = rawPaths(dir, meta.name);
  await writeFile(paths.data, text, 'utf8');
  await writeFile(paths.meta, `${JSON.stringify(meta, null, 2)}\n`, 'utf8');
}

export async function readRaw(dir: string, name: string): Promise<RawData> {
  const paths = rawPaths(dir, name);
  try {
    const [data, meta] = await Promise.all([
      readFile(paths.data, 'utf8'),
      readFile(paths.meta, 'utf8'),
    ]);
    return { json: JSON.parse(data), meta: JSON.parse(meta) as SourceMeta };
  } catch (error) {
    throw new Error(
      `Raw data "${name}" not found or unreadable in ${dir} (${(error as Error).message}). Run without --offline first.`,
      { cause: error },
    );
  }
}

/** Fetches every source once (one request each) and stores the raw files. Stops at the first failure. */
export async function fetchAllRaw(
  dir: string,
  options: FetchTextOptions & { now?: () => Date; log?: (message: string) => void } = {},
): Promise<RawSet> {
  const result: Partial<RawSet> = {};
  for (const key of RAW_SOURCE_KEYS) {
    const def = RAW_SOURCES[key];
    options.log?.(`Fetching ${def.name} (${def.layer}) ...`);
    const { text, meta } = await downloadSource(def, options);
    await writeRaw(dir, text, meta);
    options.log?.(`  ${meta.bytes} bytes`);
    result[key] = { meta, json: JSON.parse(text) };
  }
  return result as RawSet;
}

export async function readAllRaw(dir: string): Promise<RawSet> {
  const result: Partial<RawSet> = {};
  for (const key of RAW_SOURCE_KEYS) result[key] = await readRaw(dir, RAW_SOURCES[key].name);
  return result as RawSet;
}
