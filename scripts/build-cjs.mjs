// Generates dist/teeth.cjs from src/teeth.js so require() works on Node 18/20.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';

const src = readFileSync(new URL('../src/teeth.js', import.meta.url), 'utf8');
const names = [];
const body = src.replace(/^export (const|function) (\w+)/gm, (_, kind, name) => {
  names.push(name);
  return `${kind} ${name}`;
});
if (/^export /m.test(body)) throw new Error('Unhandled export form in src/teeth.js');
mkdirSync(new URL('../dist/', import.meta.url), { recursive: true });
writeFileSync(
  new URL('../dist/teeth.cjs', import.meta.url),
  `'use strict';\n// Generated from src/teeth.js by scripts/build-cjs.mjs. Do not edit.\n${body}\nmodule.exports = { ${names.join(', ')} };\n`,
);
console.log(`dist/teeth.cjs: ${names.length} exports`);
