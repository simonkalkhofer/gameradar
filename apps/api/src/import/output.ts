import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import type { PipelineResult } from './pipeline.js';
import { renderReport } from './report.js';

export const OUTPUT_FILES = {
  venues: 'venues.normalized.json',
  report: 'report.md',
  districts: 'districts.geojson',
  boundary: 'vienna-boundary.geojson',
} as const;

/** Writes the four result files into `dir` (created when missing). Returns the written paths. */
export async function writeOutputs(dir: string, result: PipelineResult): Promise<string[]> {
  await mkdir(dir, { recursive: true });
  const files: [string, string][] = [
    [OUTPUT_FILES.venues, `${JSON.stringify(result.file, null, 2)}\n`],
    [OUTPUT_FILES.report, renderReport(result)],
    [OUTPUT_FILES.districts, `${JSON.stringify(result.districtsGeoJson)}\n`],
    [OUTPUT_FILES.boundary, `${JSON.stringify(result.boundaryGeoJson)}\n`],
  ];
  const written: string[] = [];
  for (const [name, content] of files) {
    const target = path.join(dir, name);
    await writeFile(target, content, 'utf8');
    written.push(target);
  }
  return written;
}
