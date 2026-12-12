#!/usr/bin/env node
import { parseList, format, formatAll, describe, SYSTEMS } from '../src/teeth.js';

const HELP = `tooth-number-converter: convert FDI, Universal, Palmer and Haderup tooth numbers

Usage
  tooth <teeth...> [--to <system>] [--numbers auto|fdi|universal] [--json] [--lang en|vi]

Examples
  tooth 36                 every notation for FDI 36
  tooth "#19" UL6 "6┘"     several teeth, any notation
  tooth 13-23 --to universal
  tooth 11 --numbers universal
  echo "18 17 16" | tooth --to palmer

Systems: ${SYSTEMS.join(', ')}

By Picasso Dental Clinic, Vietnam: https://picassodental.vn
Web app: https://picasso-dental-clinic-vietnam.github.io/tooth-number-converter/`;

const args = process.argv.slice(2);
const opts = { numbers: 'auto', lang: 'en' };
const words = [];
for (let i = 0; i < args.length; i++) {
  const a = args[i];
  if (a === '-h' || a === '--help') { console.log(HELP); process.exit(0); }
  else if (a === '-v' || a === '--version') {
    const { readFileSync } = await import('node:fs');
    console.log(JSON.parse(readFileSync(new URL('../package.json', import.meta.url))).version);
    process.exit(0);
  } else if (a === '--to' || a === '-t') opts.to = args[++i];
  else if (a === '--numbers' || a === '-n') opts.numbers = args[++i];
  else if (a === '--lang') opts.lang = args[++i];
  else if (a === '--json') opts.json = true;
  else words.push(a);
}
if (opts.to && !SYSTEMS.includes(opts.to)) { console.error(`Unknown system "${opts.to}". Use one of: ${SYSTEMS.join(', ')}`); process.exit(2); }

let input = words.join(' ');
if (!input && !process.stdin.isTTY) {
  input = await new Promise((res) => { let d = ''; process.stdin.on('data', (c) => { d += c; }).on('end', () => res(d)); });
}
if (!input.trim()) { console.log(HELP); process.exit(0); }

const rows = parseList(input, { numbers: opts.numbers });
let failed = false;

if (opts.json) {
  console.log(JSON.stringify(rows.map((r) => (r.ok
    ? { input: r.token, ...formatAll(r.tooth), ...(r.ambiguous ? { ambiguous: true } : {}), ...describe(r.tooth, opts.lang) }
    : { input: r.token, error: r.error })), null, 2));
  failed = rows.some((r) => !r.ok);
} else if (opts.to) {
  for (const r of rows) if (!r.ok) { console.error(`✗ ${r.token}: ${r.error}`); failed = true; }
  console.log(rows.filter((r) => r.ok).map((r) => format(r.tooth, opts.to)).join(' '));
} else {
  const head = ['Input', 'FDI', 'Univ', 'Palmer', 'Haderup', 'Alpha', 'Tooth'];
  const lines = rows.map((r) => {
    if (!r.ok) { failed = true; return [r.token, `✗ ${r.error}`, '', '', '', '', '']; }
    const a = formatAll(r.tooth);
    return [r.token, a.fdi, a.universal, a.palmer, a.haderup, a.alphanumeric,
      describe(r.tooth, opts.lang).name + (r.ambiguous ? ' (read as FDI; use --numbers universal)' : '')];
  });
  const w = head.map((h, i) => Math.max(h.length, ...lines.map((l) => [...l[i]].length)));
  const fmt = (l) => l.map((c, i) => c + ' '.repeat(w[i] - [...c].length)).join('  ').trimEnd();
  console.log(fmt(head));
  for (const l of lines) console.log(fmt(l));
}
process.exit(failed ? 1 : 0);
