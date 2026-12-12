<p align="center">
  <img src="icons/icon.svg" width="88" height="88" alt="">
</p>

<h1 align="center">Tooth Number Converter</h1>

<p align="center">
  Convert tooth numbers between <b>FDI (ISO 3950)</b>, <b>Universal (ADA)</b>, <b>Palmer</b>, <b>Haderup</b> and <b>alphanumeric</b> notation.<br>
  Mobile-first, works offline, zero dependencies, MIT licensed.
</p>

<p align="center">
  <a href="https://picasso-dental-clinic-vietnam.github.io/tooth-number-converter/"><b>Open the converter →</b></a><br>
  <sub>Built and maintained by <a href="https://picassodental.vn">Picasso Dental Clinic</a>, Vietnam</sub>
</p>

<p align="center">
  <a href="https://github.com/Picasso-Dental-Clinic-Vietnam/tooth-number-converter/actions/workflows/ci.yml"><img src="https://github.com/Picasso-Dental-Clinic-Vietnam/tooth-number-converter/actions/workflows/ci.yml/badge.svg" alt="CI"></a>
  <a href="https://www.npmjs.com/package/tooth-number-converter"><img src="https://img.shields.io/npm/v/tooth-number-converter?color=1e3a30" alt="npm"></a>
  <img src="https://img.shields.io/badge/dependencies-0-2d6a3e" alt="Zero dependencies">
  <img src="https://img.shields.io/badge/types-included-3f78ad" alt="TypeScript types included">
  <img src="https://img.shields.io/badge/license-MIT-b3905a" alt="MIT license">
</p>

---

## Why this exists

The same tooth goes by four names depending on where the dentist trained. The lower left first molar is:

| FDI / ISO 3950 | Universal (ADA) | Palmer | Haderup | Alphanumeric |
| :---: | :---: | :---: | :---: | :---: |
| `36` | `19` | `┌6` | `-6` | `LL6` |

Patients bring X-ray reports from abroad, referrals cross borders, and students learn one system and then meet another in practice. A wrong conversion means work planned on the wrong tooth. Existing converters tend to be desktop-only tables, ad-heavy, or stop at FDI ↔ Universal. This one aims to be the converter you would trust chairside on a phone.

## Features

**In the app**

- **Type anything.** One input accepts every system and detects which one you used: `36`, `#19`, `UL6`, `6UL`, `6┘`, `└6`, `6+`, `-6`, `05+`, `K`, `FDI:11`, `tooth 36`.
- **Handles ambiguous numbers properly.** `11`–`32` are valid in both FDI and Universal but mean different teeth. The app says how it read the number and offers a one-tap switch. You can also lock bare numbers to FDI or Universal.
- **Tap-to-select dental chart.** An SVG odontogram drawn in dentist's view (the patient's right on your left), sized from real tooth widths. Label it in FDI, Universal, Palmer or Haderup. You can use arrow keys to move between teeth.
- **Adult and baby teeth.** All 32 permanent and 20 primary teeth.
- **Tap any result to copy it.** Palmer glyphs (`┘ └ ┐ ┌`) are hard to type, so the app has a symbol row and copies them for you.
- **Convert whole lists.** Paste `18 17 16, 13-23, #19, UL6` and get the list back in any system, plus a table you can copy as CSV. Ranges follow the arch: `13-23` is canine to canine through the midline.
- **Tooth details.** Full name, tooth type, dentition, and typical eruption age.
- **English and Vietnamese.** Picks your language from the browser and lets you switch.
- **Works offline and installs to your home screen** (PWA with a service worker).
- **Shareable links.** `?t=36` opens straight to a tooth.
- **Accessible.** Semantic HTML, screen-reader labels on every tooth, visible focus, 44 px touch targets, light and dark themes, and reduced-motion support.
- **Private.** No analytics, no cookies, no network requests after load. Everything runs on your device.

**As an npm package** ([`tooth-number-converter`](https://www.npmjs.com/package/tooth-number-converter))

- `npm install tooth-number-converter`. Zero dependencies, 14 KB packed.
- Works with `import` and `require()`, ships TypeScript types, and runs in browsers, Node.js 18+, Deno and Bun.
- Includes a `tooth` command-line tool: `npx tooth-number-converter 36`.
- Parse, format, convert, expand lists and ranges, and describe teeth in English or Vietnamese.
- Tests cover every tooth in every system, both ways.

## Notation quick reference

<details>
<summary><b>Permanent teeth (32)</b></summary>

| Tooth | FDI | Universal | Palmer | Haderup |
| --- | :-: | :-: | :-: | :-: |
| Upper right third molar | 18 | 1 | 8┘ | 8+ |
| Upper right second molar | 17 | 2 | 7┘ | 7+ |
| Upper right first molar | 16 | 3 | 6┘ | 6+ |
| Upper right second premolar | 15 | 4 | 5┘ | 5+ |
| Upper right first premolar | 14 | 5 | 4┘ | 4+ |
| Upper right canine | 13 | 6 | 3┘ | 3+ |
| Upper right lateral incisor | 12 | 7 | 2┘ | 2+ |
| Upper right central incisor | 11 | 8 | 1┘ | 1+ |
| Upper left central incisor | 21 | 9 | └1 | +1 |
| Upper left lateral incisor | 22 | 10 | └2 | +2 |
| Upper left canine | 23 | 11 | └3 | +3 |
| Upper left first premolar | 24 | 12 | └4 | +4 |
| Upper left second premolar | 25 | 13 | └5 | +5 |
| Upper left first molar | 26 | 14 | └6 | +6 |
| Upper left second molar | 27 | 15 | └7 | +7 |
| Upper left third molar | 28 | 16 | └8 | +8 |
| Lower left third molar | 38 | 17 | ┌8 | -8 |
| Lower left second molar | 37 | 18 | ┌7 | -7 |
| Lower left first molar | 36 | 19 | ┌6 | -6 |
| Lower left second premolar | 35 | 20 | ┌5 | -5 |
| Lower left first premolar | 34 | 21 | ┌4 | -4 |
| Lower left canine | 33 | 22 | ┌3 | -3 |
| Lower left lateral incisor | 32 | 23 | ┌2 | -2 |
| Lower left central incisor | 31 | 24 | ┌1 | -1 |
| Lower right central incisor | 41 | 25 | 1┐ | 1- |
| Lower right lateral incisor | 42 | 26 | 2┐ | 2- |
| Lower right canine | 43 | 27 | 3┐ | 3- |
| Lower right first premolar | 44 | 28 | 4┐ | 4- |
| Lower right second premolar | 45 | 29 | 5┐ | 5- |
| Lower right first molar | 46 | 30 | 6┐ | 6- |
| Lower right second molar | 47 | 31 | 7┐ | 7- |
| Lower right third molar | 48 | 32 | 8┐ | 8- |

</details>

<details>
<summary><b>Primary (baby) teeth (20)</b></summary>

| Tooth | FDI | Universal | Palmer | Haderup |
| --- | :-: | :-: | :-: | :-: |
| Upper right second molar | 55 | A | E┘ | 05+ |
| Upper right first molar | 54 | B | D┘ | 04+ |
| Upper right canine | 53 | C | C┘ | 03+ |
| Upper right lateral incisor | 52 | D | B┘ | 02+ |
| Upper right central incisor | 51 | E | A┘ | 01+ |
| Upper left central incisor | 61 | F | └A | +01 |
| Upper left lateral incisor | 62 | G | └B | +02 |
| Upper left canine | 63 | H | └C | +03 |
| Upper left first molar | 64 | I | └D | +04 |
| Upper left second molar | 65 | J | └E | +05 |
| Lower left second molar | 75 | K | ┌E | -05 |
| Lower left first molar | 74 | L | ┌D | -04 |
| Lower left canine | 73 | M | ┌C | -03 |
| Lower left lateral incisor | 72 | N | ┌B | -02 |
| Lower left central incisor | 71 | O | ┌A | -01 |
| Lower right central incisor | 81 | P | A┐ | 01- |
| Lower right lateral incisor | 82 | Q | B┐ | 02- |
| Lower right canine | 83 | R | C┐ | 03- |
| Lower right first molar | 84 | S | D┐ | 04- |
| Lower right second molar | 85 | T | E┐ | 05- |

</details>

### How the systems work

- **FDI / ISO 3950.** Used in most of the world, including Vietnam, Europe, Australia and New Zealand. The first digit is the quadrant: 1 upper right, 2 upper left, 3 lower left, 4 lower right, and 5–8 for the same quadrants in baby teeth. The second digit counts from the midline, from 1 (central incisor) to 8 (third molar). You read it digit by digit, so 36 is "three-six".
- **Universal (ADA).** The US standard. Adult teeth run 1–32, from the upper right third molar across the upper arch, then back along the lower arch from the lower left third molar. Baby teeth use letters A–T in the same order. A `#` prefix (`#19`) marks a Universal number.
- **Palmer (Zsigmondy–Palmer).** Common in the UK. A number from the midline (1–8, or A–E for baby teeth) sits inside a right-angle bracket that shows the quadrant. In plain text it is usually written as UR/UL/LR/LL plus the number.
- **Haderup.** Used in Denmark. `+` means upper and `-` means lower. The sign goes on the midline side of the number. Baby teeth get a leading `0`.

## npm package

```sh
npm install tooth-number-converter
```

```js
// ES modules
import { convert } from 'tooth-number-converter';
// CommonJS
const { convert } = require('tooth-number-converter');
// Deno
import { convert } from 'npm:tooth-number-converter';
// Browser, no build step
import { convert } from 'https://esm.sh/tooth-number-converter';
```

TypeScript types are included, so you don't need a separate `@types` package. You can also copy `src/teeth.js` into your project. It is a single file with no dependencies.

### Command line

```sh
npx tooth-number-converter 36 "#19" UL6
# Input  FDI  Univ  Palmer  Haderup  Alpha  Tooth
# 36     36   19    ┌6      -6       LL6    Lower left first molar
# #19    36   19    ┌6      -6       LL6    Lower left first molar
# UL6    26   14    └6      +6       UL6    Upper left first molar

npx tooth-number-converter 13-23 --to universal     # 6 7 8 9 10 11
npx tooth-number-converter 11 --numbers universal   # read 11 as Universal
echo "18 17 16" | npx tooth-number-converter --to palmer
npx tooth-number-converter 46 --json --lang vi
```

If you install it globally (`npm i -g tooth-number-converter`), the command is just `tooth`. The exit code is 1 when any input is invalid, so you can use it in scripts.

### Examples

```js
import { convert, parse, format, formatAll, parseList, describe } from 'tooth-number-converter';

convert('36', 'universal');            // '19'
convert('#19', 'fdi');                 // '36'
convert('UL6', 'palmer');              // '└6'
convert('6┘', 'haderup');              // '6+'
convert('K', 'fdi');                   // '75'  (primary)
convert('36', 'palmer', { palmerStyle: 'text' }); // 'LL6'

// Ambiguous bare numbers
parse('11');
// { ok: true, tooth: { primary: false, q: 1, p: 1 }, system: 'fdi',
//   ambiguous: true, alternative: { tooth: { primary: false, q: 2, p: 3 }, system: 'universal' } }
parse('11', { numbers: 'universal' }).tooth; // { primary: false, q: 2, p: 3 }

// Everything at once
formatAll(parse('46').tooth);
// { fdi: '46', universal: '30', palmer: '6┐', haderup: '6-', alphanumeric: 'LR6' }

// Lists and arch-aware ranges
parseList('13-23, #19').map((r) => format(r.tooth, 'fdi'));
// ['13', '12', '11', '21', '22', '23', '36']

describe(parse('18').tooth);
// { name: 'Upper right third molar', nickname: 'wisdom tooth', type: 'Molar',
//   arch: 'upper', side: 'right', dentition: 'Permanent (adult)', eruption: '17–21 years', ... }
describe(parse('36').tooth, 'vi').name;
// 'Răng hàm lớn thứ nhất hàm dưới bên trái'
```

### API

| Function | Description |
| --- | --- |
| `parse(input, opts?)` | Reads one tooth in any notation. Returns `{ ok, tooth, system, ambiguous?, alternative? }` or `{ ok: false, error }`. |
| `format(tooth, system, opts?)` | Formats a tooth. `system` is one of `fdi`, `universal`, `palmer`, `haderup`, `alphanumeric`. |
| `convert(input, system, opts?)` | `parse` then `format`. Returns `null` if the input can't be parsed. |
| `formatAll(tooth)` | Returns an object with every notation. |
| `parseList(input, opts?)` | Reads a list separated by commas, spaces, semicolons or new lines. Supports ranges written `a-b`, `a..b` or `a to b`. |
| `describe(tooth, lang?)` | Returns the name, type, quadrant, arch, side, dentition and typical eruption age. `lang` is `en` or `vi`. |
| `allTeeth(primary?)` | Returns every tooth in arch (Universal) order. |
| `archIndex(tooth)` / `fromArchIndex(i, primary?)` | Converts a tooth to its 1-based position along the arch and back. |

**Options**

- `numbers`: `'auto'` (default), `'fdi'` or `'universal'`. Controls how bare numbers are read.
- `prefer`: `'fdi'` (default) or `'universal'`. In auto mode, decides which system wins when a number is valid in both.
- `palmerStyle`: `'symbol'` (default, `6┘`) or `'text'` (`UR6`).

**Tooth objects** are plain data, `{ primary: boolean, q: 1–4, p: 1–8 }`. `q` is the quadrant from the patient's point of view (1 upper right, 2 upper left, 3 lower left, 4 lower right). `p` is the position counted from the midline.

**Accepted input**: FDI `11`–`48` and `51`–`85`; Universal `1`–`32`, `A`–`T` and `#n`; Palmer with `┘ └ ┐ ┌` (also `⏌ ⎿ ⏋ ⎾`); alphanumeric `UR8`, `8UR` and `URE`; Haderup `8+`, `+8`, `8-`, `-8` and `05+`; prefixes `FDI:`, `ISO`, `U`, `ADA`, `tooth` and `răng`. Matching ignores case and spaces.

## Run it yourself

```sh
git clone https://github.com/Picasso-Dental-Clinic-Vietnam/tooth-number-converter.git
cd tooth-number-converter
npm test     # no install needed
npm start    # http://localhost:8080
```

There is no build step. Upload the folder to any static host (GitHub Pages, Netlify, Cloudflare Pages, S3, nginx) and it works. This repository deploys itself to GitHub Pages on every push to `main`.

**Embed it** on your clinic or school website:

```html
<iframe src="https://picasso-dental-clinic-vietnam.github.io/tooth-number-converter/" title="Tooth number converter"
        style="width:100%;max-width:720px;height:900px;border:0"></iframe>
<p style="font-size:13px">Tooth number converter by <a href="https://picassodental.vn">Picasso Dental Clinic</a></p>
```

Please keep the credit line under the frame. The tool is free; the link is how we keep it that way.

## Project structure

```
index.html             App shell
styles.css             Mobile-first styles, light and dark themes
src/teeth.js           Conversion library (the only file you need as a dependency)
src/teeth.d.ts         TypeScript types
bin/tooth.js           Command-line tool
scripts/build-cjs.mjs  Generates dist/teeth.cjs for require() (runs on npm pack)
src/odontogram.js      Interactive SVG dental chart
src/app.js             UI, English and Vietnamese strings
sw.js                  Offline cache
manifest.webmanifest   Installable PWA
test/teeth.test.js     node:test suite
```

## Contributing

Corrections, translations and features are welcome. See [CONTRIBUTING.md](CONTRIBUTING.md). If you find a wrong conversion, please [open an issue](https://github.com/Picasso-Dental-Clinic-Vietnam/tooth-number-converter/issues/new?template=notation-error.md) and cite a source.

## Disclaimer

This tool is a reference aid for dental professionals, students and patients. It does not replace clinical judgement. Always confirm the tooth with the patient record before treatment. Eruption ages are typical ranges from American Dental Association charts, and individual children vary.

## About Picasso Dental

[Picasso Dental Clinic](https://picassodental.vn) is a dental clinic group in Vietnam with clinics in Hanoi, Da Nang, Ho Chi Minh City and Da Lat. We publish tools like this one because clear, shared standards make care safer for every patient.

## License

[MIT](LICENSE) © 2026 Picasso Dental Clinic
