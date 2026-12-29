// RelAI core / panel: scene-docs — the scene of "Dokumenty": a shelf where the edited documents stand out by their name and
// a ribbon, and the rest stand thin behind (NOWY_WYGLAD E1, accepted by Łukasz 2026-12-23). Pure functions; same ESM rule
// and same copy as plan-state.mjs.

import { fit, isDrawable, letters, measure } from './drawntext.mjs';
import { pl, translator } from './lang.mjs';
import { EN } from './words-documents.mjs';
import { INK, n } from './trailkit.mjs';
import { WORDS_FROM, plank, sceneIn } from './scene.mjs';

/** @typedef {{ path: string, name: string, isEdited: boolean, isHot: boolean, isNew: boolean }} Book `isHot`: Claude changed it this turn */
/** @typedef {{ key: string, docs: readonly Book[] }} Group */
/** @typedef {{ key: string, all: readonly Book[], least: number, docs: Book[], used: number }} Part */

/** The spine of a group: its light and its deep. @type {Readonly<Record<string, readonly [string, string]>>} */
const SPINE = Object.freeze({
  core: ['#f2ae45', '#b9761c'], knowledge: ['#4fc3d9', '#1c7f98'], plan: ['#f08a68', '#b34f30'], plans: ['#b7a6ee', '#6f5db5'],
  other: ['#8fc98a', '#4a8a4c'], resources: ['#9fb0c8', '#5d6f8c'], archive: ['#c4a98a', '#83684a'],
});
/** @type {Readonly<Record<string, string>>} */
const SHORT = Object.freeze({ core: pl('Rdzeń'), knowledge: pl('Wiedza'), plan: pl('Plan'), plans: pl('Plany'), other: pl('Inne'), resources: pl('Zasoby'), archive: pl('Archiwum') });
const tr = translator(EN);
const NAMED = 18; // edited documents past that many: their names would only be noise
const EDITED = 17; // px of an edited one
const REST = 40; // px for the count of those out of sight
const HOT = '@media (prefers-reduced-motion:no-preference){@keyframes hot{0%,100%{transform:none}25%{transform:rotate(-7deg) translateY(-3px)}60%{transform:rotate(5deg)}}.hot{animation:hot .7s ease-in-out 3}}';

const hash = (/** @type {string} */ s) => [...s].reduce((sum, c) => (sum * 31 + c.charCodeAt(0)) >>> 0, 7);
const thin = (/** @type {Book} */ d) => 6 + (hash(d.path) % 4);
const wordOf = (/** @type {string} */ key) => tr(SHORT[key] ?? key);

/** Which documents stand: every edited one the place holds, then the rest, a fair share a group. @param {readonly Group[]} all @param {number} px @param {(key: string) => number} labelOf */
export function shelve(all, px, labelOf) {
  /** @type {Part[]} */
  const parts = [];
  let room = px - REST;
  for (const g of [...all].sort((a, b) => Number(b.docs.some((d) => d.isEdited)) - Number(a.docs.some((d) => d.isEdited)))) {
    const need = Math.max(labelOf(g.key), 30) + 8;
    if (need > room) break;
    room -= need;
    parts.push({ key: g.key, all: g.docs, least: need - 8, docs: [], used: 0 });
  }
  const give = (/** @type {(d: Book) => boolean} */ pick, /** @type {(d: Book) => number} */ w) => {
    let isMore = true;
    while (isMore) {
      isMore = false;
      for (const g of parts) {
        const d = g.all.find((x) => !g.docs.includes(x) && pick(x));
        if (!d) continue;
        const cost = Math.max(0, g.used + w(d) - g.least);
        if (cost > room) continue;
        room -= cost;
        g.least += cost;
        g.used += w(d);
        g.docs.push(d);
        isMore = true;
      }
    }
  };
  give((d) => d.isEdited, () => EDITED);
  give((d) => !d.isEdited, thin);
  const order = all.map((g) => g.key);
  return parts.sort((a, b) => order.indexOf(a.key) - order.indexOf(b.key));
}

/** One document on the shelf. @param {Book} d @param {number} x @param {{ base: number, tall: number, isNamed: boolean, hasWords: boolean, isMoving: boolean, spine: readonly [string, string] }} o */
function book(d, x, o) {
  const [bright, deep] = o.spine;
  const w = d.isEdited ? EDITED : thin(d);
  const h = d.isEdited ? o.tall : o.tall * (0.62 + (hash(d.path) % 7) * 0.035);
  const y = o.base - h - (d.isEdited ? 7 : 0);
  if (!d.isEdited) return `<rect x="${n(x + 0.6)}" y="${n(y)}" width="${n(w - 1.2)}" height="${n(h)}" rx="1.6" fill="${deep}" opacity="var(--dim)"/><path d="M${n(x + 1.8)} ${n(y + 6)}h${n(w - 3.6)}" stroke="${bright}" stroke-opacity=".7" stroke-width="1.4"/>`;
  const title = d.name.replace(/\.[a-z]+$/i, '');
  const named = o.isNamed && isDrawable(title) ? `<g transform="translate(${n(x + w / 2 + 3.2)} ${n(y + h - 6)}) rotate(-90)">${letters(fit(title, 9.5, h - 16), 9.5, { x: 0, y: 0, attrs: `fill="${INK}"` })}</g>` : '';
  const ribbon = d.isNew ? '#4fae5f' : d.isHot ? '#ff6a4d' : '#fff3c0';
  return `<g${d.isHot && o.isMoving ? ' class="hot"' : ''} style="transform-origin:${n(x + w / 2)}px ${o.base}px"><rect x="${n(x + 1)}" y="${n(y)}" width="${n(w - 2)}" height="${n(h)}" rx="2.4" fill="${bright}" stroke="${INK}" stroke-width="1.8"/>`
    + `<path d="M${n(x + 5.4)} ${n(y - 5)}h6.2v${o.hasWords ? 12 : 9}l-3.1 -2.8 -3.1 2.8Z" fill="${ribbon}" stroke="${INK}" stroke-width="1.4" stroke-linejoin="round"/>${named}</g>`;
}

/** @param {{ px: number, isMoving: boolean, groups: readonly Group[], most?: number }} o */
export function sceneDocs(o) {
  const all = o.groups.filter((g) => g.docs.length);
  if (!all.length) return null;
  return sceneIn(o.px, (height) => {
    const hasWords = height >= WORDS_FROM;
    const base = height - (hasWords ? 22 : 9);
    const labelOf = (/** @type {string} */ key) => (hasWords ? measure(wordOf(key), 10) + 8 : 0);
    const parts = shelve(all, o.px, labelOf);
    const edited = parts.reduce((s, g) => s + g.docs.filter((d) => d.isEdited).length, 0);
    const look = { base, tall: base - 14, isNamed: edited <= NAMED && hasWords, hasWords, isMoving: o.isMoving };
    let x = 4;
    const body = parts.map((g) => {
      const from = x;
      const books = g.docs.map((d) => { const here = x; x += d.isEdited ? EDITED : thin(d); return book(d, here, { ...look, spine: SPINE[g.key] ?? /** @type {readonly [string, string]} */ (SPINE.other) }); }).join('');
      x = Math.max(x, from + labelOf(g.key)) + 8;
      return books + (hasWords ? letters(wordOf(g.key), 10, { x: from + 1, y: height - 2, attrs: `fill="var(--${g.docs.some((d) => d.isEdited) ? 't' : 'm'})"` }) : '');
    }).join('');
    const rest = all.reduce((s, g) => s + g.docs.length, 0) - parts.reduce((s, g) => s + g.docs.length, 0);
    const more = rest > 0 ? letters(`+${rest}`, 12, { x: o.px - 20, y: base - 8, isCentred: true, attrs: 'fill="var(--m)"' }) : '';
    return { body: plank(o.px, base) + body + more, css: body.includes('class="hot"') ? HOT : '' };
  }, o.most);
}
