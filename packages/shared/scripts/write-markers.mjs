// Marks the dual-build output folders with their module type so Node resolves them correctly.
import { writeFileSync } from 'node:fs';

const write = (dir, type) =>
  writeFileSync(new URL(`../dist/${dir}/package.json`, import.meta.url), `{"type":"${type}"}\n`);

write('esm', 'module');
write('cjs', 'commonjs');
