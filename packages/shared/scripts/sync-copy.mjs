// On volumes without symlink support (see scripts/exfat-symlink-shim.cjs) the workspace "link"
// is a copy. Refresh it after each build. With a real symlink this is a no-op.
import { cpSync, existsSync, lstatSync } from 'node:fs';

const root = new URL('../', import.meta.url);
const copy = new URL('../../../node_modules/@gameradar/shared/', import.meta.url);

if (existsSync(copy) && !lstatSync(copy).isSymbolicLink()) {
  cpSync(new URL('dist', root), new URL('dist', copy), { recursive: true });
  cpSync(new URL('package.json', root), new URL('package.json', copy));
}
