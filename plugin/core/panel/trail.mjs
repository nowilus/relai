// RelAI core / panel: trail — the pieces of a tab in the trail look (NOWY_WYGLAD E2; DESIGN.md 4.1b): tile, list, heading,
// card, tabs, grid. An element is a stop: its icon in a ring, its words beside it, a road joining the stops of one group.
// A list is one drawing and its rows are hot fields over it; what stands under the pointer is a second, light drawing,
// `aura`. Pure functions, sizes in CSS px. A piece whose words the drawn letters cannot say comes back null: the caller
// then says it in the surface's own text. Same ESM rule and same copy as plan-state.mjs.

import { fit, measure, wrap } from './drawntext.mjs';
import { HUES, INK, MAX_CHARS, arrow, isPlain, n, pen, plain, snug, stop, way } from './trailkit.mjs';

/** @typedef {import('./trailkit.mjs').PanelIcon} PanelIcon */
/** @typedef {import('./trailkit.mjs').Drawing} Drawing */
/** @typedef {import('./trailkit.mjs').Hue} Hue */
/** @typedef {'t' | 'm' | 'ok' | 'bad' | 'run'} Tone */

const EDGE = 4; // px a piece keeps from its side
const ink = (/** @type {Tone} */ tone) => `var(--${tone})`;
const later = (/** @type {number} */ i, /** @type {number} */ step, most = 8) => `<g class="in" style="animation-delay:${n(Math.min(i, most) * step)}s">`;

const STAR = 'M0 -4.6L1.2 -1.2 4.6 0 1.2 1.2 0 4.6 -1.2 1.2 -4.6 0 -1.2 -1.2Z';
/**
 * What the pointer adds, lying over the piece: a light, a ring and sparks about the icon.
 * @param {number} w @param {number} h @param {{ hue: Hue, cx: number, mid: number, r: number }} o
 */
export function aura(w, h, o) {
  const [a, b] = HUES[o.hue];
  const { cx, mid, r } = o;
  const stars = [[cx - r, mid - r * 0.7, 0], [cx + r * 0.95, mid - r * 0.55, 0.35], [cx + r * 0.7, mid + r * 0.85, 0.7]]
    .map(([x = 0, y = 0, d]) => `<g transform="translate(${n(Math.max(5, x))} ${n(Math.max(5, y))})"><path class="star" style="animation-delay:${d}s" d="${STAR}" fill="${a}" stroke="${INK}" stroke-width="1.1"/></g>`).join('');
  return pen().done(w, h, `<rect x="1" y="1" width="${w - 2}" height="${h - 2}" rx="12" fill="${b}" opacity=".1"/><circle class="ring" cx="${n(cx)}" cy="${n(mid)}" r="${n(r + 1)}" fill="none" stroke="${a}" stroke-width="2.4"/>${stars}`);
}

const TILE = Object.freeze({ height: 66, icon: 38 });
/**
 * A tile: an icon, what it is, the figure, a note, and where a press leads. The icon is a drawing of its own, so under the
 * pointer a hopping one can take its place.
 * @param {number} w
 * @param {{ icon: PanelIcon, hue: Hue, label: string, value: string, note: string, go: string, isStart?: boolean, isEnd?: boolean }} raw
 * @returns {{ base: string, still: string, hop: string, aura: string, width: number, height: number } | null}
 */
export function tile(w, raw) {
  const o = { ...raw, label: plain(raw.label), value: plain(raw.value), note: plain(raw.note), go: plain(raw.go) };
  if (!isPlain([o.label, o.value, o.note, o.go])) return null;
  const p = pen();
  const { height: h, icon: big } = TILE;
  const box = big * 1.1;
  const cx = EDGE + box / 2;
  const mid = h / 2;
  const x = EDGE + box + 9;
  const right = w - EDGE;
  const room = right - x;
  const goes = o.go ? measure(o.go, 10.5) + 14 : 0;
  // The place it leads to is named only where the label keeps its room; the arrow always stays
  const isNamed = o.go !== '' && room - goes - 8 >= measure(o.label, 11);
  const go = !o.go ? '' : isNamed
    ? p.say(o.go, 10.5, right - 13, mid - 15.4, ink('run'), { at: 'end' }) + arrow(right - 10.5, mid - 19, ink('run'), 2)
    : arrow(right - 10.5, mid - 18.6, ink('run'));
  const top = room - (o.go ? (isNamed ? goes + 6 : 14) : 0);
  const words = p.say(o.label, snug(o.label, 11, 9.4, top), x, mid - 15.4, ink('m'), { max: top })
    + p.say(o.value, snug(o.value, 17, 13, room), x, mid + 5, ink('t'), { max: room })
    + p.say(o.note, snug(o.note, 10.5, 9.2, room), x, mid + 21, ink('m'), { max: room });
  const alone = (/** @type {string} */ how) => { const q = pen(); return q.done(w, h, `<g class="${how}">${q.put(o.icon, cx, mid, big * 0.84)}</g>`); };
  return {
    base: p.done(w, h, way(cx, h, o.isStart === true, o.isEnd === true) + stop(cx, mid, big * 0.62, o.hue) + words + go),
    still: alone('in'), hop: alone('hop'), aura: aura(w, h, { hue: o.hue, cx, mid, r: big * 0.6 }), width: w, height: h,
  };
}

const ROW = Object.freeze({ height: 44, icon: 25 });
/** Rows one drawing takes at most; with long names fewer fit the engine's limit, and the caller halves the part. */
export const LIST_ROWS = 24;
/** @typedef {{ icon: PanelIcon, hue: Hue, name: string, note: string, end: { words: string, tone: Tone }[], share: number | null, isOpen?: boolean }} Row */
/**
 * A list as one drawing: icon, name, note, figures at the end, and the way gone as the share of the longest one.
 * A longer list is drawn part by part (LIST_ROWS): `part` says which of its ends the way has here.
 * @param {number} w @param {readonly Row[]} rows @param {{ isStart: boolean, isEnd: boolean }} [part]
 * @returns {(Drawing & { row: number, auras: string[] }) | null}
 */
export function list(w, rows, part = { isStart: true, isEnd: true }) {
  const all = rows.map((r) => ({ ...r, name: plain(r.name), note: plain(r.note), end: r.end.map((e) => ({ ...e, words: plain(e.words) })) }));
  if (!all.length || !isPlain(all.flatMap((r) => [r.name, r.note, ...r.end.map((e) => e.words)]))) return null;
  const p = pen();
  const { height: h, icon: px } = ROW;
  const cx = 6 + px / 2;
  const mid = (h - 7) / 2;
  const x = cx + px / 2 + 9;
  const body = all.map((o, i) => {
    const ends = [...o.end].reverse().reduce((r, e) => ({ at: r.at - measure(e.words, 12.5) - 7, body: p.say(e.words, 12.5, r.at, mid + 4.4, ink(e.tone), { at: 'end' }) + r.body }), { at: w - EDGE, body: '' });
    const room = { max: Math.max(12, ends.at - x - 3) };
    const words = o.note
      ? p.say(o.name, 12.5, x, mid - 1.6, ink('t'), room) + p.say(o.note, 9.6, x, mid + 11.6, ink('m'), room)
      : p.say(o.name, 12.5, x, mid + 4.4, ink('t'), room);
    const lit = o.isOpen ? `<rect x="1" y="1" width="${w - 2}" height="${h - 3}" rx="9" fill="${HUES[o.hue][1]}" opacity=".2"/>` : '';
    const ring = `<circle cx="${n(cx)}" cy="${n(mid)}" r="${n(px * 0.62)}" fill="var(--card2)" stroke="${INK}" stroke-width="2"/>`;
    return `<g transform="translate(0 ${i * h})">${later(i, 0.04)}${lit}${way(cx, h, part.isStart && i === 0, part.isEnd && i === all.length - 1)}${ring}${o.share === null ? '' : gone(w, h, x, o.share, o.hue, o.note ? x + Math.min(room.max, measure(o.note, 9.6)) : 0)}${p.put(o.icon, cx, mid, px * 0.86, true)}${words}${ends.body}</g></g>`;
  }).join('');
  const svg = p.done(w, h * all.length, body);
  if (svg.length >= MAX_CHARS) return null;
  return { svg, width: w, height: h * all.length, row: h, auras: all.map((o) => aura(w, h, { hue: o.hue, cx, mid, r: px * 0.62 })) };
}

/**
 * The way gone under a row, a flag at its end; where the words over it reach `wordsTo`, the flag stays low, under them.
 * @param {number} w @param {number} h @param {number} x @param {number} raw @param {Hue} hue @param {number} wordsTo
 */
function gone(w, h, x, raw, hue, wordsTo) {
  const b = HUES[hue][1];
  const share = Math.max(0.02, Math.min(1, raw));
  const to = n(x + (w - x - 14) * share);
  const path = (/** @type {number} */ e) => `M${n(x)} ${h - 6}q${n((e - x) / 4)} -3.4 ${n((e - x) / 2)} 0t${n((e - x) / 2)} 0`;
  return `<path d="${path(w - 14)}" fill="none" stroke="var(--road)" stroke-opacity=".5" stroke-width="2.4" stroke-dasharray="1 5" stroke-linecap="round"/>`
    + `<g class="gr"><path d="${path(to)}" fill="none" stroke="${INK}" stroke-width="6" stroke-linecap="round"/><path d="${path(to)}" fill="none" stroke="${b}" stroke-width="3.4" stroke-linecap="round"/></g>`
    + `<path d="M${to} ${h - 6}${to < wordsTo + 3 ? 'v-6h6l-1.6 1.6 1.6 1.6h-6' : 'v-12h8l-2.2 3 2.2 3h-8'}" fill="${b}" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/>`;
}

const HEAD = Object.freeze({ height: 34, font: 14.5 });
/**
 * The heading of a section: a milestone, its words, a line of grass across; `isOpen` null: it does not fold.
 * @param {number} w @param {{ icon: PanelIcon, title: string, count: string, isOpen: boolean | null }} raw
 * @returns {(Drawing & { aura: string }) | null}
 */
export function heading(w, raw) {
  const o = { ...raw, title: plain(raw.title), count: plain(raw.count) };
  if (!isPlain([o.title, o.count])) return null;
  const p = pen();
  const { height: h, font: px } = HEAD;
  const title = fit(o.title, px, w - 60);
  const wide = Math.min(w - 12, measure(title, px) + 46);
  const mark = o.isOpen === null ? '' : `<path d="M${w - 16} ${o.isOpen ? 19 : 13}l5 ${o.isOpen ? -5 : 5} 5 ${o.isOpen ? 5 : -5}" fill="none" stroke="var(--t)" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`;
  const end = w - (o.isOpen === null ? EDGE : 24);
  const room = end - wide - 18;
  const told = measure(o.count, 11.5) <= room ? o.count : o.count.split(' · ')[0] ?? '';
  const count = told && room > 24 ? p.say(told, 11.5, end, 20.4, ink('m'), { at: 'end', max: room }) : '';
  const stone = `<path d="M2 28.4V14Q2 3 15 3T28 14V28.4Z" fill="var(--road)" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/><path d="M0 28.6H${w}" stroke="#4a8a4c" stroke-width="2.2" stroke-linecap="round"/><path d="M34 28.4q.8 -3.6 -.6 -5.6 3 1.4 3.4 5.4 .4 -3 2 -4.6 -.2 3 .8 4.8Z" fill="#4fae5f"/>`;
  return {
    svg: p.done(w, h, stone + p.say(title, px, 44, 21, ink('t')) + p.put(o.icon, 15, 16, 25) + count + mark),
    aura: aura(w, h, { hue: 'amber', cx: 14, mid: 16, r: 11 }), width: w, height: h,
  };
}

/**
 * The card on top of a tab: what goes on now, its state, how far it is, and room below for drawn buttons (`foot` px).
 * `left` is where the words, and so the buttons, begin.
 * @param {number} w
 * @param {{ icon: PanelIcon, hue: Hue, eyebrow: string, title: string, note: string, tone: Tone, done: number, total: number, foot: number }} raw
 * @returns {(Drawing & { left: number }) | null}
 */
export function card(w, raw) {
  const o = { ...raw, eyebrow: plain(raw.eyebrow), title: plain(raw.title), note: plain(raw.note) };
  if (!isPlain([o.eyebrow, o.title, o.note])) return null;
  const p = pen();
  const isNarrow = w < 320;
  const big = isNarrow ? 44 : 58;
  const px = isNarrow ? 15 : 18;
  const cx = EDGE + big * 0.55;
  const x = EDGE + big * 1.1 + 11;
  const room = w - EDGE - 2 - x;
  const titles = wrap(o.title, px, room, 2);
  const notes = wrap(o.note, 11.2, room, 3);
  const top = 13;
  const yTitle = top + 13 + px;
  const yNote = yTitle + (titles.length - 1) * (px + 3) + 17;
  const yBar = yNote + (notes.length - 1) * 14 + 9;
  const h = Math.ceil(Math.max(yBar + (o.total ? 15 : 2), top + big + 4) + o.foot + 9);
  const mid = top + big / 2 + 2;
  const words = p.say(o.eyebrow, 11, x, top + 9, ink('m'), { max: room })
    + titles.map((t, i) => p.say(t, px, x, yTitle + i * (px + 3), ink('t'), { max: room })).join('')
    + notes.map((t, i) => p.say(t, 11.2, x, yNote + i * 14, ink(o.tone), { max: room })).join('');
  const bar = o.total ? points(x, yBar, room, o.done, o.total, o.hue) : '';
  return { svg: p.done(w, h, `${stop(cx, mid, big * 0.6, o.hue)}<g class="in">${p.put(o.icon, cx, mid, big * 0.86)}</g>${words}${bar}`), width: w, height: h, left: x };
}

/** The points done of a stage: one mark a point while they fit, else one bar; amber means "look here", so its card counts in teal. @param {number} x @param {number} y @param {number} w @param {number} done @param {number} total @param {Hue} hue */
function points(x, y, w, done, total, hue) {
  const [a, b] = HUES[hue === 'amber' ? 'teal' : hue];
  const step = Math.min(17, w / total);
  if (step >= 9) {
    return `<g style="color:#8f9bb3">${Array.from({ length: total }, (_, i) => `<circle cx="${n(x + step * i + step / 2 - 1)}" cy="${y + 4}" r="4.4" fill="${i < done ? b : 'none'}" stroke="${i < done ? INK : 'currentColor'}" stroke-width="1.7"/>`).join('')}</g>`;
  }
  const share = Math.min(1, done / total);
  return `<rect x="${n(x)}" y="${y}" width="${n(w)}" height="8" rx="4" fill="${INK}"/><g class="gr"><rect x="${n(x + 1.6)}" y="${y + 1.6}" width="${n(Math.max(5, (w - 3.2) * share))}" height="4.8" rx="2.4" fill="${b}"/><path d="M${n(x + 4)} ${y + 3}h${n(Math.max(1, (w - 10) * share))}" stroke="${a}" stroke-width="1.2" stroke-linecap="round"/></g>`;
}

const BAR_HEIGHT = 58;
/**
 * The tabs as one drawing of equal cells, the way passing under the open one.
 * @param {number} w @param {readonly { icon: PanelIcon, hue: Hue, label: string, isOn: boolean }[]} raw
 * @returns {(Drawing & { cell: number, auras: string[] }) | null}
 */
export function tabBar(w, raw) {
  const tabs = raw.map((t) => ({ ...t, label: plain(t.label) }));
  if (!tabs.length || !isPlain(tabs.map((t) => t.label))) return null;
  const p = pen();
  const cell = w / tabs.length;
  const c = Math.floor(cell) - 4;
  const h = BAR_HEIGHT;
  const mid = c / 2 + 0.5;
  const body = tabs.map((t, i) => {
    const b = HUES[t.hue][1];
    const on = !t.isOn ? '' : `<path d="M4 ${h - 6}H${c - 2}" stroke="${INK}" stroke-width="7" stroke-linecap="round"/><path d="M4 ${h - 6}H${c - 2}" stroke="${b}" stroke-width="4" stroke-linecap="round"/><circle cx="${n(mid)}" cy="19" r="17.4" fill="${b}" opacity=".24"/>`;
    // Six words in a narrow pane: smaller first, cut last
    const words = p.say(t.label, snug(t.label, 11, 8.6, c), mid, 43, ink(t.isOn ? 't' : 'm'), { at: 'mid', max: c + 2 });
    return `<g transform="translate(${n(i * cell)} 0)">${on}${later(i, 0.05)}${p.put(t.icon, mid, 19, t.isOn ? 29 : 25)}</g>${words}</g>`;
  }).join('');
  return { svg: p.done(w, h, body), width: w, height: h, cell, auras: tabs.map((t) => aura(c, h - 4, { hue: t.hue, cx: (cell - 4) / 2, mid: 19, r: 17 })) };
}

const CELL = Object.freeze({ height: 60, icon: 34 });
/** Columns a grid stands in at a width, CSS px. @param {number} w */
export const columnsAt = (w) => (w >= 640 ? 3 : w >= 400 ? 2 : 1);
/**
 * Commands as a field of small stops: an icon, a name, two lines of what it does.
 * @param {number} w @param {readonly { icon: PanelIcon, hue: Hue, name: string, note: string }[]} raw
 * @returns {(Drawing & { cell: number, row: number, cols: number, auras: string[] }) | null}
 */
export function grid(w, raw) {
  const all = raw.map((o) => ({ ...o, name: plain(o.name), note: plain(o.note) }));
  if (!all.length || !isPlain(all.flatMap((o) => [o.name, o.note]))) return null;
  const p = pen();
  const cols = columnsAt(w);
  const cell = w / cols;
  const c = Math.floor(cell) - (cols > 1 ? 6 : 0);
  const { height: h, icon: px } = CELL;
  const cx = EDGE + px * 0.58;
  const mid = h / 2;
  const x = EDGE + px * 1.16 + 8;
  const room = c - EDGE - x;
  const body = all.map((o, i) => {
    const lines = wrap(o.note, 10, room, 2);
    const y = mid - (lines.length > 1 ? 9 : 3);
    const words = p.say(o.name, snug(o.name, 13, 10, room), x, y, ink('t'), { max: room })
      + lines.map((t, k) => p.say(t, 10, x, y + 14 + k * 12.4, ink('m'), { max: room })).join('');
    return `<g transform="translate(${n((i % cols) * cell)} ${Math.floor(i / cols) * h})">${later(i, 0.035, 9)}${way(cx, h, i < cols, i + cols >= all.length)}${stop(cx, mid, px * 0.62, o.hue)}${p.put(o.icon, cx, mid, px * 0.86, true)}${words}</g></g>`;
  }).join('');
  const rows = Math.ceil(all.length / cols);
  const svg = p.done(w, rows * h, body);
  if (svg.length >= MAX_CHARS) return null;
  return { svg, width: w, height: rows * h, cell, row: h, cols, auras: all.map((o) => aura(c, h, { hue: o.hue, cx, mid, r: px * 0.6 })) };
}
