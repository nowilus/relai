// RelAI core / panel: objectrow — a row of drawn objects (slurps.mjs), each with a small muted label and its value beside
// it, never on it: the cache bar and the figures of an agent in the agents' bar (USPRAWNIENIA_PANELU E8, Aneks C). The
// full words stand in the object's <title>, which the app shows as its own tooltip. Pure functions; same ESM rule and same
// copy as plan-state.mjs.

import { letters, measure } from './drawntext.mjs';
import { SLURP_CSS, SLURP_DEFS, TALL } from './slurps.mjs';

/**
 * One object of a row: `drawing` its inner SVG and `width` the drawing's units, `note` a third small line.
 * @typedef {{ key: string, drawing: string, width: number, label: string, value: string, tone: import('./slurps.mjs').Tone, title: string, note?: string }} RowObject
 */
/**
 * CSS px: `icon` the column of the object, `label`, `value`, `note` the fonts.
 * @typedef {{ height: number, icon: number, label: number, value: number, note: number }} RowSize
 */
/** @type {RowSize} */
const USUAL = Object.freeze({ height: 40, icon: 44, label: 10, value: 13, note: 9 });
/** For a narrow window. @type {RowSize} */
const SMALL = Object.freeze({ height: 31, icon: 35, label: 9, value: 11.5, note: 8.5 });
const GAP = 12; // px between a value and the next object
const ROW_GAP = 5;
const HEADROOM = 26; // units over an object for its sparkles
const MAX_COLUMNS = 3; // of a row too narrow to stand as one; its rows are the low ones, for a bar spends no height

const esc = (/** @type {string} */ s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const n = (/** @type {number} */ v) => Number(v.toFixed(2));

/** @param {RowObject} o @param {RowSize} s @returns {number} */
const widthOf = (o, s) => s.icon + Math.max(measure(o.label, s.label), measure(o.value, s.value), measure(o.note ?? '', s.note)) + GAP;

/**
 * One row over the whole width while every object fits, first in the usual size, then in the small one; a narrower place
 * goes to rows of equal columns. Positions are shares of the width, 0..100.
 * @param {readonly RowObject[]} objects @param {number} maxPx
 * @returns {{ size: RowSize, rows: { o: RowObject, x: number, width: number }[][] }}
 */
export function rowLayout(objects, maxPx) {
  for (const size of [USUAL, SMALL]) {
    const widths = objects.map((o) => widthOf(o, size));
    const sum = widths.reduce((a, b) => a + b, 0);
    if (sum > maxPx) continue;
    let at = 0;
    const row = objects.map((o, i) => { const x = at; at += widths[i]; return { o, x: (x / sum) * 100, width: (widths[i] / sum) * 100 }; });
    return { size, rows: row.length ? [row] : [] };
  }
  const widest = Math.max(1, ...objects.map((o) => widthOf(o, SMALL)));
  const cols = Math.max(1, Math.min(MAX_COLUMNS, Math.floor(maxPx / widest)));
  /** @type {{ o: RowObject, x: number, width: number }[][]} */
  const rows = [];
  objects.forEach((o, i) => {
    const r = Math.floor(i / cols);
    rows[r] = [...(rows[r] ?? []), { o, x: ((i % cols) / cols) * 100, width: 100 / cols }];
  });
  return { size: SMALL, rows };
}

/**
 * The row as one interactive Svg, `width="100%"`, with no background of its own.
 * @param {readonly RowObject[]} objects @param {number} maxPx
 * @returns {{ svg: string, height: number }}
 */
export function objectRow(objects, maxPx) {
  const { size: s, rows } = rowLayout(objects, maxPx);
  const k = s.height / (TALL + HEADROOM);
  const body = rows.map((row, r) => row.map(({ o, x, width }) => {
    const left = (s.icon - 4 - o.width * k) / 2;
    const [y1, y2, y3] = o.note ? [0.28, 0.6, 0.88] : [0.42, 0.76, 0];
    const text = (/** @type {string} */ cls, /** @type {number} */ y, /** @type {number} */ font, /** @type {string} */ words) => `${letters(words, font, { x: s.icon, y: n(y * s.height), attrs: `class="${cls}"` })}`;
    return `<svg class="c o-${o.key}" x="${n(x)}%" y="${n(r * (s.height + ROW_GAP))}" width="${n(width)}%" height="${s.height}" overflow="visible"><title>${esc(o.title)}</title>`
      + `<rect width="100%" height="${s.height}" fill="transparent"/><g transform="translate(${n(left)} ${n(HEADROOM * k)}) scale(${k.toFixed(4)})">${o.drawing}</g>`
      + text('l', y1, s.label, o.label) + text(`v v-${o.tone}`, y2, s.value, o.value) + (o.note ? text('l', y3, s.note, o.note) : '') + '</svg>';
  }).join('')).join('');
  const height = Math.round(rows.length * s.height + Math.max(0, rows.length - 1) * ROW_GAP);
  const css = ':root{--t:#f3f1ea;--m:#b9b5a9;--mid:#f0b84a;--bad:#ff8f70}@media (prefers-color-scheme:light){:root{--t:#1b1a17;--m:#5d5a51;--mid:#8a5a06;--bad:#a8321a}}'
    + ".l{fill:var(--m)}.v{fill:var(--t)}.v-mid{fill:var(--mid)}.v-bad{fill:var(--bad)}";
  return { svg: `<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="${height}"><style>${css}${SLURP_CSS}</style><defs>${SLURP_DEFS}</defs>${body}</svg>`, height };
}
