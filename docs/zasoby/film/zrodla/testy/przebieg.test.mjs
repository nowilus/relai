// The day holds together: every moment lies in its scene and in order, every drawing exists, a press lands while its target is
// there, both languages say the same things, and a sentence stays long enough to be read.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { FINAL, KAMERA, KARTY, KLIKI, NAPISY_OD, PANEL, PASKI, ROZMOWA, UJECIA, ZEJSCIE, sekunda, teraz } from '../src/przebieg.ts';
import { SCENY, chwila, dlugosc } from '../src/scenariusz.ts';
import { SLOWNIKI } from '../src/teksty.ts';
import { faktyFilmu, wstaw, znaczniki } from '../src/fakty.ts';
import { FAKTY } from '../src/dane/dzien.mjs';

const json = (p) => JSON.parse(readFileSync(new URL(p, import.meta.url), 'utf8'));
const okno = json('../src/dane/okno.json');
const fakty = faktyFilmu(json('../src/dane/manifest.json'), FAKTY);
const KONIEC = dlugosc(30) / 30;
const ZNAKOW_NA_SEKUNDE = 21; // subtitles for adults stay under this

test('moments are in order and inside their scenes', () => {
  for (const lista of [PASKI, PANEL, ROZMOWA, KLIKI, KAMERA]) {
    const czasy = lista.map((x) => sekunda(x.kiedy));
    assert.deepEqual(czasy, [...czasy].sort((a, b) => a - b));
    for (const { kiedy: [id, s] } of lista) assert.ok(s >= 0 && s < SCENY.find((x) => x.id === id).sekundy, `${id} ${s}`);
  }
  assert.throws(() => chwila('nieznana', 0), /no scene/);
});

test('every drawing and every shot named exists, in both languages', () => {
  for (const { co } of [...PASKI, ...PANEL]) for (const jezyk of ['pl', 'en']) assert.ok(okno.rysunki[jezyk][co], `${jezyk}/${co}`);
  for (const { co } of KAMERA) assert.ok(UJECIA[co], co);
  const uzyte = new Set([...PASKI, ...PANEL].map((x) => x.co));
  const zapas = Object.keys(okno.rysunki.pl).filter((n) => !uzyte.has(n) && !/^(karta|guzik)-/.test(n));
  assert.deepEqual(zapas, [], 'a drawing nobody shows');
});

test('a press comes while its target is on the screen', () => {
  const kiedy = Object.fromEntries(KLIKI.map((k) => [k.cel, sekunda(k.kiedy)]));
  assert.equal(teraz(PANEL, kiedy.uruchom).co, 'teraz-gotowe', 'the button of the stage is there');
  assert.ok(kiedy.uruchom <= sekunda(KARTY.start.od));
  for (const [cel, karta] of [['tak', KARTY.start], ['zapisz', KARTY.limit]]) assert.ok(sekunda(karta.od) + 0.5 < kiedy[cel] && kiedy[cel] <= sekunda(karta.do), cel);
});

test('Polish and English: the same keys, sentences and markers, and every line of the chat is said once', () => {
  const ksztalt = (x) => (typeof x === 'string' ? znaczniki(x).sort() : Array.isArray(x) ? x.map(ksztalt) : Object.fromEntries(Object.entries(x).map(([k, v]) => [k, ksztalt(v)])));
  assert.deepEqual(ksztalt(SLOWNIKI.en), ksztalt(SLOWNIKI.pl));
  assert.deepEqual(ROZMOWA.map((w) => w.co).sort(), Object.keys(SLOWNIKI.pl.rozmowa).sort());
  for (const [id, chwile] of Object.entries(NAPISY_OD)) assert.equal(chwile.length, SLOWNIKI.pl.napisy[id].length, id);
  assert.notDeepEqual(ksztalt({ a: '{komendy} x' }), ksztalt({ a: 'x' }), 'positive control');
});

test('a sentence over the picture stays long enough to be read', (t) => {
  const od = SCENY.flatMap(({ id }) => NAPISY_OD[id].map((s, i) => ({ id, i, s: chwila(id, s) })));
  let najszybciej = 0;
  od.forEach(({ id, i, s }, n) => {
    for (const jezyk of ['pl', 'en']) {
      const znaki = wstaw(SLOWNIKI[jezyk].napisy[id][i].join(' '), fakty, jezyk).length;
      const tempo = znaki / ((od[n + 1]?.s ?? FINAL) - s - ZEJSCIE - 0.6);
      najszybciej = Math.max(najszybciej, tempo);
      assert.ok(tempo <= ZNAKOW_NA_SEKUNDE, `${jezyk} ${id} ${i}: ${tempo.toFixed(1)} characters a second`);
    }
  });
  t.diagnostic(`fastest sentence: ${najszybciej.toFixed(1)} characters a second; film ${KONIEC} s`);
});
