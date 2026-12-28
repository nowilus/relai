// relai-wzor-sceny: what every look draws with — the pen, colours by meaning, icons, and the bodies a piece stands on.
// Pure functions; colours for both looks of the app inside.

import { CAP, EM, LETTERS } from './core/letters.mjs';
import { fit, isDrawable, measure } from './core/drawntext.mjs';
import { PANEL_ART, PANEL_SMALL } from './iconart.mjs';

export const LOOKS = Object.freeze([['shelf', 'Półka'], ['notes', 'Karteczki'], ['signs', 'Drogowskazy'], ['vials', 'Fiolki'], ['trail', 'Szlak']]);

export const INK = '#0c0e18';
export const n = (v) => Number(v.toFixed(1));

/** Colours by meaning: light, middle, deep (deep carries white words at 4,5 : 1). */
export const HUES = Object.freeze({
  amber: ['#ffd983', '#f2ae45', '#955400'], teal: ['#8fe9f5', '#38b6d8', '#0b6a94'], blue: ['#a9ccff', '#4d8df0', '#2257b0'],
  green: ['#b2ecb4', '#5cc46f', '#23763a'], clay: ['#ffb9a0', '#f08a68', '#a8401f'], stone: ['#ccd5e4', '#93a1b8', '#4d5a73'],
});
/** Colours by name: dark, light. */
const VARS = Object.freeze({
  t: ['#f3f1ea', '#1b1a17'], m: ['#b9b5a9', '#5d5a51'], run: ['#f0b84a', '#8a5a06'], ok: ['#5cc46f', '#2a6d1c'], bad: ['#ff8f70', '#a8321a'], here: ['#55d3ee', '#0b6f96'],
  card2: ['#222b3d', '#f4f1ea'], wood1: ['#6b4d31', '#a87c4c'], wood2: ['#94693f', '#d0a068'], wood3: ['#b98a55', '#e8c493'], paper: ['#2a3142', '#fffdf6'], pm: ['#b9b5a9', '#5d5a51'],
  glass: ['#18233a', '#22304d'], road: ['#59647c', '#a7b0c0'], sign: ['#6a4a2c', '#7d5834'],
});
/** The liquid of a vessel and the paint of a board: words of every meaning keep 4,5 : 1 on them (kontrast.mjs). */
export const LIQUID = Object.freeze({ amber: '#7a4500', teal: '#08567a', blue: '#1d4994', green: '#1b5c2d', clay: '#863116', stone: '#404b61' });
export const PAINT = Object.freeze({ amber: '#f2ae45', teal: '#4fc3e2', blue: '#86b5fb', green: '#6fce80', clay: '#f59c7e', stone: '#a9b5c8' });
/** What moves, by class: its frames, how long, how. */
const MOVES = Object.freeze({
  in: ['{from{transform:translateY(7px)}}', '.42s cubic-bezier(.2,.9,.3,1.35) both'],
  gr: ['{from{transform:scaleX(0)}}', '.7s .08s cubic-bezier(.2,.8,.2,1) both'],
  ring: ['{0%{opacity:.9;transform:scale(.9)}100%{opacity:0;transform:scale(1.28)}}', '1.1s ease-out infinite'],
  up: ['{0%{opacity:0;transform:translateY(6px)}30%{opacity:1}100%{opacity:0;transform:translateY(-16px)}}', '1.3s ease-out infinite'],
  march: ['{to{stroke-dashoffset:-14}}', '.7s linear infinite'],
  star: ['{0%,100%{opacity:.25;transform:scale(.6)}50%{opacity:1;transform:scale(1.1)}}', '1s ease-in-out infinite'],
  li: ['{0%,100%{transform:none}25%{transform:translateY(-4px) rotate(-6deg)}55%{transform:translateY(0) rotate(5deg)}78%{transform:translateY(-1.5px)}}', '.9s ease-in-out infinite'],
});
const ORIGIN = Object.freeze({ gr: '0 50%', ring: '50% 50%', star: '50% 50%', li: '50% 92%' });
/** The style of one drawing: only the colours and the motions it uses. @param {string} body */
export function styleOf(body) {
  const used = Object.entries(VARS).filter(([k]) => body.includes(`var(--${k})`));
  const root = (i) => `:root{${used.map(([k, v]) => `--${k}:${v[i]}`).join(';')}}`;
  const moves = Object.entries(MOVES).filter(([k]) => body.includes(`class="${k}"`));
  const origins = moves.filter(([k]) => ORIGIN[k]).map(([k]) => `.${k}{transform-box:fill-box;transform-origin:${ORIGIN[k]}}`).join('');
  const css = `${used.length ? `${root(0)}@media (prefers-color-scheme:light){${root(1)}}` : ''}${origins}${moves.length ? `@media (prefers-reduced-motion:no-preference){${moves.map(([k, [frames, how]]) => `@keyframes ${k}${frames}.${k}{animation:${k} ${how}}`).join('')}}` : ''}`;
  return css ? `<style>${css}</style>` : '';
}

/** The largest size, CSS px, the simpler icons are drawn at. */
const SMALL = 34;
const artOf = (name, px) => (px <= SMALL ? PANEL_SMALL : PANEL_ART)[name];
const shapes = (art) => art.paths.map(([c, d]) => `<path fill="${c}" stroke="${c}" d="${d}"/>`).join('');

/** One drawing being made: every letter shape is written once and used by reference. */
export function pen() {
  const glyphs = new Map();
  const icons = new Map();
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
  const put = (name, cx, cy, px, isSimple = false) => {
    const a = artOf(name, isSimple ? SMALL : px);
    if (!a) return '';
    if (!icons.has(a)) icons.set(a, `i${icons.size}`);
    const k = Math.min(px / a.height, (px * 1.18) / a.width);
    return `<use href="#${icons.get(a)}" transform="translate(${n(cx - (a.width * k) / 2)} ${n(cy - (a.height * k) / 2)}) scale(${k.toFixed(4)})"/>`;
  };
  const done = (w, h, body, defs = '') => (`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${styleOf(body)}<defs>${defs}${[...icons].map(([art, id]) => `<g id="${id}" stroke-width="1" stroke-linejoin="round" fill-rule="evenodd">${shapes(art)}</g>`).join('')}${[...glyphs].map(([c, id]) => `<path id="${id}" d="${LETTERS[c][0]}"/>`).join('')}</defs>${body}</svg>`).replace(/"/g, "'");
  return { say, put, done };
}

/** One icon alone, hopping: what takes the place of the still one under the pointer. */
export function hopping(w, h, name, cx, cy, px) {
  const p = pen();
  return p.done(w, h, `<g class="li">${p.put(name, cx, cy, px)}</g>`);
}

export const arrow = (x, y, color, w = 2.2) => `<path d="M${n(x)} ${n(y)}h9m-3.6 -3.8l3.8 3.8 -3.8 3.8" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
export const isPlain = (words) => words.every((w) => isDrawable(w));

// ---------- the bodies: what a piece stands on ----------
export const plank = (w, y, hue, isBright) => {
  const [a, b, c] = isBright ? HUES[hue] : ['var(--wood3)', 'var(--wood2)', 'var(--wood1)'];
  return `<path d="M3 ${y}H${w - 3}L${w - 1} ${y + 4}V${y + 8.5}Q${w - 1} ${y + 10} ${w - 3} ${y + 10}H3Q1 ${y + 10} 1 ${y + 8.5}V${y + 4}Z" fill="${c}" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/><path d="M3.4 ${y + 1}H${w - 3.4}L${w - 2} ${y + 4.2}H2Z" fill="${b}"/><path d="M8 ${y + 2}H${n(w * 0.4)}M${n(w * 0.55)} ${y + 2}H${n(w * 0.8)}" stroke="${a}" stroke-width="1.2" stroke-linecap="round" opacity=".8"/>`;
};
/** A sheet cut by hand: no edge quite straight, one corner folded. */
export const sheet = (w, h, fill, fold = 11) => `<path d="M5 6L${n(w * 0.45)} 4.6 ${w - 6} 5.6 ${w - 5} ${h - 7 - fold} ${w - 5 - fold} ${h - 6} ${n(w * 0.5)} ${h - 5} 4 ${h - 6.4} 4.8 ${n(h * 0.5)}Z" transform="translate(2 2.6)" fill="${INK}" opacity=".38"/><path d="M5 6L${n(w * 0.45)} 4.6 ${w - 6} 5.6 ${w - 5} ${h - 7 - fold} ${w - 5 - fold} ${h - 6} ${n(w * 0.5)} ${h - 5} 4 ${h - 6.4} 4.8 ${n(h * 0.5)}Z" fill="${fill}" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>`
  + (fold ? `<path d="M${w - 5} ${h - 7 - fold}L${w - 5 - fold + 1} ${h - 6 - fold} ${w - 5 - fold} ${h - 6}Z" fill="${INK}" fill-opacity=".22" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>` : '');
export const tape = (x, color) => `<path d="M${x} 2.4l22 -1.4 .8 7.6 -22 1.6Z" fill="${color}" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/><path d="M${x + 3} 4.4l15 -1" stroke="#fff" stroke-opacity=".6" stroke-width="1.2" stroke-linecap="round"/>`;
export const board = (x, y, w, h, fill, light) => `<path d="M${x + 3} ${y}H${n(x + w - 12)}L${n(x + w - 1.5)} ${y + h / 2}L${n(x + w - 12)} ${y + h}H${x + 3}Q${x} ${y + h} ${x} ${y + h - 3}V${y + 3}Q${x} ${y} ${x + 3} ${y}Z" fill="${fill}" stroke="${INK}" stroke-width="2.1" stroke-linejoin="round"/><path d="M${x + 4} ${y + 3}H${n(x + w - 15)}" stroke="${light}" stroke-opacity=".6" stroke-width="1.6" stroke-linecap="round"/>`;
export const post = (h) => `<path d="M9 -2H15.4V${h + 2}H9Z" fill="var(--wood2)" stroke="${INK}" stroke-width="1.9"/><path d="M11 0V${h}" stroke="var(--wood3)" stroke-width="1.3"/>`;
/** A vessel lying on its side, its liquid up to `share`; the wave rolls in a lively drawing. */
export const vessel = (x, y, w, h, share, hue, id) => {
  const [a, b] = HUES[hue];
  const r = Math.min(h / 2, 17);
  const end = n(x + 2 + (w - 4) * Math.max(0.02, Math.min(1, share)));
  const wave = `M${x - 42} ${y + h + 4}V${n(y + h * 0.16)}${'q10 -5 20 0t20 0'.repeat(Math.ceil((w + 90) / 40))}V${y + h + 4}Z`;
  return { defs: `<clipPath id="${id}"><rect x="${x + 1}" y="${y + 1}" width="${n(w - 2)}" height="${h - 2}" rx="${r}"/></clipPath><clipPath id="${id}l"><rect x="${x}" y="${y}" width="${n(end - x)}" height="${h}"/></clipPath>`,
    body: `<rect x="${x + 1}" y="${y + 1}" width="${n(w - 2)}" height="${h - 2}" rx="${r}" fill="var(--glass)"/><g clip-path="url(#${id})"><g clip-path="url(#${id}l)"><path d="${wave}" fill="${LIQUID[hue]}"/>${share < 0.985 ? `<path d="M${end - 1} ${y}V${y + h}" stroke="${a}" stroke-width="1.6" opacity=".38"/>` : ''}<circle cx="${n(end - 12)}" cy="${n(y + h * 0.7)}" r="2" fill="${b}"/><circle cx="${n(end - 20)}" cy="${n(y + h * 0.5)}" r="1.3" fill="${a}"/></g></g>`
      + `<path d="M${x + r * 0.8} ${y + 4.6}H${n(x + w - r * 1.6)}" stroke="#fff" stroke-opacity=".34" stroke-width="2.2" stroke-linecap="round"/><rect x="${x + 1}" y="${y + 1}" width="${n(w - 2)}" height="${h - 2}" rx="${r}" fill="none" stroke="${INK}" stroke-width="2.2"/><rect x="${x + 2.6}" y="${y + 2.6}" width="${n(w - 5.2)}" height="${n(h - 5.2)}" rx="${n(r - 1.6)}" fill="none" stroke="#fff" stroke-opacity=".16" stroke-width="1"/>` };
};
export const stop = (cx, cy, r, hue, isBright) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${isBright ? HUES[hue][2] : 'var(--card2)'}" stroke="${INK}" stroke-width="2.2"/><circle cx="${cx}" cy="${cy}" r="${r - 2.6}" fill="none" stroke="${HUES[hue][1]}" stroke-width="2"/>`;
/** The road through a stop: it begins at the first one and ends at the last. */
export const way = (x, h, isEnd, isStart = false) => {
  if (isStart && isEnd) return '';
  const half = n(h * 0.5);
  const d = isStart ? `M${x} ${half}C${x + 3} ${n(h * 0.68)} ${x + 2} ${n(h * 0.86)} ${x} ${h + 2}` : `M${x} -2C${x - 5} ${n(h * 0.3)} ${x + 5} ${n(h * 0.65)} ${x} ${isEnd ? half : h + 2}`;
  return `<path d="${d}" fill="none" stroke="${INK}" stroke-width="8"/><path d="${d}" fill="none" stroke="var(--road)" stroke-width="5"/><path d="${d}" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="1" stroke-dasharray="2.6 3.2"/>`;
};

/** @typedef {{ look: string, isBright: boolean, isBig: boolean }} Style */
/** What a look paints words with: on paper and boards ink, on glass white, else the app's own. */
export function inks(look, hue, isBright) {
  if (look === 'notes') return isBright ? { t: '#1b1a17', m: '#5a5346', go: '#1f4f9e', ok: '#23661f', bad: '#a8321a' } : { t: 'var(--t)', m: 'var(--pm)', go: 'var(--here)', ok: 'var(--ok)', bad: 'var(--bad)' };
  if (look === 'signs') return isBright ? { t: '#17140f', m: '#322c22', go: '#17140f', ok: '#0f3a0e', bad: '#6b1606' } : { t: '#fff8ea', m: '#ecd9bd', go: '#ffe2a8', ok: '#c9f5c4', bad: '#ffd0c0' };
  if (look === 'vials') return { t: '#fff', m: '#dbe5f5', go: HUES[hue][0], ok: '#b5f3bb', bad: '#ffcfc1' };
  return { t: 'var(--t)', m: 'var(--m)', go: 'var(--run)', ok: 'var(--ok)', bad: 'var(--bad)' };
}
export const SIGN_CALM = 'var(--sign)';
