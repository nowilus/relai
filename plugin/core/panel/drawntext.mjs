// RelAI core / panel: drawntext — words of the bars as outlines of letters (USPRAWNIENIA_PANELU E8, Aneks C). A drawing
// in the app has no font of its own, and an outline also has an exact width: the bars lay themselves out by it instead
// of guessing, so words never run over a figure. A letter the face lacks sends the caller back to the surface's own
// text. Pure functions; same ESM rule and same copy as plan-state.mjs.

import { CAP, EM, LETTERS } from './letters.mjs';

const CAP_SHARE = 0.7; // of a size: a letter's cap height, whatever the face
/** From the letters' units to CSS px at a size. @param {number} px */
const scaleOf = (px) => (px * CAP_SHARE) / CAP;
const advanceOf = (/** @type {string} */ c) => LETTERS[c]?.[1] ?? EM / 2;
const r1 = (/** @type {number} */ v) => Number(v.toFixed(1));

/** Whether the face has every letter of the words. @param {string} words @returns {boolean} */
export function isDrawable(words) { return [...words].every((c) => c in LETTERS); }

/** The width of the words in CSS px. @param {string} words @param {number} px @returns {number} */
export function measure(words, px) {
  return [...words].reduce((sum, c) => sum + advanceOf(c), 0) * scaleOf(px);
}

/** The words cut to a width, with an ellipsis. @param {string} words @param {number} px @param {number} maxPx @returns {string} */
export function fit(words, px, maxPx) {
  if (measure(words, px) <= maxPx) return words;
  const all = [...words];
  let end = all.length;
  while (end > 1 && measure(`${all.slice(0, end).join('').trimEnd()}…`, px) > maxPx) end -= 1;
  return `${all.slice(0, end).join('').trimEnd()}…`;
}

/**
 * The words broken into lines of a width; the last of `most` lines keeps the rest, for the drawing to cut.
 * @param {string} words @param {number} px @param {number} maxPx @param {number} most @returns {string[]}
 */
export function wrap(words, px, maxPx, most) {
  /** @type {string[]} */
  const lines = [];
  for (const word of words.split(' ')) {
    const last = lines.at(-1);
    if (last !== undefined && (lines.length === most || measure(`${last} ${word}`, px) <= maxPx)) lines[lines.length - 1] = `${last} ${word}`;
    else lines.push(word);
  }
  return lines;
}

/**
 * The words as a fragment of a drawing, on the baseline `y`; `attrs` paints them (a class, a fill, a stroke).
 * @param {string} words @param {number} px
 * @param {{ x: number, y: number, attrs?: string, isCentred?: boolean }} o @returns {string}
 */
export function letters(words, px, o) {
  const x = o.isCentred ? o.x - measure(words, px) / 2 : o.x;
  const k = scaleOf(px);
  let at = 0;
  const body = [...words].map((c) => {
    const outline = LETTERS[c]?.[0];
    const here = at;
    at += advanceOf(c);
    return outline ? `<path transform="translate(${r1(here)})" d="${outline}"/>` : '';
  }).join('');
  return `<g ${o.attrs ?? ''} transform="translate(${r1(x)} ${r1(o.y)}) scale(${k.toFixed(4)} ${(-k).toFixed(4)})">${body}</g>`;
}

/**
 * Words in one colour as a drawing of their own: a heading, a figure of the costs. null when the face lacks a letter: the
 * caller then says them in the surface's own text.
 * @param {string} words @param {number} px @param {string} color @param {string} [swash] the colour of a line drawn under them
 * @returns {{ svg: string, width: number, height: number } | null}
 */
export function wordArt(words, px, color, swash = '') {
  if (!isDrawable(words)) return null;
  const width = Math.ceil(measure(words, px)) + 2;
  const base = Math.round(px * 0.98);
  const height = Math.round(px * 1.3) + (swash ? 5 : 0);
  const under = base + Math.round(px * 0.26);
  const line = swash ? `<path d="M2 ${under}C${r1(width * 0.3)} ${under + 4} ${r1(width * 0.6)} ${under - 3} ${width - 2} ${under + 1}" fill="none" stroke="${swash}" stroke-width="${r1(Math.max(2, px / 9))}" stroke-linecap="round"/>` : '';
  return { svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">${line}${letters(words, px, { x: 1, y: base, attrs: `fill="${color}"` })}</svg>`, width, height };
}

/** The colours of words by meaning, dark and light. */
export const WORD_CSS = ':root{--t:#f3f1ea;--m:#b9b5a9;--run:#f0b84a;--ok:#5cc46f;--bad:#ff8f70;--here:#55d3ee}@media (prefers-color-scheme:light){:root{--t:#1b1a17;--m:#5d5a51;--run:#8a5a06;--ok:#2a6d1c;--bad:#a8321a;--here:#0b6f96}}';
/** @typedef {'t' | 'm' | 'run' | 'ok' | 'bad' | 'here'} WordTone */

/**
 * Words side by side as one drawing.
 * @param {readonly { words: string, tone: WordTone }[]} parts @param {number} px @param {number} [maxPx] the last part gives way
 * @returns {{ svg: string, width: number, height: number }}
 */
export function wordsSvg(parts, px, maxPx = Infinity) {
  const height = Math.ceil(px * 1.5);
  let at = 0;
  const body = parts.map((p, i) => {
    const words = i === parts.length - 1 ? fit(p.words, px, maxPx - at) : p.words;
    const piece = letters(words, px, { x: at, y: px * 1.08, attrs: `fill="var(--${p.tone})"` });
    at += measure(words, px) + (i < parts.length - 1 ? px * 0.42 : 0);
    return piece;
  }).join('');
  const width = Math.max(1, Math.ceil(at + 1));
  return { svg: `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><style>${WORD_CSS}</style>${body}</svg>`, width, height };
}
