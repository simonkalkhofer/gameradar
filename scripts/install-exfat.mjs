// Runs `npm install` with the exFAT symlink shim preloaded (see exfat-symlink-shim.cjs).
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const shim = fileURLToPath(new URL('./exfat-symlink-shim.cjs', import.meta.url)).replaceAll(
  '\\',
  '/',
);
const args = process.argv.slice(2);
const result = spawnSync('npm', ['install', ...args], {
  stdio: 'inherit',
  shell: true,
  env: {
    ...process.env,
    NODE_OPTIONS: `${process.env.NODE_OPTIONS ?? ''} --require "${shim}"`.trim(),
  },
});
process.exit(result.status ?? 1);
