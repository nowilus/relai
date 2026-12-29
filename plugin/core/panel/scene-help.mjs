// RelAI core / panel: scene-help — the scene of "Pomoc": a board with the session's phrases, as the project's own sheet
// has them (NOWY_WYGLAD E2). The mark before a phrase says what a press on it does: a ring only reads the project, a
// diamond goes through a card first. Nothing moves here. Pure functions; same ESM rule and same copy as plan-state.mjs.

import { isDrawable, measure } from './drawntext.mjs';
import { INK, n, pen, plain } from './trailkit.mjs';
import { WORDS_FROM, sceneIn } from './scene.mjs';

/** @typedef {{ phrase: string, isReading: boolean }} BoardPhrase */

export const BOARD_PHRASES = 5;
const CHALK = '#f3f1ea';
const SLATE = '#22342e'; // the same in both looks: a board is a board, and chalk reads on it
const MARK = 15; // px before the words
const PAD = 13; // px from the frame to the words
const LEADING = 1.28; // a row against the size of its letters

/**
 * How the phrases stand: columns, rows and the size of the letters; fewer rows where the place is low.
 * @param {number} px @param {number} height @param {readonly string[]} phrases
 */
export function boardLayout(px, height, phrases) {
  const inner = height - 16;
  const widest = Math.max(...phrases.map((p) => measure(p, 13)));
  for (const cols of px >= 380 ? [2, 1] : [1]) {
    const room = (px - 2 * PAD) / cols - MARK - (cols > 1 ? 8 : 0);
    const least = cols > 1 ? 11 : 9.5;
    const wanted = Math.ceil(phrases.length / cols);
    const size = Math.min(13, (13 * room) / widest);
    if (size < least && cols > 1) continue;
    const font = Math.max(least, Math.min(size, inner / (wanted * LEADING)));
    const rows = Math.min(wanted, Math.max(1, Math.floor(inner / (font * LEADING) + 0.001)));
    return { cols, rows, font, room, step: inner / rows };
  }
  return null;
}

/** @param {{ px: number, phrases: readonly BoardPhrase[], most?: number }} o the first ones stand on the board */
export function sceneHelp(o) {
  const all = o.phrases.slice(0, BOARD_PHRASES).map((p) => ({ ...p, phrase: plain(p.phrase) }));
  if (!all.length || !all.every((p) => isDrawable(p.phrase))) return null;
  return sceneIn(o.px, (height) => {
    const at = boardLayout(o.px, height, all.map((p) => p.phrase));
    if (!at) return null;
    const p = pen();
    const shown = all.slice(0, at.cols * at.rows);
    const rest = all.length - shown.length;
    const more = rest ? p.say(`+${rest}`, at.font, o.px - PAD, 8 + at.step * (at.rows - 0.5) + at.font * 0.35, CHALK, { at: 'end' }) : '';
    const lines = shown.map((x, i) => {
      const left = PAD + Math.floor(i / at.rows) * ((o.px - 2 * PAD) / at.cols);
      const y = 8 + at.step * ((i % at.rows) + 0.5);
      const mark = x.isReading
        ? `<circle cx="${n(left + 4)}" cy="${n(y)}" r="3.4" fill="none" stroke="#7fd89a" stroke-width="2"/>`
        : `<path d="M${n(left + 4)} ${n(y - 4.6)}l4.6 4.6 -4.6 4.6 -4.6 -4.6Z" fill="#f2ae45"/>`;
      return mark + p.say(x.phrase, at.font, left + MARK, y + at.font * 0.35, CHALK, { max: at.room - (rest && i === shown.length - 1 ? 18 : 0) });
    }).join('');
    return { body: board(o.px, height) + lines + more, defs: p.defs() };
  }, o.most);
}

/** The board in its wooden frame, a piece of chalk on the ledge. @param {number} w @param {number} h */
function board(w, h) {
  const isTall = h >= WORDS_FROM;
  return `<rect x="1.4" y="1.4" width="${w - 2.8}" height="${h - 6}" rx="7" fill="var(--wood2)" stroke="${INK}" stroke-width="2"/><rect x="6" y="6" width="${w - 12}" height="${h - 15}" rx="4" fill="${SLATE}" stroke="${INK}" stroke-width="1.6"/>`
    + `<path d="M8 3.8H${w - 8}" stroke="#fff" stroke-opacity=".3" stroke-width="1.3" stroke-linecap="round"/>`
    + `<path d="M${n(w * 0.62)} ${h - 8.4}H${n(w * 0.94)}V${h - 3}Q${n(w * 0.94)} ${h - 1.4} ${n(w * 0.94 - 2)} ${h - 1.4}H${n(w * 0.62 + 2)}Q${n(w * 0.62)} ${h - 1.4} ${n(w * 0.62)} ${h - 3}Z" fill="var(--wood1)" stroke="${INK}" stroke-width="1.5"/>`
    + (isTall ? `<rect x="${n(w * 0.7)}" y="${h - 11.6}" width="15" height="4.4" rx="2.2" fill="${CHALK}" stroke="${INK}" stroke-width="1.2"/><rect x="${n(w * 0.7 + 19)}" y="${h - 11.6}" width="9" height="4.4" rx="2.2" fill="#f2ae45" stroke="${INK}" stroke-width="1.2"/>` : '');
}
