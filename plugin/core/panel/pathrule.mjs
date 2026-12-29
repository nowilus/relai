// RelAI core / panel: pathrule — the thin line, drawn by hand, that parts two RelAI bars above the prompt
// (USPRAWNIENIA_PANELU E8, Łukasz 2026-12-23): a trodden path seen from afar, a little more than a stroke, uneven as a pen
// leaves it, with a blade of grass or a pebble here and there. It parts and does not draw the eye, so it is quieter than
// anything in the bars. Drawn in real pixels for the width it gets, never stretched, so it stays sharp; `seed` gives the
// line under each bar a hand of its own. Pure functions; same ESM rule and same copy as plan-state.mjs.

import { translator } from './lang.mjs';
import { EN } from './words-draw.mjs';

const tr = translator(EN);

export const PATH_HEIGHT = 14;
const MIDDLE = 8;
/** How far the line strays from its middle, and its thickness where the pen is light and where it leans. */
const STRAY = 2;
const THIN = 1.3;
const THICK = 3.2;
/** CSS px over which the line comes in at one end and leaves at the other. */
const TAPER = 90;
/** CSS px between two small things by the way. */
const APART = Object.freeze({ least: 150, more: 150 });

const CSS = ':root{--road:#6d7890;--edge:#14171f;--hi:#aeb9cf;--grass:#5a9c69;--stone:#8792a8}'
  + '@media (prefers-color-scheme:light){:root{--road:#a9b3c5;--edge:#6a7488;--hi:#eef2f8;--grass:#5fa56f;--stone:#b9c2d1}}';

/** The same numbers 0..1 for the same seed. @param {number} seed @returns {() => number} */
function dice(seed) {
  let s = (seed * 7919 + 13) % 2147483647;
  return () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
}
const n = (/** @type {number} */ v) => String(Math.round(v * 100) / 100);

/** What may stand by the way, its foot at 0,0. */
const SMALL = Object.freeze([
  '<path d="M-2.6 .4Q-2.4 -1.6 -3.4 -3Q-1.6 -2.2 -.9 -.4Q-.8 -2.8 .2 -4.6Q1 -2.4 .8 -.4Q1.6 -2 3.2 -2.5Q2.2 -1 2.4 .4Z" fill="var(--grass)"/>',
  '<path d="M-2.4 .4Q-2.4 -1.8 -.6 -1.9Q1 -1.8 1 .4Z" fill="var(--stone)"/><path d="M2 .4Q2.1 -.9 3 -.9Q3.9 -.8 3.9 .4Z" fill="var(--stone)"/>',
  '<path d="M-1.6 .4Q-1.6 -1.2 -2.3 -2.4Q-.9 -1.8 -.4 -.3Q0 -2 1.1 -3.2Q1.4 -1.2 1.2 .4Z" fill="var(--grass)"/><path d="M2.6 .4Q2.7 -1 3.7 -1Q4.7 -.9 4.7 .4Z" fill="var(--stone)"/>',
]);

/** A smooth way through the points, by the middles between them. @param {readonly { x: number, y: number }[]} list */
function through(list) {
  let d = '';
  for (let i = 1; i < list.length - 1; i += 1) d += `Q${n(list[i].x)} ${n(list[i].y)} ${n((list[i].x + list[i + 1].x) / 2)} ${n((list[i].y + list[i + 1].y) / 2)}`;
  const last = /** @type {{ x: number, y: number }} */ (list.at(-1));
  return `${d}L${n(last.x)} ${n(last.y)}`;
}

/**
 * The line for a place of `px` CSS px.
 * @param {number} px @param {number} seed @returns {{ svg: string, width: number, height: number, alt: string }}
 */
export function pathRule(px, seed) {
  const width = Number.isFinite(px) ? Math.max(120, Math.floor(px)) : 120; // an unknown width would never end the line
  const r = dice(seed);
  const [a, b, c] = [r() * 6.3, r() * 6.3, r() * 6.3];
  const taper = Math.min(TAPER, width / 5);
  const yAt = (/** @type {number} */ x) => MIDDLE + STRAY * (0.5 * Math.sin(x / 37 + a) + 0.36 * Math.sin(x / 15 + b) + 0.14 * Math.sin(x / 7 + c));

  // ---------- the hand: where the line goes and how hard the pen leans ----------
  /** @type {{ x: number, y: number, w: number }[]} */
  const way = [];
  for (let x = 2; ;) {
    const press = Math.sqrt(Math.min(1, (x - 2) / taper, (width - 2 - x) / taper));
    way.push({ x, y: yAt(x) + (r() - 0.5) * 0.9, w: 0.3 + press * (THIN - 0.3 + (THICK - THIN) * (0.5 + 0.5 * Math.sin(x / 26 + c)) * (0.55 + 0.45 * r())) });
    if (x >= width - 2) break;
    x = Math.min(width - 2, x + 7 + r() * 7);
  }
  const shape = (/** @type {number} */ extra) => {
    const side = (/** @type {number} */ k) => way.map((p) => ({ x: p.x, y: p.y + k * (p.w / 2 + extra) }));
    const [up, down] = [side(-1), side(1).reverse()];
    return `M${n(up[0].x)} ${n(up[0].y)}${through(up)}L${n(down[0].x)} ${n(down[0].y)}${through(down)}Z`;
  };
  // Light on the upper edge, only where the line is thick enough to have one
  let light = '';
  for (let i = 1; i < way.length; i += 1) {
    const [p, q] = [way[i - 1], way[i]];
    if (Math.min(p.w, q.w) > 1.9) light += `M${n(p.x + 1)} ${n(p.y - p.w / 4)}L${n(q.x - 1)} ${n(q.y - q.w / 4)}`;
  }

  // ---------- a small thing here and there ----------
  let by = '';
  for (let x = taper + r() * APART.more; x < width - taper; x += APART.least + r() * APART.more) {
    const under = way.reduce((best, p) => (Math.abs(p.x - x) < Math.abs(best.x - x) ? p : best));
    by += `<g transform="translate(${n(under.x)} ${n(under.y - under.w / 2 - 0.4)})${r() < 0.5 ? ' scale(-1.35 1.35)' : ' scale(1.35)'}">${SMALL[Math.floor(r() * SMALL.length)]}</g>`;
  }

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${PATH_HEIGHT}"><style>${CSS}</style>${by}`
    + `<path d="${shape(0.7)}" fill="var(--edge)"/><path d="${shape(0)}" fill="var(--road)"/><path d="${light}" fill="none" stroke="var(--hi)" stroke-width=".7" stroke-linecap="round" opacity=".8"/></svg>`;
  return { svg, width, height: PATH_HEIGHT, alt: tr`kreska między paskami RelAI` };
}
