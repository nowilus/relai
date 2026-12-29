// On the screen there is no figure without a source. The words of the film (src/teksty.ts) carry no digit: a figure comes by a
// marker from manifest.json or from the film's day (src/dane/dzien.mjs), and each of those names its source. The words of the
// two cards are the product's; their figures must be the day's, too. The day itself must add up.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DZIEN, FAKTY, PUNKTY } from '../src/dane/dzien.mjs';
import { faktyFilmu, wstaw, znaczniki } from '../src/fakty.ts';
import { SLOWNIKI } from '../src/teksty.ts';
import { DEFAULT_THRESHOLD } from '../../../../../plugin/core/panel/limit-threshold.mjs';

const json = (p) => JSON.parse(readFileSync(new URL(p, import.meta.url), 'utf8'));
const manifest = json('../src/dane/manifest.json');
const okno = json('../src/dane/okno.json');
const fakty = faktyFilmu(manifest, FAKTY);
const napisy = (x) => (typeof x === 'string' ? [x] : Object.values(x).flatMap(napisy));
const liczby = (tekst) => tekst.match(/\d+(?:[.,:]\d+)*/g) ?? [];
const LICZEBNIKI = /(?<!\p{L})(dw(?:a|ie|óch|oje)|trzy|trzech|cztery|pię(?:ć|ciu)|sześć|siedem|osiem|dziewięć|dziesięć|szesna\p{L}+|two|three|four|five|six|seven|eight|nine|ten|sixteen)(?!\p{L})/iu;

/** Figures of `teksty` that none of the facts holds. */
const bezZrodla = (teksty, znane) => teksty.flatMap(liczby).filter((n) => !znane.includes(n));

test('no digit and no numeral stands in the dictionary itself', (t) => {
  const wszystkie = Object.values(SLOWNIKI).flatMap(napisy);
  assert.deepEqual(wszystkie.filter((s) => /\d/.test(s)), []);
  assert.deepEqual(wszystkie.filter((s) => LICZEBNIKI.test(s)), []);
  assert.ok(LICZEBNIKI.test('mamy szesnaście komend') && LICZEBNIKI.test('all three bars'), 'positive control');
  t.diagnostic(`${wszystkie.length} texts read`);
});

test('every marker has a fact, every fact a source, and every figure said comes from them', () => {
  for (const [nazwa, f] of Object.entries(fakty)) assert.ok(typeof f.zrodlo === 'string' && f.zrodlo.trim(), `${nazwa} has no source`);
  const znane = Object.values(fakty).flatMap((f) => liczby(String(f.wartosc)));
  for (const [jezyk, slownik] of Object.entries(SLOWNIKI)) {
    const teksty = napisy(slownik);
    assert.ok(teksty.flatMap(znaczniki).length >= 6, 'markers are read');
    assert.deepEqual(bezZrodla(teksty.map((s) => wstaw(s, fakty, jezyk)), znane), []);
  }
  assert.deepEqual(bezZrodla(['Gotowe są 4 z 5 punktów'], ['3', '5']), ['4'], 'positive control: a figure without a fact is found');
  assert.throws(() => wstaw('{brak} komend', fakty), /no fact for the marker/);
});

test('the figures of the two cards are the day\'s and the product\'s', () => {
  const { limit, gotowe } = DZIEN;
  const uzyte = parseInt(limit.MEASURES.find((m) => m.name === 'five').value, 10);
  // 14:52 is the hour of the card (skrypty/slowa.mjs); its reset stands `minutes` later
  const reset = 14 * 60 + 52 + limit.MEASURES.find((m) => m.name === 'reset').minutes;
  const godzina = `${Math.floor(reset / 60)}:${String(reset % 60).padStart(2, '0')}`;
  const znane = ['4', '6', String(gotowe.PROGRESS.total), String(DEFAULT_THRESHOLD), '5', `${uzyte},00`, `${uzyte}.00`, godzina];
  for (const karty of Object.values(okno.karty)) assert.deepEqual(bezZrodla(napisy(karty), znane), []);
  assert.ok(uzyte > DEFAULT_THRESHOLD, 'the card comes only over the threshold');
});

test('the day adds up: costs, measures, checks, and it only goes forward', () => {
  const pory = Object.entries(DZIEN);
  for (const [nazwa, d] of pory) {
    const suma = d.COSTS.stages.reduce((n, s) => n + s.usd, 0);
    assert.ok(Math.abs(suma - d.COSTS.session) < 0.005, `${nazwa}: parts ${suma}, session ${d.COSTS.session}`);
    assert.equal(d.COSTS.calls, d.COSTS.stages.reduce((n, s) => n + s.calls, 0), `${nazwa}: calls`);
    assert.equal(d.MEASURES.find((m) => m.name === 'cost').value, `$${d.COSTS.session.toFixed(2)}`, `${nazwa}: the coin and the costs`);
    for (const m of d.MEASURES.filter((x) => ['five', 'week', 'ctx'].includes(x.name))) assert.ok(Math.abs(m.left - (100 - Number(/(\d+) %/.exec(m.value)[1])) / 100) < 1e-9, `${nazwa}: ${m.name}`);
    assert.ok(d.PROGRESS.done <= d.PROGRESS.total && (d.PROGRESS.now || d.PROGRESS.next), nazwa);
  }
  const rosnie = (jak) => pory.map(([, d]) => jak(d)).every((v, i, a) => i === 0 || v >= a[i - 1]);
  assert.ok(rosnie((d) => d.COSTS.session) && rosnie((d) => d.DOCS.pl.length) && rosnie((d) => parseInt(d.MEASURES.find((m) => m.name === 'week').value, 10)));
});

test('the checks of the stages are word for word those of the page', () => {
  for (const jezyk of ['pl', 'en']) {
    const strona = json(`../../../../../site/tresc/${jezyk}.json`).plan.stages;
    const [E3, E4] = [strona[2].checks, strona[3].checks];
    assert.equal(E3.length, DZIEN.rano.PROGRESS.total);
    assert.equal(E4.length, DZIEN.gotowe.PROGRESS.total);
    assert.deepEqual([PUNKTY.odrzucona, PUNKTY.kwota].map((p) => p[jezyk]), E3.slice(3));
    assert.deepEqual([PUNKTY.zwrot, PUNKTY.widzi].map((p) => p[jezyk]), [E4[0], E4[2]]);
  }
});

test('nothing private is in the words or in the data', () => {
  const PRYWATNE = /[\w.+-]+@[\w-]+\.\w+|[A-Z]:[\\/]Users|\/home\/|[0-9a-f]{8}-[0-9a-f]{4}-/i;
  const teksty = [...napisy(SLOWNIKI), ...napisy(okno.karty), JSON.stringify(DZIEN)];
  assert.deepEqual(teksty.filter((s) => PRYWATNE.test(s)), []);
  assert.ok(PRYWATNE.test('C:/Users/ktos') && PRYWATNE.test('ktos@example.com'), 'positive control');
});
