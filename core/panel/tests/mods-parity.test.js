'use strict';

// Jedno zrodlo, jeden format (AUDYT_MODOW Z6): trzy paski nad promptem maja ten sam `fmt.ts`, te sama
// siatke `bar-card.tsx` i to samo rysowanie slow i przyciskow `bar-draw.tsx` (USPRAWNIENIA_PANELU E8),
// bajt w bajt po zamianie CRLF na LF. Plugin importuje tylko pliki z wlasnego folderu
// (P-017 pkt 1), wiec kopii jest kilka, a pilnuje ich ten test.
// Druga strona kontroli: zmiana podlozona w pamieci musi zostac zgloszona.

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');

const ROOT = path.resolve(__dirname, '..', '..', '..');
const SHARED = {
  'fmt.ts': ['panel', 'progress', 'cache-keeper'],
  'bar-card.tsx': ['panel', 'progress', 'cache-keeper'],
  'bar-draw.tsx': ['panel', 'progress', 'cache-keeper'],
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
    const planted = copies.map((c) => (c.plugin === 'cache-keeper' ? { ...c, text: c.text.replace('export function', 'export  function') } : c));
    assert.notEqual(planted.at(-1).text, copies.at(-1).text, 'the plant did not change the copy');
    assert.deepEqual(differing(planted), ['cache-keeper']);
  });
}

test('a CRLF copy counts as the same (line endings are not a difference)', () => {
  const text = read('panel', 'fmt.ts');
  const crlf = text.replace(/\n/g, '\r\n');
  assert.notEqual(crlf, text);
  assert.deepEqual(differing([{ plugin: 'a', text }, { plugin: 'b', text: normalize(crlf) }]), []);
});
