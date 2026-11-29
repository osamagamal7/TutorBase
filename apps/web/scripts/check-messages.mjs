import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';

function flatten(value, prefix = '', keys = new Set()) {
  for (const [key, child] of Object.entries(value)) {
    const next = prefix ? `${prefix}.${key}` : key;
    if (child !== null && typeof child === 'object') flatten(child, next, keys);
    else keys.add(next);
  }
  return keys;
}

const dir = path.join(import.meta.dirname, '../messages');
const files = (await readdir(dir)).filter((file) => file.endsWith('.json'));
const bundles = new Map();

for (const file of files) {
  const json = JSON.parse(await readFile(path.join(dir, file), 'utf8'));
  bundles.set(file, flatten(json));
}

const source = bundles.get('en.json');
let failed = false;

for (const [file, keys] of bundles) {
  if (file === 'en.json') continue;
  const missing = [...source].filter((key) => !keys.has(key));
  const extra = [...keys].filter((key) => !source.has(key));
  if (missing.length || extra.length) {
    failed = true;
    console.error(file);
    for (const key of missing) console.error(`  missing ${key}`);
    for (const key of extra) console.error(`  extra ${key}`);
  }
}

if (failed) process.exit(1);
