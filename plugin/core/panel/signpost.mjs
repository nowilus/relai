// RelAI core / panel: signpost — the project this window is in, as a signpost at the beginning of the plan's road
// (USPRAWNIENIA_PANELU E8; Łukasz, 2026-12-23: „napis z nazwą folderu (…) w ramach tego moda”): the folder on a board of
// the project's own colour, its git branch on a smaller one below. With several windows side by side the colour tells
// them apart before the words do. As tall as a stage of the road, so it takes the window's width and no line of it.
// Pure functions; same ESM rule and same copy as plan-state.mjs.

import { WORD_CSS, fit, isDrawable, letters, measure } from './drawntext.mjs';
import { STAGE_TILE } from './stageart.mjs';
import { translator } from './lang.mjs';
import { EN } from './words-signpost.mjs';

const tr = translator(EN);

const INK = '#0c0e18';
const HEIGHT = STAGE_TILE.height;
/** Sizes of the words, whole and at the least (long words give in size before they are cut), and CSS px a board needs
 *  beside them: before, and after with its pointed end. */
const NAME = Object.freeze({ px: 12.5, least: 10, before: 9, after: 13 });
const BRANCH = Object.freeze({ px: 10, least: 9, before: 18, after: 11 });

/** One light tone and one dark ink per colour; each pair reads at 7 : 1 or more. */
const PALETTE = Object.freeze([
  ['#b7b0f2', '#26215c'], ['#5fd3ae', '#04342c'], ['#f4a585', '#4a1b0c'], ['#f29bbb', '#4b1528'],
  ['#8dbdf0', '#042c53'], ['#a2cf62', '#173404'], ['#f2ae45', '#412402'], ['#f49c9c', '#501313'],
]);

/** The project's colour, the same in every window and session. @param {string} name @returns {readonly string[]} */
export function projectTone(name) {
  let hash = 0;
  for (const c of name.toLowerCase()) hash = (hash * 31 + c.charCodeAt(0)) >>> 0;
  return PALETTE[hash % PALETTE.length];
}

/** A board with a pointed end, from x = 3. @param {number} y @param {number} width @param {number} height */
const board = (y, width, height) => `M5.5 ${y}H${width - 9}L${width - 2} ${y + height / 2}L${width - 9} ${y + height}H5.5Q3 ${y + height} 3 ${y + height - 2.5}V${y + 2.5}Q3 ${y} 5.5 ${y}Z`;

/**
 * The signpost within `maxPx`; null when the face lacks a letter of the name. A branch it cannot draw is left out.
 * @param {string} name @param {string | null} branch @param {number} maxPx
 * @returns {{ svg: string, width: number, height: number, alt: string } | null}
 */
export function signpost(name, branch, maxPx) {
  if (!name || !isDrawable(name)) return null;
  const [fill, ink] = projectTone(name);
  const set = (/** @type {string} */ words, /** @type {{ px: number, least: number, before: number, after: number }} */ z) => {
    const room = maxPx - z.before - z.after;
    const px = Math.max(z.least, Math.min(z.px, Math.floor((z.px * room * 10) / measure(words, z.px)) / 10));
    const said = fit(words, px, room);
    return { said, px, width: Math.ceil(z.before + measure(said, px) + z.after) };
  };
  const { said, px: namePx, width: nameWidth } = set(name, NAME);
  const { said: under, px: branchPx, width: underWidth } = branch && isDrawable(branch) ? set(branch, BRANCH) : { said: '', px: BRANCH.px, width: 0 };
  const width = Math.max(nameWidth, underWidth);
  const top = under ? 9 : 16;
  const post = `<ellipse cx="14" cy="61" rx="9" ry="2.6" fill="${INK}" opacity=".45"/><path d="M11 ${top - 5}Q14 ${top - 8} 17 ${top - 5}V61H11Z" fill="#a8743f" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>`
    + `<path d="M5.6 61.4Q6.4 57.6 5 55.4Q8 57 8.6 60Q9 56.8 10.6 55.4Q10.4 59 11 61.4ZM18.4 61.4Q18.8 58.6 20.8 57.2Q20.4 59.4 22.4 61.4Z" fill="#4fae5f"/>`;
  const upper = `<path d="${board(top, nameWidth, 21)}" fill="${fill}" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/><path d="M6 ${top + 3}H${nameWidth - 11}" stroke="#fff" stroke-opacity=".5" stroke-width="1.6" stroke-linecap="round"/>`
    + letters(said, namePx, { x: NAME.before, y: top + 15.2 - (NAME.px - namePx) * 0.35, attrs: `fill="${ink}"` });
  const lower = under
    ? `<path d="${board(top + 25, underWidth, 17)}" fill="var(--plank)" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>`
      + `<g transform="translate(7.5 ${top + 28.6})" fill="none" stroke="var(--t)" stroke-width="1.4" stroke-linecap="round"><path d="M2 3.6V6.6M2 7.6Q2 5.4 5 5.2Q6.4 5 6.4 3.6"/><circle cx="2" cy="2" r="1.4"/><circle cx="6.4" cy="2" r="1.4"/><circle cx="2" cy="8.4" r="1.4"/></g>`
      + letters(under, branchPx, { x: BRANCH.before, y: top + 37 - (BRANCH.px - branchPx) * 0.35, attrs: 'fill="var(--t)"' })
    : '';
  return {
    width, height: HEIGHT,
    alt: branch ? tr`folder ${name}, gałąź ${branch}` : `folder ${name}`,
    svg: `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${HEIGHT}"><style>${WORD_CSS}:root{--plank:#4b3d30}@media (prefers-color-scheme:light){:root{--plank:#ead9bf}}</style>${post}${upper}${lower}</svg>`,
  };
}
