// RelAI core / panel: scene-costs — the scene of "Koszty": the session's cost as a coin, the limits as slurps, the cache as
// a stopwatch (NOWY_WYGLAD E1, accepted by Łukasz 2026-12-23). Pure functions; same ESM rule and same copy as
// plan-state.mjs.

import { letters, measure } from './drawntext.mjs';
import { SLURP_CSS, SLURP_DEFS, TALL, coin, objectWidth, slurp, stopwatch } from './slurps.mjs';
import { isPlain, n, plain } from './trailkit.mjs';
import { WORDS_FROM, esc, plank, sceneIn } from './scene.mjs';

/** @typedef {{ key: 'cost' | 'five' | 'week' | 'cache', left: number | null, tone: 'ok' | 'mid' | 'bad' | 'none', value: string, label: string, title: string }} CostObject */

const [VALUE, LABEL, AIR, OVER] = [13, 10, 14, 26]; // sizes of the words, px between objects, what reaches over an object

const drawingOf = (/** @type {CostObject} */ x) => (x.key === 'cost' ? coin() : x.key === 'cache' ? stopwatch(x.left, x.tone) : slurp(x.key, x.left, x.tone));

/**
 * `objects` in the order of importance: the last ones leave first, for room and for the characters the tab has left.
 * @param {{ px: number, objects: readonly CostObject[], most?: number }} o
 */
export function sceneCosts(o) {
  const objects = o.objects.map((x) => ({ ...x, value: plain(x.value), label: plain(x.label) }));
  if (!objects.length || !isPlain(objects.flatMap((x) => [x.value, x.label]))) return null;
  return sceneIn(o.px, (height, keep) => {
    const hasWords = height >= WORDS_FROM;
    const tall = height - (hasWords ? 38 : 24);
    const k = tall / (TALL + OVER);
    const widthOf = (/** @type {CostObject} */ x) => Math.max(objectWidth(x.key) * k, measure(x.value, VALUE), hasWords ? measure(x.label, LABEL) : 0) + AIR;
    const wide = (/** @type {readonly CostObject[]} */ all) => all.reduce((s, x) => s + widthOf(x), 0);
    let shown = objects.slice(0, Math.max(1, Math.ceil(objects.length * keep)));
    while (shown.length > 1 && wide(shown) > o.px) shown = shown.slice(0, -1);
    const air = (o.px - wide(shown)) / shown.length;
    const y = height - (hasWords ? 35 : 21);
    const one = (/** @type {CostObject} */ x, /** @type {number} */ at) => {
      const w = widthOf(x) + air;
      const mid = at + w / 2;
      const said = (/** @type {string} */ words, /** @type {number} */ px, /** @type {number} */ line, /** @type {string} */ tone) => letters(words, px, { x: mid, y: line, isCentred: true, attrs: `fill="var(--${tone})"` });
      return `<g class="c"><title>${esc(x.title)}</title><rect x="${n(at)}" y="0" width="${n(w)}" height="${height}" fill="transparent"/>`
        + `<g transform="translate(${n(mid - (objectWidth(x.key) * k) / 2)} ${n(y - tall + OVER * k + 2)}) scale(${k.toFixed(4)})">${drawingOf(x)}</g>`
        + said(x.value, VALUE, hasWords ? height - 12 : height - 1, x.tone === 'bad' ? 'bad' : x.tone === 'mid' ? 'run' : 't')
        + (hasWords ? said(x.label, LABEL, height - 1, 'm') : '') + '</g>';
    };
    const body = shown.map((x, i) => one(x, wide(shown.slice(0, i)) + i * air)).join('');
    return { body: plank(o.px, y - 5) + body, css: SLURP_CSS, defs: SLURP_DEFS };
  }, o.most);
}
