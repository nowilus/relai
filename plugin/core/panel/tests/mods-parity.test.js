'use strict';

// Jedno zrodlo, jeden format (AUDYT_MODOW Z6): trzy paski nad promptem maja ten sam `fmt.ts`, te sama
// siatke `bar-card.tsx` i to samo rysowanie slow i przyciskow `bar-draw.tsx` (USPRAWNIENIA_PANELU E8),
// bajt w bajt po zamianie CRLF na LF. Plugin importuje tylko pliki z wlasnego folderu
// (P-017 pkt 1), wiec kopii jest kilka, a pilnuje ich ten test.
// Od NOWY_WYGLAD E4 tak samo czesci Szlaku w panelach modow: `trail-draw.tsx` nalezy do panel/,
// `trail-how.ts` i `trail-rows.tsx` do mods/, a dwa pliki `*-fixture.ts` sluza tylko testom.
// Druga strona kontroli: zmiana podlozona w pamieci musi zostac zgloszona.

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');

const ROOT = path.resolve(__dirname, '..', '..', '..', '..');
const TRAIL = ['mods', 'progress', 'effort', 'input-router', 'model-router', 'browser', 'research'];
const SHARED = {
  'fmt.ts': ['panel', 'progress', 'cache-keeper'],
  'bar-card.tsx': ['panel', 'progress', 'cache-keeper'],
  'bar-draw.tsx': ['panel', 'cache-keeper', ...TRAIL],
  'trail-draw.tsx': ['panel', ...TRAIL],
  'drawn-fixture.ts': ['panel', ...TRAIL],
  'trail-how.ts': TRAIL,
  'trail-fixture.ts': TRAIL,
  'trail-rows.tsx': ['mods', 'input-router', 'model-router'],
};

const normalize = (text) => text.replace(/\r\n/g, '\n');
const read = (plugin, file) => normalize(fs.readFileSync(path.join(ROOT, plugin, 'hooks', file), 'utf8'));

// The plugins whose copy differs from the first one's; empty when all agree
function differing(copies) {
  const [first, ...rest] = copies;
  return rest.filter((c) => c.text !== first.text).map((c) => c.plugin);
}

for (const [file, plugins] of Object.entries(SHARED)) {
  test(`${file} is the same in ${plugins.join(', ')}`, () => {
    const copies = plugins.map((plugin) => ({ plugin, text: read(plugin, file) }));
    assert.ok(copies[0].text.length > 0, `${file} is empty`);
    assert.deepEqual(differing(copies), []);
  });

  test(`a changed copy of ${file} is reported (planted difference)`, () => {
    const copies = plugins.map((plugin) => ({ plugin, text: read(plugin, file) }));
    const last = plugins.at(-1);
    const planted = copies.map((c) => (c.plugin === last ? { ...c, text: c.text.replace('export ', 'export  ') } : c));
    assert.notEqual(planted.at(-1).text, copies.at(-1).text, 'the plant did not change the copy');
    assert.deepEqual(differing(planted), [last]);
  });
}

// cache-keeper reads its core from hooks/relai/ and has no trail pane: its fixture is a file of its own
const OWN = { 'drawn-fixture.ts': ['cache-keeper'] };

// A copy nobody lists here would drift in silence
test('every mod that carries a shared file is on its list', () => {
  const mods = fs.readdirSync(ROOT).filter((d) => fs.existsSync(path.join(ROOT, d, 'hooks', 'hooks.json')));
  assert.ok(mods.includes('cache-keeper') && mods.includes('research'), 'the search for mods found too few');
  for (const [file, plugins] of Object.entries(SHARED)) {
    const carriers = mods.filter((m) => fs.existsSync(path.join(ROOT, m, 'hooks', file)) && !(OWN[file] ?? []).includes(m));
    assert.deepEqual(carriers, [...plugins].sort(), file);
  }
});

test('a CRLF copy counts as the same (line endings are not a difference)', () => {
  const text = read('panel', 'fmt.ts');
  const crlf = text.replace(/\n/g, '\r\n');
  assert.notEqual(crlf, text);
  assert.deepEqual(differing([{ plugin: 'a', text }, { plugin: 'b', text: normalize(crlf) }]), []);
});
