// RelAI core / panel: trailkit — what every piece of the trail look draws with (NOWY_WYGLAD E2; chosen by Łukasz
// 2026-12-23, DESIGN.md 4.1b): the pen that writes each letter and icon once, colours by meaning for both looks of the
// app, the few motions, the road and its stops. Pure functions; same ESM rule and same copy as plan-state.mjs.

import { CAP, EM, LETTERS } from './letters.mjs';
import { fit, isDrawable, measure } from './drawntext.mjs';

/** @typedef {{ width: number, height: number, paths: readonly (readonly [string, string])[] }} IconArt */
/** @typedef {{ full: IconArt, small: IconArt }} PanelIcon */
/** @typedef {{ svg: string, width: number, height: number }} Drawing */
/** @typedef {'amber' | 'teal' | 'blue' | 'green' | 'clay' | 'stone'} Hue */

/** The engine shows a drawing of this many characters or more as its description only (P-089). */
export const MAX_CHARS = 131_072;
export const INK = '#0c0e18';
export const n = (/** @type {number} */ v) => Number(v.toFixed(1));

/** Colours by meaning: a light one and the one that carries. @type {Readonly<Record<Hue, readonly [string, string]>>} */
export const HUES = Object.freeze({
  amber: ['#ffd983', '#f2ae45'], teal: ['#8fe9f5', '#38b6d8'], blue: ['#a9ccff', '#4d8df0'],
  green: ['#b2ecb4', '#5cc46f'], clay: ['#ffb9a0', '#f08a68'], stone: ['#ccd5e4', '#93a1b8'],
});

/** Colours by name, in the dark and the light look: `t`, `m` words, `run`, `ok`, `bad` states, the rest grounds. */
export const VARS = Object.freeze({
  t: ['#f3f1ea', '#1b1a17'], m: ['#b9b5a9', '#5d5a51'], run: ['#f0b84a', '#8a5a06'], ok: ['#5cc46f', '#2a6d1c'],
  bad: ['#ff8f70', '#a8321a'], card2: ['#222b3d', '#f4f1ea'], road: ['#59647c', '#a7b0c0'],
  wood1: ['#6b4d31', '#b98d5c'], wood2: ['#8a6641', '#d9b585'], ground: ['#2b3a33', '#dfe6d6'], turf: ['#3f5c49', '#a9bf9c'],
  dim: ['.5', '.62'],
});

/** What moves, by class: its frames and how. Only where the system allows motion. */
const MOVES = Object.freeze({
  in: ['{from{transform:translateY(7px)}}', '.42s cubic-bezier(.2,.9,.3,1.35) both'],
  gr: ['{from{transform:scaleX(0)}}', '.7s .08s cubic-bezier(.2,.8,.2,1) both'],
  ring: ['{0%{opacity:.9;transform:scale(.9)}100%{opacity:0;transform:scale(1.28)}}', '1.1s ease-out infinite'],
  star: ['{0%,100%{opacity:.25;transform:scale(.6)}50%{opacity:1;transform:scale(1.1)}}', '1s ease-in-out infinite'],
  hop: ['{0%,100%{transform:none}25%{transform:translateY(-4px) rotate(-6deg)}55%{transform:translateY(0) rotate(5deg)}78%{transform:translateY(-1.5px)}}', '.9s ease-in-out infinite'],
});
const ORIGIN = Object.freeze({ gr: '0 50%', ring: '50% 50%', star: '50% 50%', hop: '50% 92%' });

/** The style of one drawing: only the colours and the motions its body uses; `own` is the part whose classes are ours. @param {string} body @param {string} [own] */
export function styleOf(body, own = body) {
  const used = Object.entries(VARS).filter(([k]) => body.includes(`var(--${k})`));
  const root = (/** @type {0 | 1} */ i) => `:root{${used.map(([k, v]) => `--${k}:${v[i]}`).join(';')}}`;
  const moves = Object.entries(MOVES).filter(([k]) => own.includes(`class="${k}"`));
  const origins = Object.entries(ORIGIN).filter(([k]) => moves.some(([m]) => m === k)).map(([k, at]) => `.${k}{transform-box:fill-box;transform-origin:${at}}`).join('');
  const motion = moves.map(([k, [frames, how]]) => `@keyframes ${k}${frames}.${k}{animation:${k} ${how}}`).join('');
  const css = (used.length ? `${root(0)}@media (prefers-color-scheme:light){${root(1)}}` : '') + origins
    + (motion ? `@media (prefers-reduced-motion:no-preference){${motion}}` : '');
  return css ? `<style>${css}</style>` : '';
}

/** Quotes weigh twice in a tree: a drawing without apostrophes of its own is written with them. @param {string} svg */
export const light = (svg) => (svg.includes("'") ? svg : svg.replaceAll('"', "'"));

/** The largest size, CSS px, that takes the simpler icon. */
export const SMALL_ICON = 34;
const shapes = (/** @type {IconArt} */ art) => art.paths.map(([c, d]) => `<path fill="${c}" stroke="${c}" d="${d}"/>`).join('');
const sizeIn = (/** @type {IconArt} */ a, /** @type {number} */ px) => Math.min(px / a.height, (px * 1.18) / a.width);

/** One icon as a drawing of its own, `px` square. @param {PanelIcon} icon @param {number} px @returns {Drawing} */
export function iconSvg(icon, px) {
  const a = px <= SMALL_ICON ? icon.small : icon.full;
  const k = Math.min(px / a.height, px / a.width);
  const at = `translate(${n((px - a.width * k) / 2)} ${n((px - a.height * k) / 2)}) scale(${k.toFixed(4)})`;
  return { svg: light(`<svg xmlns="http://www.w3.org/2000/svg" width="${px}" height="${px}" viewBox="0 0 ${px} ${px}"><g transform="${at}" stroke-width="1" stroke-linejoin="round" fill-rule="evenodd">${shapes(a)}</g></svg>`), width: px, height: px };
}

/** One drawing being made: each letter and each icon is written once and used by reference. */
export function pen() {
  /** @type {Map<string, string>} */
  const glyphs = new Map();
  /** @type {Map<IconArt, string>} */
  const icons = new Map();
  /**
   * Words on a baseline; `at` says what `x` is of them, `max` cuts them with an ellipsis.
   * @param {string} words @param {number} px @param {number} x @param {number} y @param {string} fill
   * @param {{ at?: 'end' | 'mid', max?: number }} [o]
   */
  const say = (words, px, x, y, fill, o = {}) => {
    const said = o.max === undefined ? words : fit(words, px, o.max);
    const k = (px * 0.7) / CAP;
    const from = o.at === 'end' ? x - measure(said, px) : o.at === 'mid' ? x - measure(said, px) / 2 : x;
    let at = 0;
    const body = [...said].map((c) => {
      const [outline, advance] = LETTERS[c] ?? ['', EM / 2];
      const here = at;
      at += advance;
      if (!outline) return '';
      if (!glyphs.has(c)) glyphs.set(c, `g${glyphs.size}`);
      return `<use href="#${glyphs.get(c)}" x="${Math.round(here)}"/>`;
    }).join('');
    return `<g fill="${fill}" transform="translate(${n(from)} ${n(y)}) scale(${k.toFixed(4)} ${(-k).toFixed(4)})">${body}</g>`;
  };
  /** An icon by its middle. @param {PanelIcon} icon @param {number} cx @param {number} cy @param {number} px @param {boolean} [isSimple] */
  const put = (icon, cx, cy, px, isSimple = false) => {
    const a = isSimple || px <= SMALL_ICON ? icon.small : icon.full;
    if (!icons.has(a)) icons.set(a, `i${icons.size}`);
    const k = sizeIn(a, px);
    return `<use href="#${icons.get(a)}" transform="translate(${n(cx - (a.width * k) / 2)} ${n(cy - (a.height * k) / 2)}) scale(${k.toFixed(4)})"/>`;
  };
  /** The letters and icons used so far, for a drawing put together elsewhere. */
  const defs = () => [...icons].map(([art, id]) => `<g id="${id}" stroke-width="1" stroke-linejoin="round" fill-rule="evenodd">${shapes(art)}</g>`).join('')
    + [...glyphs].map(([c, id]) => `<path id="${id}" d="${LETTERS[c]?.[0] ?? ''}"/>`).join('');
  /** The drawing, with what it used. @param {number} w @param {number} h @param {string} body */
  const done = (w, h, body) => light(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${styleOf(body)}<defs>${defs()}</defs>${body}</svg>`);
  return { say, put, defs, done };
}

/** A drawing of nothing: it gives a hot field its size. @param {number} w @param {number} h */
export const blank = (w, h) => light(`<svg xmlns="http://www.w3.org/2000/svg" width="${n(w)}" height="${n(h)}"/>`);

/** Signs the letters do not hold, said with ones they do. @param {string} words */
export const plain = (words) => words.replaceAll(String.fromCharCode(0x2212), '–').replaceAll(String.fromCharCode(0xa0), ' ');
export const isPlain = (/** @type {readonly string[]} */ words) => words.every((w) => isDrawable(w));
// A hair under the exact fit: the rounding of the sum of letters (1e-14) made `fit` cut the last one off
const HAIR = 0.999;
/** The size words are said at: smaller before they are cut, down to `least`. @param {string} words @param {number} px @param {number} least @param {number} room */
export const snug = (words, px, least, room) => Math.max(least, Math.min(px, (px * room * HAIR) / Math.max(1, measure(words, px))));

export const arrow = (/** @type {number} */ x, /** @type {number} */ y, /** @type {string} */ color, w = 2.2) =>
  `<path d="M${n(x)} ${n(y)}h9m-3.6 -3.8l3.8 3.8 -3.8 3.8" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;

/** The ring an icon stands in. @param {number} cx @param {number} cy @param {number} r @param {Hue} hue */
export const stop = (cx, cy, r, hue) => `<circle cx="${n(cx)}" cy="${n(cy)}" r="${n(r)}" fill="var(--card2)" stroke="${INK}" stroke-width="2.2"/><circle cx="${n(cx)}" cy="${n(cy)}" r="${n(r - 2.6)}" fill="none" stroke="${HUES[hue][1]}" stroke-width="2"/>`;

/** The road through a stop: it begins at the first one of a group and ends at the last. @param {number} x @param {number} h @param {boolean} isStart @param {boolean} isEnd */
export function way(x, h, isStart, isEnd) {
  if (isStart && isEnd) return '';
  const half = n(h * 0.5);
  const d = isStart
    ? `M${n(x)} ${half}C${n(x + 3)} ${n(h * 0.68)} ${n(x + 2)} ${n(h * 0.86)} ${n(x)} ${h + 2}`
    : `M${n(x)} -2C${n(x - 5)} ${n(h * 0.3)} ${n(x + 5)} ${n(h * 0.65)} ${n(x)} ${isEnd ? half : h + 2}`;
  return `<path d="${d}" fill="none" stroke="${INK}" stroke-width="8"/><path d="${d}" fill="none" stroke="var(--road)" stroke-width="5"/><path d="${d}" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="1" stroke-dasharray="2.6 3.2"/>`;
}
