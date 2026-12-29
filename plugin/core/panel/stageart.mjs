// RelAI core / panel: stageart — the stages of a plan as a winding road (USPRAWNIENIA_PANELU E8, Aneks C): green behind,
// the marker where we are, bare ahead, a flag at the end. What a stage is reads first: its stop is the largest thing in
// its tile; the trees and the rocks stand beside, dimmed, and never beside the marker. What the road crosses (a brook, a
// pond) stands on the border of two tiles, half of it in each, so the road has room for it and is never cut.
//
// A stage is a drawing of its own, pressed on its own, so the road is laid tile by tile. It crosses the border of two
// tiles level and at one height, which both read from CROSS by the stage's number in the plan: a tile looks the same
// whatever row or window it stands in. Pure functions; same ESM rule and same copy as plan-state.mjs.

import { WORD_CSS, fit, letters } from './drawntext.mjs';

const INK = '#0c0e18';
/** @typedef {'done' | 'now' | 'ready' | 'wait' | 'skipped'} StageState */
/**
 * `at` is the stage's number in the plan. `way`: whether the road comes in and goes out, and whether it was walked.
 * `count`: the tile stands for that many stages out of sight.
 * @typedef {{ id: string, at: number, state: StageState, isChosen: boolean, isLast: boolean,
 *   way: { in: 'none' | 'bare' | 'walked', out: 'none' | 'bare' | 'walked' }, count?: number }} StageTile
 */
/** CSS px; 40 stays whole at 125, 150 and 175 % of the screen, so two tiles meet without a seam. */
export const STAGE_TILE = Object.freeze({ width: 40, height: 66 });
const { width: W, height: H } = STAGE_TILE;
const CAPTION = 10.5;

const CSS = `${WORD_CSS}:root{--road:#59647c;--lane:rgba(255,255,255,.3);--rim:#8792a8;--stop:#262c3a;--on:rgba(255,255,255,.17);--pool:#28566e;--wood:#7d6248}@media (prefers-color-scheme:light){:root{--road:#b3bbc9;--lane:rgba(30,40,60,.35);--rim:#7a8496;--stop:#fbfaf6;--on:rgba(0,0,0,.12);--pool:#a9cfdd;--wood:#cdb091}}`
  + '@media (prefers-reduced-motion:no-preference){@keyframes s-hop{0%,72%,100%{transform:none}81%{transform:translateY(-4px)}90%{transform:translateY(-1px)}}@keyframes s-up{0%{transform:translateY(0);opacity:0}30%{opacity:1}100%{transform:translateY(-9px);opacity:0}}@keyframes s-ring{0%{transform:scale(.5);opacity:.95}70%,100%{transform:scale(1.5);opacity:0}}.ring{animation:s-ring 2.8s ease-out infinite}.hop{animation:s-hop 2.8s ease-in-out infinite}.up{animation:s-up 2s ease-out infinite}}';
const GREEN = /** @type {const} */ (['#8fe39a', '#2f9b4c']);
const TEAL = /** @type {const} */ (['#5fe0f3', '#0f84b8']);
const AMBER = /** @type {const} */ (['#ffd983', '#e79a22']);
const grad = (/** @type {string} */ id, /** @type {readonly [string, string]} */ c) => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c[0]}"/><stop offset="1" stop-color="${c[1]}"/></linearGradient>`;

// ---------- the road ----------
/** The road's height at the border after a stage, uneven on purpose; the row repeats past its end. */
const CROSS = Object.freeze([45, 25, 42, 22, 46, 28, 47, 24, 40, 26]);
/** How far a bend reaches: past 1 the road turns back on itself. */
const BEND = Object.freeze([0.6, 1.05, 0.75, 1.2, 0.55, 0.95]);
/** What the road crosses at the border after a stage, and what stands beside a stage; two uneven rows, so a plan does not repeat itself. */
const CROSSED = Object.freeze(['', 'bridge', '', 'ford', '', '', 'bridge', '', '', 'ford', 'bridge']);
const LAND = Object.freeze(['tree', '', 'rock', 'tree', 'tree', '', 'rock']);
const crossAt = (/** @type {number} */ i) => CROSS[((i % CROSS.length) + CROSS.length) % CROSS.length];

/** @typedef {readonly [number, number]} Point */
const mix = (/** @type {Point} */ a, /** @type {Point} */ b, t = 0.5) => /** @type {Point} */ ([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
const xy = (/** @type {Point} */ p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`;

/** The road of a stage, cut where the stage stands: the way in, the place, the way out. @param {number} at */
function road(at) {
  const bend = BEND[at % BEND.length];
  /** @type {Point[]} */
  const p = [[0, crossAt(at - 1)], [W * bend, crossAt(at - 1)], [W * (1 - bend), crossAt(at)], [W, crossAt(at)]];
  const [ab, bc, cd] = [mix(p[0], p[1]), mix(p[1], p[2]), mix(p[2], p[3])];
  const [abc, bcd] = [mix(ab, bc), mix(bc, cd)];
  const place = mix(abc, bcd);
  return { place, wayIn: [p[0], ab, abc, place], wayOut: [place, bcd, cd, p[3]] };
}
/** Where a stage stands on its tile, in the tile's px. @param {number} at @returns {Point} */
export const stagePlace = (at) => road(at).place;
/** One half of a stage's road; it runs a little past the border, so no edge of it shows there. */
function way(/** @type {Point[]} */ c, /** @type {boolean} */ isWalked, /** @type {'in' | 'out'} */ side) {
  const d = side === 'in' ? `M-2 ${c[0][1]}H0C${xy(c[1])} ${xy(c[2])} ${xy(c[3])}` : `M${xy(c[0])}C${xy(c[1])} ${xy(c[2])} ${xy(c[3])}h2`;
  const line = (/** @type {string} */ color, /** @type {number} */ width, extra = '') => `<path d="${d}" stroke="${color}" stroke-width="${width}"${extra}/>`;
  return `<g fill="none">${line(INK, 8)}${line(isWalked ? '#5cc46f' : 'var(--road)', 5)}${line(isWalked ? 'rgba(255,255,255,.6)' : 'var(--lane)', 1, ' stroke-dasharray="2.6 3.2"')}</g>`;
}

// ---------- beside the road ----------
const tree = (/** @type {number} */ x, /** @type {number} */ y, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"><path d="M-1.2 0h2.4v3h-2.4z" fill="#8a5a33"/><path d="M0 -13L4.6 -5.6H2.6L6 .6H-6L-2.6 -5.6H-4.6Z" fill="#3f9d5b"/></g>`;
const rock = (/** @type {number} */ x, /** @type {number} */ y, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"><path d="M-7.5 2L-4 -6 0 -9.5 3.6 -5.4 7.5 2Z" fill="#8792a8"/><path d="M-1.6 -8L0 -9.5 3.6 -5.4 1.4 -4.6 -.4 -5.8Z" fill="#dfe6f2" stroke-width="1"/></g>`;
/** A brook under a bridge: the water below the road, the planks over it. */
const brook = (/** @type {number} */ x, /** @type {number} */ y, /** @type {string} */ water) => [[INK, 7.6], [water, 4.8]].map(([color, w]) => `<path d="M${x - 1} ${y - 12}q3.4 3.4 0 7t0 7 0 7 0 4" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round"/>`).join('');
const planks = (/** @type {number} */ x, /** @type {number} */ y, /** @type {string} */ wood) => `<rect x="${x - 7}" y="${y - 5.2}" width="14" height="10.4" rx="2" fill="${wood}" stroke="${INK}" stroke-width="1.7"/><path d="M${x - 3.5} ${y - 4.6}v9.2M${x} ${y - 4.6}v9.2M${x + 3.5} ${y - 4.6}v9.2" stroke="${INK}" stroke-opacity=".5" stroke-width="1.1"/>`;
/** A pond over the road, and the stones that lead across. */
const pond = (/** @type {number} */ x, /** @type {number} */ y, /** @type {string} */ water, /** @type {string} */ stone) => `<path d="M${x - 9} ${y}c-.6 -5 3.6 -7.4 8 -6.8s9.6 1 9.8 6 -4 7.4 -9 7S${x - 8.6} ${y + 4.6} ${x - 9} ${y}Z" fill="${water}" stroke="${INK}" stroke-width="1.7"/>`
  + [[-5, 0.6], [0, -0.8], [5, 0.7]].map(([dx, dy]) => `<ellipse cx="${x + dx}" cy="${y + dy}" rx="2.1" ry="1.8" fill="${stone}" stroke="${INK}" stroke-width="1.1"/>`).join('');

/** What stands at a border of the tile, below the road and over it; both tiles of the border draw the same. */
function crossed(/** @type {number} */ border, /** @type {number} */ x, /** @type {'none' | 'bare' | 'walked'} */ road) {
  const kind = border < 0 || road === 'none' ? '' : CROSSED[border % CROSSED.length];
  const isWalked = road === 'walked';
  const water = isWalked ? '#38b6e0' : 'var(--pool)';
  const y = crossAt(border);
  if (kind === 'bridge') return { under: brook(x, y, water), over: planks(x, y, isWalked ? '#c58a4e' : 'var(--wood)') };
  return { under: '', over: kind === 'ford' ? pond(x, y, water, isWalked ? '#8fe39a' : 'var(--rim)') : '' };
}

/** The land in a corner the road leaves free: a tree over its low end, a rock under its high one. */
function sight(/** @type {StageTile} */ t) {
  const [left, right] = [crossAt(t.at - 1), crossAt(t.at)];
  const isRising = left > right;
  const kind = LAND[t.at % LAND.length];
  if (kind === 'tree') return tree(isRising ? 8 : W - 8, Math.max(15, Math.min(left, right) - 3), 0.8);
  const isWet = CROSSED[(isRising ? t.at : Math.max(0, t.at - 1)) % CROSSED.length] !== '';
  return kind === 'rock' && !isWet ? rock(isRising ? W - 7 : 7, Math.max(left, right) + 3, 0.72) : '';
}

// ---------- the stops ----------
const tick = `<g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M-3.6 .3L-1 3 4 -2.9" stroke="${INK}" stroke-width="4.4"/><path d="M-3.6 .3L-1 3 4 -2.9" stroke="#fff" stroke-width="2.3"/></g>`;
const pin = (/** @type {string} */ fill, /** @type {string} */ eye, /** @type {string} */ cls) => `<ellipse rx="7" ry="3.2" fill="${INK}" opacity=".6"/>${cls ? '<ellipse class="ring" rx="9" ry="4.4" fill="none" stroke="var(--here)" stroke-width="1.8"/>' : ''}<g class="${cls}"><path d="M0 0C-6.6 -8 -10.6 -11.4 -10.6 -16.4A10.6 10.6 0 0 1 10.6 -16.4C10.6 -11.4 6.6 -8 0 0Z" fill="${fill}" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>${eye}</g>`;
const FLAG = `<path d="M0 0V-20" stroke="${INK}" stroke-width="4.4" stroke-linecap="round"/><path d="M0 0V-20" stroke="#d9b27a" stroke-width="2" stroke-linecap="round"/><path d="M1 -20.4h13l-3.4 4.4 3.4 4.4H1Z" fill="#ff8a6d" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>`;

function stop(/** @type {StageTile} */ t) {
  if (t.count) {
    const isDone = t.state === 'done';
    return `<circle r="10" fill="${isDone ? 'url(#g)' : 'var(--stop)'}" stroke="${INK}" stroke-width="2.4"/>${letters(`${isDone ? '' : '+'}${t.count}`, 10, { x: 0, y: 3.6, isCentred: true, attrs: `fill="${isDone ? '#fff' : 'var(--t)'}"${isDone ? ` stroke="${INK}" stroke-opacity=".5" stroke-width="26" paint-order="stroke"` : ''}` })}`;
  }
  if (t.state === 'now') return pin('url(#t)', `<circle cy="-16.6" r="4.7" fill="#fff" stroke="${INK}" stroke-width="1.7"/>`, 'hop');
  if (t.state === 'ready') return pin('url(#a)', `<path d="M-2.8 -21L4.4 -16.6 -2.8 -12.2Z" fill="#fff" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>`, '');
  if (t.state === 'done') return `${t.isLast ? FLAG : ''}<circle r="8.6" fill="url(#g)" stroke="${INK}" stroke-width="2.4"/>${tick}`;
  if (t.state === 'skipped') return `<circle r="6.6" fill="var(--stop)" stroke="${INK}" stroke-width="2.4"/><path d="M-3 0H3" stroke="var(--rim)" stroke-width="2.2" stroke-linecap="round"/>`;
  return `${t.isLast ? FLAG : ''}<circle r="6.6" fill="var(--stop)" stroke="${INK}" stroke-width="2.4"/><circle r="4" fill="none" stroke="var(--rim)" stroke-width="1.8"/>`;
}

/** One stage as a tile; the chosen one stands on a plate drawn inside. @param {StageTile} t @returns {string} */
export function stageTileSvg(t) {
  const { place: [x, y], wayIn, wayOut } = road(t.at);
  const isCalm = t.state === 'now' || t.state === 'ready' || t.isChosen || Boolean(t.count);
  const land = isCalm ? '' : `<g opacity="${t.state === 'wait' ? 0.35 : 0.62}">${sight(t)}</g>`;
  const borders = [crossed(t.at - 1, 0, t.way.in), crossed(t.at, W, t.way.out)];
  const ways = (t.way.in === 'none' ? '' : way(wayIn, t.way.in === 'walked', 'in')) + (t.way.out === 'none' ? '' : way(wayOut, t.way.out === 'walked', 'out'));
  const tone = t.state === 'now' ? 'here' : t.state === 'ready' ? 'run' : t.isChosen ? 't' : 'm';
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><style>${CSS}</style><defs>${grad('g', GREEN)}${grad('t', TEAL)}${grad('a', AMBER)}</defs>`
    + (t.isChosen ? `<rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="8" fill="var(--on)"/>` : '')
    + `${land}${borders[0].under}${borders[1].under}<g>${ways}</g>${borders[0].over}${borders[1].over}<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})">${stop(t)}</g>`
    + `${t.count ? '' : letters(fit(t.id, CAPTION, W - 2), CAPTION, { x: W / 2, y: H - 3.4, isCentred: true, attrs: `fill="var(--${tone})"` })}</svg>`;
}

/** How far a stage is: a thin pipe with a notch a point. @param {number} done @param {number} all @param {number} width @returns {{ svg: string, width: number, height: number }} */
export function pointsPipe(done, all, width) {
  const height = 14;
  const room = width - 4;
  const end = all ? (room * Math.min(done, all)) / all : 0;
  const step = room / Math.max(1, all);
  const notches = step >= 5 ? Array.from({ length: Math.max(0, all - 1) }, (_, i) => `<path d="M${(2 + step * (i + 1)).toFixed(1)} 4.4v5.2" stroke="${INK}" stroke-opacity=".45"/>`).join('') : '';
  const bubbles = done > 0 && done < all && end > 12 ? [[-4, 1.6, 0], [3, 1.2, -0.7], [0, 1.4, -1.3]].map(([dx, r, d]) => `<circle class="up" cx="${(end - 4 + dx).toFixed(1)}" cy="10" r="${r}" fill="#e6fdff" style="animation-delay:${d}s"/>`).join('') : '';
  return {
    width, height,
    svg: `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><style>${CSS}</style><defs>${grad('t', TEAL)}<clipPath id="c"><rect x="2" y="2" width="${room}" height="10" rx="5"/></clipPath></defs><rect x="2" y="2" width="${room}" height="10" rx="5" fill="var(--stop)"/><g clip-path="url(#c)"><rect x="2" y="2" width="${end.toFixed(1)}" height="10" fill="url(#t)"/>${bubbles}</g>${notches}<path d="M8 4.6H${width - 8}" stroke="#fff" stroke-opacity=".4" stroke-width="1.4" stroke-linecap="round"/><rect x="1.2" y="1.2" width="${width - 2.4}" height="11.6" rx="5.8" fill="none" stroke="${INK}" stroke-width="2"/></svg>`,
  };
}
