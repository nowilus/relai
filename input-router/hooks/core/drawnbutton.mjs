// RelAI core / panel: drawnbutton — the buttons of the bars, drawn in the manner of their objects (USPRAWNIENIA_PANELU
// E8, Aneks C). A drawing stands in `<Button plain label>`, so all of it is one press and the app adds its own light
// under the pointer: a still Svg cannot answer a hover. When its words change the drawing is new and its one short
// motion plays: that is the answer to a press. Pure functions; same ESM rule and same copy as plan-state.mjs.

import { letters, measure } from './drawntext.mjs';

const INK = '#0c0e18';
/** `main` the row's first action, `calm` the others, `stop` what lets something go.
 * @typedef {'main' | 'calm' | 'stop'} ButtonRole */
/** In a 14×14 square. */
export const ICONS = Object.freeze({
  down: '<path d="M2.8 5L7 9.2 11.2 5"/>', up: '<path d="M2.8 9.2L7 5 11.2 9.2"/>',
  pane: '<rect x="1.2" y="2.2" width="11.6" height="9.6" rx="2.2"/><path d="M8.6 2.2v9.6"/>',
  play: '<path d="M4 2.6L11.4 7 4 11.4Z"/>', beside: '<rect x="1.4" y="2.6" width="4.6" height="8.8" rx="1.4"/><rect x="8" y="2.6" width="4.6" height="8.8" rx="1.4"/>',
  eye: '<path d="M1 7Q7 .8 13 7 7 13.2 1 7Z"/><circle cx="7" cy="7" r="1.3"/>', push: '<path d="M7 11.8V2.8M3.2 6.4L7 2.6 10.8 6.4"/>',
  list: '<path d="M2 3.4h10M2 7h10M2 10.6h6"/>', yes: '<path d="M2.4 7.4L5.7 10.7 11.6 3.6"/>', no: '<path d="M3.2 3.2l7.6 7.6M10.8 3.2L3.2 10.8"/>',
  plus: '<path d="M7 2.4v9.2M2.4 7h9.2"/>', again: '<path d="M11.6 8.2A4.8 4.8 0 1 1 10.8 4M11.4 1.6V4.4H8.6"/>',
  pin: '<path d="M4.4 1.8h5.2M5.2 1.8v3.8L3.4 8.2h7.2L8.8 5.6V1.8M7 8.2v4"/>', clock: '<circle cx="7" cy="7" r="5.2"/><path d="M7 4v3.2l2.1 1.3"/>',
  halt: '<rect x="3" y="3" width="8" height="8" rx="1.6"/>', bin: '<path d="M2.4 4h9.2M5.4 4V2.2h3.2V4M3.6 4l.6 7.8h5.6l.6-7.8"/>',
});
/** @typedef {keyof typeof ICONS} ButtonIcon */

/** The sign's liquid, its light and its deep. @type {Readonly<Record<ButtonRole, readonly [string, string]>>} */
const LIQUID = Object.freeze({ main: ['#45d3ea', '#0f84b8'], calm: ['#7f8aa6', '#4a546f'], stop: ['#ff9280', '#cf4741'] });
/** CSS px: a button's height, its words, the sign's side, and where the words begin and end. */
export const BUTTON = Object.freeze({ height: 24, font: 11.5, icon: 13, words: 26.5, end: 3 });

const signOf = (/** @type {ButtonIcon} */ icon, /** @type {string} */ stroke, /** @type {number} */ width) =>
  `<g transform="translate(5.3 5.1) scale(${(BUTTON.icon / 14).toFixed(3)})" fill="none" stroke="${stroke}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round">${ICONS[icon]}</g>`;

/**
 * A round sign of liquid with bare words beside it (Łukasz chose it of five manners, 2026-12-23).
 * @param {{ label: string, icon: ButtonIcon, role: ButtonRole }} o
 * @returns {{ svg: string, width: number, height: number }}
 */
export function drawnButton(o) {
  const { height, font, words, end } = BUTTON;
  const [light, deep] = LIQUID[o.role];
  const width = Math.ceil(words + measure(o.label, font) + end);
  return {
    svg: `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><style>.w{fill:#f3f1ea}@media (prefers-color-scheme:light){.w{fill:#1b1a17}}@media (prefers-reduced-motion:no-preference){@keyframes p{0%{transform:scale(.8)}60%{transform:scale(1.08)}100%{transform:none}}.p{transform-origin:11.6px 12px;animation:p .24s ease-out}}</style>`
      + `<defs><linearGradient id="b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${light}"/><stop offset="1" stop-color="${deep}"/></linearGradient></defs>`
      + `<g class="p"><circle cx="11.6" cy="12" r="10" fill="url(#b)" stroke="${INK}" stroke-width="2.2"/><path d="M6.2 8.4Q8 5.2 11.4 4.9" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="2" stroke-linecap="round"/>${signOf(o.icon, INK, 4.6)}${signOf(o.icon, '#fff', 2.2)}</g>`
      + `${letters(o.label, font, { x: words, y: 15.6, attrs: 'class="w"' })}</svg>`,
    width,
    height,
  };
}

/** A pill of the same liquid with a number: how many more there are. @param {string} words @returns {{ svg: string, width: number, height: number }} */
export function drawnCount(words) {
  const width = Math.ceil(measure(words, BUTTON.font) + 16);
  const [light, deep] = LIQUID.main;
  return {
    svg: `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="20"><defs><linearGradient id="n" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${light}"/><stop offset="1" stop-color="${deep}"/></linearGradient></defs><rect x="1.1" y="1.1" width="${width - 2.2}" height="17.8" rx="8.9" fill="url(#n)" stroke="${INK}" stroke-width="2.2"/><path d="M7 4.6H${width - 9}" stroke="#fff" stroke-opacity=".55" stroke-width="1.8" stroke-linecap="round"/>${letters(words, BUTTON.font, { x: width / 2, y: 14.4, isCentred: true, attrs: 'fill="#fff"' })}</svg>`,
    width,
    height: 20,
  };
}
