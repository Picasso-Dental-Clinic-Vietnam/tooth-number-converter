import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  parse, convert, format, formatAll, parseList, allTeeth, archIndex, fromArchIndex, describe,
} from '../src/teeth.js';

test('FDI ↔ Universal, every permanent tooth', () => {
  const pairs = {
    18: 1, 17: 2, 16: 3, 15: 4, 14: 5, 13: 6, 12: 7, 11: 8,
    21: 9, 22: 10, 23: 11, 24: 12, 25: 13, 26: 14, 27: 15, 28: 16,
    38: 17, 37: 18, 36: 19, 35: 20, 34: 21, 33: 22, 32: 23, 31: 24,
    41: 25, 42: 26, 43: 27, 44: 28, 45: 29, 46: 30, 47: 31, 48: 32,
  };
  for (const [fdi, uni] of Object.entries(pairs)) {
    assert.equal(convert(fdi, 'universal', { numbers: 'fdi' }), String(uni), `FDI ${fdi}`);
    assert.equal(convert(String(uni), 'fdi', { numbers: 'universal' }), fdi, `Universal ${uni}`);
  }
});

test('FDI ↔ Universal, every primary tooth', () => {
  const pairs = {
    55: 'A', 54: 'B', 53: 'C', 52: 'D', 51: 'E', 61: 'F', 62: 'G', 63: 'H', 64: 'I', 65: 'J',
    75: 'K', 74: 'L', 73: 'M', 72: 'N', 71: 'O', 81: 'P', 82: 'Q', 83: 'R', 84: 'S', 85: 'T',
  };
  for (const [fdi, uni] of Object.entries(pairs)) {
    assert.equal(convert(fdi, 'universal'), uni);
    assert.equal(convert(uni, 'fdi'), fdi);
    assert.equal(convert(uni.toLowerCase(), 'fdi'), fdi);
  }
});

test('Palmer symbols and text', () => {
  assert.equal(convert('18', 'palmer', { numbers: 'fdi' }), '8┘');
  assert.equal(convert('26', 'palmer'), '└6');
  assert.equal(convert('36', 'palmer'), '┌6');
  assert.equal(convert('41', 'palmer'), '1┐');
  assert.equal(convert('55', 'palmer'), 'E┘');
  assert.equal(convert('36', 'palmer', { palmerStyle: 'text' }), 'LL6');
  assert.equal(convert('6┘', 'fdi'), '16');
  assert.equal(convert('└6', 'fdi'), '26');
  assert.equal(convert('┌6', 'fdi'), '36');
  assert.equal(convert('6┐', 'fdi'), '46');
  assert.equal(convert('6⏌', 'fdi'), '16');
  assert.equal(convert('⎾c', 'fdi'), '73');
});

test('Haderup', () => {
  assert.equal(convert('18', 'haderup', { numbers: 'fdi' }), '8+');
  assert.equal(convert('28', 'haderup'), '+8');
  assert.equal(convert('38', 'haderup'), '-8');
  assert.equal(convert('48', 'haderup'), '8-');
  assert.equal(convert('55', 'haderup'), '05+');
  assert.equal(convert('8+', 'fdi'), '18');
  assert.equal(convert('+8', 'fdi'), '28');
  assert.equal(convert('-8', 'fdi'), '38');
  assert.equal(convert('8−', 'fdi'), '48');
  assert.equal(convert('+03', 'fdi'), '63');
  assert.equal(parse('06+').ok, false, 'primary has no 6th tooth');
});

test('Alphanumeric', () => {
  assert.equal(convert('UR8', 'fdi'), '18');
  assert.equal(convert('ul 1', 'fdi'), '21');
  assert.equal(convert('6LL', 'fdi'), '36');
  assert.equal(convert('LRE', 'fdi'), '85');
  assert.equal(convert('46', 'alphanumeric'), 'LR6');
});

test('Ambiguous numbers', () => {
  const r = parse('11');
  assert.equal(r.ok, true);
  assert.equal(r.system, 'fdi');
  assert.equal(r.ambiguous, true);
  assert.equal(format(r.alternative.tooth, 'fdi'), '23');

  const u = parse('11', { prefer: 'universal' });
  assert.equal(format(u.tooth, 'fdi'), '23');

  assert.equal(parse('3').system, 'universal');
  assert.equal(parse('19').system, 'universal');
  assert.equal(parse('46').system, 'fdi');
  assert.equal(parse('46').ambiguous, undefined);
  assert.equal(convert('#11', 'fdi'), '23', '# forces Universal');
  assert.equal(convert('FDI:11', 'universal'), '8');
  assert.equal(convert('U 11', 'fdi'), '23');
  assert.equal(convert('tooth 36', 'universal'), '19');
});

test('Invalid input', () => {
  for (const bad of ['', '19x', '49', '56', '33', '0', 'Z', 'UR9', '9┘', 'URF', '#33', 'hello']) {
    const opts = bad === '33' ? { numbers: 'universal' } : {};
    assert.equal(parse(bad, opts).ok, false, bad);
  }
  assert.equal(parse('19', { numbers: 'fdi' }).ok, false);
  assert.equal(convert('nope', 'fdi'), null);
});

test('Round trip through every system', () => {
  for (const primary of [false, true]) {
    for (const t of allTeeth(primary)) {
      for (const [system, value] of Object.entries(formatAll(t))) {
        const numbers = system === 'universal' ? 'universal' : 'fdi';
        const r = parse(value, { numbers });
        assert.ok(r.ok, `${system} ${value}`);
        assert.deepEqual(r.tooth, t, `${system} ${value}`);
      }
      assert.deepEqual(fromArchIndex(archIndex(t), primary), t);
    }
  }
});

test('Lists and ranges', () => {
  const fdi = (s, o) => parseList(s, o).map((r) => (r.ok ? format(r.tooth, 'fdi') : `!${r.token}`));
  assert.deepEqual(fdi('18, 17; 16 UL 6 #19'), ['18', '17', '16', '26', '36']);
  assert.deepEqual(fdi('13-23'), ['13', '12', '11', '21', '22', '23']);
  assert.deepEqual(fdi('13 - 11'), ['13', '12', '11']);
  assert.deepEqual(fdi('48..45'), ['48', '47', '46', '45']);
  assert.deepEqual(fdi('A-C'), ['55', '54', '53']);
  assert.deepEqual(fdi('1 to 3', { numbers: 'universal' }), ['18', '17', '16']);
  assert.deepEqual(fdi('17-32'), ['38', '37', '36', '35', '34', '33', '32', '31', '41', '42', '43', '44', '45', '46', '47', '48']);
  assert.deepEqual(fdi('8+ +8 8- -8'), ['18', '28', '48', '38']);
  assert.deepEqual(fdi('16-36'), ['!16-36'], 'cannot cross arches');
  assert.deepEqual(fdi('foo 11'), ['!foo', '11']);
});

test('Descriptions', () => {
  const t = parse('36').tooth;
  assert.equal(describe(t).name, 'Lower left first molar');
  assert.equal(describe(t, 'vi').name, 'Răng hàm lớn thứ nhất hàm dưới bên trái');
  assert.equal(describe(t).eruption, '6–7 years');
  assert.equal(describe(parse('55').tooth).name, 'Upper right primary second molar');
  assert.equal(describe(parse('18').tooth).nickname, 'wisdom tooth');
  assert.equal(describe(parse('71').tooth).eruption, '6–10 months');
});

test('CommonJS build matches ESM', async () => {
  const { execFileSync } = await import('node:child_process');
  const { createRequire } = await import('node:module');
  execFileSync(process.execPath, [new URL('../scripts/build-cjs.mjs', import.meta.url).pathname]);
  const cjs = createRequire(import.meta.url)('../dist/teeth.cjs');
  assert.equal(cjs.convert('36', 'universal'), '19');
  assert.deepEqual(Object.keys(cjs).sort(), Object.keys(await import('../src/teeth.js')).sort());
});

test('CLI', async () => {
  const { execFileSync } = await import('node:child_process');
  const bin = new URL('../bin/tooth.js', import.meta.url).pathname;
  const run = (...a) => execFileSync(process.execPath, [bin, ...a], { encoding: 'utf8' }).trim();
  assert.equal(run('13-23', '--to', 'universal'), '6 7 8 9 10 11');
  assert.equal(run('#19', 'UL6', '--to', 'fdi'), '36 26');
  assert.match(run('36'), /Lower left first molar/);
  assert.equal(JSON.parse(run('46', '--json'))[0].palmer, '6┐');
  assert.throws(() => run('xx', '--to', 'fdi'));
});
