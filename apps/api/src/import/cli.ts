import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DEFAULT_DUPLICATE_DISTANCE_M } from './dedupe.js';
import { ImportFetchError } from './fetch.js';
import { writeOutputs } from './output.js';
import { runImportPipeline } from './pipeline.js';
import { fetchAllRaw, readAllRaw } from './raw-store.js';

export type CliOptions = { offline: boolean; maxDistanceM: number; dataDir: string; help: boolean };

const USAGE = `Usage: import:venues:fetch [--offline] [--max-distance <meters>] [--data-dir <path>]

  --offline              reuse raw data from <data-dir>/raw instead of downloading
  --max-distance <m>     duplicate merge distance in meters (default ${DEFAULT_DUPLICATE_DISTANCE_M})
  --data-dir <path>      output directory (default: <repo>/data/import)
`;

/** apps/api/dist/import/cli.js -> repository root / data / import */
function defaultDataDir(): string {
  const here = path.dirname(fileURLToPath(import.meta.url));
  return path.resolve(here, '..', '..', '..', '..', 'data', 'import');
}

export function parseArgs(argv: string[]): CliOptions {
  const options: CliOptions = {
    offline: false,
    maxDistanceM: DEFAULT_DUPLICATE_DISTANCE_M,
    dataDir: defaultDataDir(),
    help: false,
  };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--offline') options.offline = true;
    else if (arg === '--help' || arg === '-h') options.help = true;
    else if (arg === '--max-distance' || arg === '--data-dir') {
      const value = argv[++i];
      if (value === undefined) throw new Error(`Missing value for ${arg}.`);
      if (arg === '--data-dir') options.dataDir = path.resolve(value);
      else {
        const meters = Number(value);
        if (!Number.isFinite(meters) || meters < 0 || meters > 1000) {
          throw new Error(`--max-distance must be a number between 0 and 1000, got "${value}".`);
        }
        options.maxDistanceM = meters;
      }
    } else throw new Error(`Unknown argument: ${arg}`);
  }
  return options;
}

async function main(): Promise<void> {
  const options = parseArgs(process.argv.slice(2));
  if (options.help) {
    console.log(USAGE);
    return;
  }
  const rawDir = path.join(options.dataDir, 'raw');
  const log = (message: string): void => console.log(message);
  const raw = options.offline ? await readAllRaw(rawDir) : await fetchAllRaw(rawDir, { log });
  if (options.offline) log(`Offline: using raw data from ${rawDir}`);

  const result = runImportPipeline(
    {
      playgrounds: raw.playgrounds.json,
      sportFacilities: raw.sportFacilities.json,
      osm: raw.osm.json,
      districts: raw.districts.json,
      boundary: raw.boundary.json,
      metas: [
        raw.playgrounds.meta,
        raw.sportFacilities.meta,
        raw.osm.meta,
        raw.districts.meta,
        raw.boundary.meta,
      ],
    },
    { maxDistanceM: options.maxDistanceM, generatedAt: new Date().toISOString() },
  );
  const written = await writeOutputs(options.dataDir, result);
  log(`${result.file.count} venues written:`);
  for (const file of written) log(`  ${file}`);
}

main().catch((error: unknown) => {
  if (error instanceof ImportFetchError) {
    console.error(`Import aborted (${error.kind}): ${error.message}`);
  } else {
    console.error(`Import failed: ${error instanceof Error ? error.message : String(error)}`);
  }
  process.exitCode = 1;
});
