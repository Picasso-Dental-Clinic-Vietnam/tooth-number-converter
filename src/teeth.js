/**
 * teeth.js — dental notation conversion library.
 *
 * Converts between FDI (ISO 3950), Universal (ADA), Palmer, Haderup and
 * alphanumeric (UR8) notation for permanent and primary teeth.
 *
 * By Picasso Dental Clinic, Vietnam: https://picassodental.vn
 *
 * Zero dependencies. Works in browsers, Node.js, Deno and Bun.
 *
 * A tooth is represented internally as a plain object:
 *   { primary: boolean, q: 1|2|3|4, p: 1..8 (permanent) or 1..5 (primary) }
 * where q is the quadrant from the patient's perspective
 *   1 = upper right, 2 = upper left, 3 = lower left, 4 = lower right
 * and p is the position counted from the midline (1 = central incisor).
 *
 * @license MIT
 */

export const SYSTEMS = Object.freeze(['fdi', 'universal', 'palmer', 'haderup', 'alphanumeric']);

export const SYSTEM_LABELS = Object.freeze({
  fdi: 'FDI (ISO 3950)',
  universal: 'Universal (ADA)',
  palmer: 'Palmer',
  haderup: 'Haderup',
  alphanumeric: 'Alphanumeric',
});

const PRIMARY_LETTERS = 'ABCDEFGHIJKLMNOPQRST';
const QUAD_CODES = [null, 'UR', 'UL', 'LL', 'LR'];
const PALMER_GLYPH = [null, '┘', '└', '┌', '┐']; // UR, UL, LL, LR

/** @returns {boolean} */
export function isValidTooth(t) {
  return !!t && typeof t === 'object'
    && Number.isInteger(t.q) && t.q >= 1 && t.q <= 4
    && Number.isInteger(t.p) && t.p >= 1 && t.p <= (t.primary ? 5 : 8);
}

function tooth(primary, q, p) {
  const t = { primary: !!primary, q, p };
  return isValidTooth(t) ? t : null;
}

/* ------------------------------------------------------------------ */
/* Formatting                                                          */
/* ------------------------------------------------------------------ */

/** FDI two-digit code, e.g. 36 or 75. */
export function toFDI(t) {
  return String((t.primary ? t.q + 4 : t.q) * 10 + t.p);
}

/**
 * Position along the arch in Universal order.
 * Permanent: 1..32, primary: 1..20 (A=1 … T=20).
 */
export function archIndex(t) {
  const { q, p } = t;
  if (!t.primary) return q === 1 ? 9 - p : q === 2 ? 8 + p : q === 3 ? 25 - p : 24 + p;
  return 1 + (q === 1 ? 5 - p : q === 2 ? 4 + p : q === 3 ? 15 - p : 14 + p);
}

/** Inverse of archIndex. */
export function fromArchIndex(i, primary = false) {
  if (primary) {
    if (!Number.isInteger(i) || i < 1 || i > 20) return null;
    if (i <= 5) return tooth(true, 1, 6 - i);
    if (i <= 10) return tooth(true, 2, i - 5);
    if (i <= 15) return tooth(true, 3, 16 - i);
    return tooth(true, 4, i - 15);
  }
  if (!Number.isInteger(i) || i < 1 || i > 32) return null;
  if (i <= 8) return tooth(false, 1, 9 - i);
  if (i <= 16) return tooth(false, 2, i - 8);
  if (i <= 24) return tooth(false, 3, 25 - i);
  return tooth(false, 4, i - 24);
}

/** Universal: 1–32 for permanent, A–T for primary. */
export function toUniversal(t) {
  const i = archIndex(t);
  return t.primary ? PRIMARY_LETTERS[i - 1] : String(i);
}

function palmerDigit(t) {
  return t.primary ? 'ABCDE'[t.p - 1] : String(t.p);
}

/**
 * Palmer (Zsigmondy–Palmer). style 'symbol' → 6┘, └6, ┌6, 6┐
 * style 'text' → UR6, UL6, LL6, LR6 (same as alphanumeric).
 */
export function toPalmer(t, style = 'symbol') {
  if (style === 'text') return toAlphanumeric(t);
  const d = palmerDigit(t);
  const g = PALMER_GLYPH[t.q];
  return t.q === 1 || t.q === 4 ? d + g : g + d;
}

/** Haderup: 8+ (UR), +8 (UL), 8- (LR), -8 (LL); primary teeth prefixed with 0. */
export function toHaderup(t) {
  const d = (t.primary ? '0' : '') + t.p;
  const s = t.q <= 2 ? '+' : '-';
  return t.q === 1 || t.q === 4 ? d + s : s + d;
}

/** Alphanumeric: UR8, LL6, primary URE. */
export function toAlphanumeric(t) {
  return QUAD_CODES[t.q] + palmerDigit(t);
}

/**
 * Format a tooth in any supported system.
 * @param {object} t tooth
 * @param {'fdi'|'universal'|'palmer'|'haderup'|'alphanumeric'} system
 */
export function format(t, system, opts = {}) {
  if (!isValidTooth(t)) return null;
  switch (system) {
    case 'fdi': return toFDI(t);
    case 'universal': return toUniversal(t);
    case 'palmer': return toPalmer(t, opts.palmerStyle);
    case 'haderup': return toHaderup(t);
    case 'alphanumeric': return toAlphanumeric(t);
    default: throw new Error(`Unknown system: ${system}`);
  }
}

/** All notations at once. */
export function formatAll(t) {
  return Object.fromEntries(SYSTEMS.map((s) => [s, format(t, s)]));
}

/* ------------------------------------------------------------------ */
/* Parsing                                                             */
/* ------------------------------------------------------------------ */

function normalize(input) {
  return String(input ?? '')
    .trim()
    .toUpperCase()
    .replace(/[⏌╯┛]/g, '┘')
    .replace(/[⎿╰┗]/g, '└')
    .replace(/[⏋╮┓]/g, '┐')
    .replace(/[⎾╭┏]/g, '┌')
    .replace(/[−–—]/g, '-')
    .replace(/＋/g, '+')
    .replace(/\s+/g, '');
}

function fromFDI(n) {
  const qd = Math.floor(n / 10);
  const p = n % 10;
  if (qd >= 1 && qd <= 4) return tooth(false, qd, p);
  if (qd >= 5 && qd <= 8) return tooth(true, qd - 4, p);
  return null;
}

function fromPalmerDigit(d, q) {
  if (/[1-8]/.test(d)) return tooth(false, q, Number(d));
  return tooth(true, q, 'ABCDE'.indexOf(d) + 1);
}

const ok = (t, system, extra = {}) => ({ ok: true, tooth: t, system, ...extra });
const fail = (error) => ({ ok: false, error });

/**
 * Parse a single tooth written in any supported notation.
 *
 * Unambiguous formats are detected automatically: Palmer glyphs (6┘),
 * alphanumeric (UR6), Haderup (6+), Universal letters (A–T) and "#3".
 *
 * Bare numbers are ambiguous (11 is a different tooth in FDI and Universal).
 * opts.numbers controls them:
 *   'fdi'       – always FDI
 *   'universal' – always Universal
 *   'auto'      – (default) whichever system is valid; if both are valid,
 *                 opts.prefer decides ('fdi' by default) and the result
 *                 carries `ambiguous: true` and an `alternative`.
 *
 * @returns {{ok:true, tooth:object, system:string, ambiguous?:boolean, alternative?:object}
 *          | {ok:false, error:string}}
 */
export function parse(input, opts = {}) {
  const numbers = opts.numbers || 'auto';
  const prefer = opts.prefer || 'fdi';
  let s = normalize(input);
  if (!s) return fail('empty');

  // Explicit system prefix: "FDI:36", "U:19", "UNIVERSAL 19"
  let forced = null;
  const pre = s.match(/^(FDI|ISO|UNIVERSAL|UNI|ADA|U)[:.]?(?=\d)/);
  if (pre) {
    forced = /^(FDI|ISO)$/.test(pre[1]) ? 'fdi' : 'universal';
    s = s.slice(pre[0].length);
  }
  // "#19" is the US convention for Universal numbers
  if (s.startsWith('#')) {
    forced = forced || 'universal';
    s = s.slice(1);
  }
  // "TOOTH36", "RĂNG36" etc.
  s = s.replace(/^(TOOTH|TEETH|RĂNG|RANG|ZAHN|DIENTE|DENT)/, '');

  let m;
  // Palmer glyphs
  if ((m = s.match(/^([1-8A-E])([┘┐])$/))) {
    const t = fromPalmerDigit(m[1], m[2] === '┘' ? 1 : 4);
    return t ? ok(t, 'palmer') : fail('invalid');
  }
  if ((m = s.match(/^([└┌])([1-8A-E])$/))) {
    const t = fromPalmerDigit(m[2], m[1] === '└' ? 2 : 3);
    return t ? ok(t, 'palmer') : fail('invalid');
  }
  // Alphanumeric: UR6, 6UR, URE, also RU/LU/RL/LL orderings
  const QA = { UR: 1, RU: 1, UL: 2, LU: 2, LL: 3, LR: 4, RL: 4 };
  if ((m = s.match(/^(UR|RU|UL|LU|LL|LR|RL)([1-8A-E])$/)) || (m = s.match(/^([1-8A-E])(UR|RU|UL|LU|LL|LR|RL)$/))) {
    const [code, d] = /^[1-8A-E]$/.test(m[1]) ? [m[2], m[1]] : [m[1], m[2]];
    const t = fromPalmerDigit(d, QA[code]);
    return t ? ok(t, 'alphanumeric') : fail('invalid');
  }
  // Haderup: 6+  +6  6-  -6  05+  +05
  if ((m = s.match(/^(0?)([1-8])([+-])$/))) {
    const t = tooth(m[1] === '0', m[3] === '+' ? 1 : 4, Number(m[2]));
    return t ? ok(t, 'haderup') : fail('invalid');
  }
  if ((m = s.match(/^([+-])(0?)([1-8])$/))) {
    const t = tooth(m[2] === '0', m[1] === '+' ? 2 : 3, Number(m[3]));
    return t ? ok(t, 'haderup') : fail('invalid');
  }
  // Universal primary letters
  if (/^[A-T]$/.test(s) && !forced) {
    return ok(fromArchIndex(PRIMARY_LETTERS.indexOf(s) + 1, true), 'universal');
  }
  // Numbers
  if (/^\d{1,2}$/.test(s)) {
    const n = Number(s);
    const asFdi = s.length === 2 ? fromFDI(n) : null;
    const asUni = fromArchIndex(n, false);
    const mode = forced || numbers;
    if (mode === 'fdi') return asFdi ? ok(asFdi, 'fdi') : fail('invalid-fdi');
    if (mode === 'universal') return asUni ? ok(asUni, 'universal') : fail('invalid-universal');
    if (asFdi && asUni) {
      const [a, b] = prefer === 'universal' ? [asUni, asFdi] : [asFdi, asUni];
      const other = prefer === 'universal' ? 'fdi' : 'universal';
      return ok(a, prefer, { ambiguous: true, alternative: { tooth: b, system: other } });
    }
    if (asFdi) return ok(asFdi, 'fdi');
    if (asUni) return ok(asUni, 'universal');
    return fail('invalid');
  }
  return fail('unrecognized');
}

/**
 * Convert in one call. Returns null when the input cannot be parsed.
 * @example convert('36', 'universal') // '19'
 */
export function convert(input, to, opts = {}) {
  const r = parse(input, opts);
  return r.ok ? format(r.tooth, to, opts) : null;
}

/**
 * Parse a free-form list: "18 17, 16; UL6 #19 13-23 A..E".
 * Ranges follow the dental arch (13-23 = upper canine to canine) and must
 * stay within one arch and one dentition.
 *
 * @returns {Array<{token:string, ok:boolean, tooth?:object, system?:string, ambiguous?:boolean, error?:string}>}
 */
export function parseList(input, opts = {}) {
  const text = String(input ?? '')
    .replace(/\b(UR|UL|LR|LL)\s+(?=[1-8A-E]\b)/gi, '$1')
    .replace(/\s+[-–—]\s+/g, '-')
    .replace(/\s+(?:to|đến|den|bis)\s+/gi, '..');
  const tokens = text.split(/[\s,;|\n]+/).filter(Boolean);
  const out = [];
  for (const token of tokens) {
    const single = parse(token, opts);
    if (single.ok) { out.push({ token, ...single }); continue; }
    const m = token.match(/^(.+?)(?:\.\.|[-–—~])(.+)$/);
    const range = m && expandRange(m[1], m[2], opts);
    if (range) {
      if (range.error) out.push({ token, ok: false, error: range.error });
      else for (const r of range) out.push({ token, ok: true, ...r, range: true });
      continue;
    }
    out.push({ token, ok: false, error: single.error });
  }
  return out;
}

// Expand "a-b" along the arch. In auto mode, bare numbers are tried as the
// preferred system first, then as the other one (17-32 only works as Universal).
function expandRange(left, right, opts) {
  const modes = (opts.numbers || 'auto') === 'auto'
    ? [opts.prefer === 'universal' ? 'universal' : 'fdi', opts.prefer === 'universal' ? 'fdi' : 'universal']
    : [opts.numbers];
  let crossed = false;
  for (const numbers of modes) {
    const a = parse(left, { ...opts, numbers });
    const b = parse(right, { ...opts, numbers });
    if (!a.ok || !b.ok || a.tooth.primary !== b.tooth.primary) continue;
    const ia = archIndex(a.tooth);
    const ib = archIndex(b.tooth);
    const half = a.tooth.primary ? 10 : 16;
    if ((ia <= half) !== (ib <= half)) { crossed = true; continue; }
    const step = ia <= ib ? 1 : -1;
    const out = [];
    for (let i = ia; i !== ib + step; i += step) out.push({ tooth: fromArchIndex(i, a.tooth.primary), system: a.system });
    return out;
  }
  return crossed ? { error: 'range-crosses-arch' } : null;
}

/** Every tooth of a dentition in Universal (arch) order. */
export function allTeeth(primary = false) {
  const n = primary ? 20 : 32;
  return Array.from({ length: n }, (_, i) => fromArchIndex(i + 1, primary));
}

/* ------------------------------------------------------------------ */
/* Descriptions                                                        */
/* ------------------------------------------------------------------ */

const NAMES = {
  en: {
    permanent: [null, 'central incisor', 'lateral incisor', 'canine', 'first premolar', 'second premolar', 'first molar', 'second molar', 'third molar'],
    primary: [null, 'central incisor', 'lateral incisor', 'canine', 'first molar', 'second molar'],
    nick: { permanent: { 3: 'eye tooth', 8: 'wisdom tooth' }, primary: {} },
    quad: [null, 'upper right', 'upper left', 'lower left', 'lower right'],
    primaryWord: 'primary',
    dentition: { permanent: 'Permanent (adult)', primary: 'Primary (baby)' },
    type: { incisor: 'Incisor', canine: 'Canine', premolar: 'Premolar', molar: 'Molar' },
    months: 'months', years: 'years',
  },
  vi: {
    permanent: [null, 'răng cửa giữa', 'răng cửa bên', 'răng nanh', 'răng hàm nhỏ thứ nhất', 'răng hàm nhỏ thứ hai', 'răng hàm lớn thứ nhất', 'răng hàm lớn thứ hai', 'răng hàm lớn thứ ba'],
    primary: [null, 'răng cửa giữa sữa', 'răng cửa bên sữa', 'răng nanh sữa', 'răng hàm sữa thứ nhất', 'răng hàm sữa thứ hai'],
    nick: { permanent: { 8: 'răng khôn' }, primary: {} },
    quad: [null, 'hàm trên bên phải', 'hàm trên bên trái', 'hàm dưới bên trái', 'hàm dưới bên phải'],
    primaryWord: '',
    dentition: { permanent: 'Răng vĩnh viễn', primary: 'Răng sữa' },
    type: { incisor: 'Răng cửa', canine: 'Răng nanh', premolar: 'Răng hàm nhỏ', molar: 'Răng hàm lớn' },
    months: 'tháng', years: 'tuổi',
  },
};

// Typical eruption ranges (American Dental Association eruption charts).
// [upper, lower]; primary in months, permanent in years.
const ERUPTION = {
  primary: [null, [[8, 12], [6, 10]], [[9, 13], [10, 16]], [[16, 22], [17, 23]], [[13, 19], [14, 18]], [[25, 33], [23, 31]]],
  permanent: [null, [[7, 8], [6, 7]], [[8, 9], [7, 8]], [[11, 12], [9, 10]], [[10, 11], [10, 12]], [[10, 12], [11, 12]], [[6, 7], [6, 7]], [[12, 13], [11, 13]], [[17, 21], [17, 21]]],
};

export function toothType(t) {
  if (t.p <= 2) return 'incisor';
  if (t.p === 3) return 'canine';
  if (!t.primary && t.p <= 5) return 'premolar';
  return 'molar';
}

/**
 * Human-readable description.
 * @param {object} t tooth
 * @param {'en'|'vi'} lang
 */
export function describe(t, lang = 'en') {
  const L = NAMES[lang] || NAMES.en;
  const set = t.primary ? 'primary' : 'permanent';
  const base = L[set][t.p];
  const quad = L.quad[t.q];
  const nick = L.nick[set][t.p] || null;
  let name;
  if (lang === 'vi') {
    name = `${base} ${quad}`;
  } else {
    name = `${quad} ${t.primary ? L.primaryWord + ' ' : ''}${base}`;
  }
  name = name.charAt(0).toUpperCase() + name.slice(1);
  const [lo, hi] = ERUPTION[set][t.p][t.q <= 2 ? 0 : 1];
  return {
    name,
    nickname: nick,
    quadrant: quad,
    arch: t.q <= 2 ? 'upper' : 'lower',
    side: t.q === 1 || t.q === 4 ? 'right' : 'left',
    dentition: L.dentition[set],
    type: L.type[toothType(t)],
    eruption: `${lo}–${hi} ${t.primary ? L.months : L.years}`,
  };
}
