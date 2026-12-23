// relai-wzor-sceny: five looks of everything under a scene — tiles, lists, headings, cards, tabs (NOWY_WYGLAD E1, round 2).
// They differ by shape: a shelf, paper notes, signposts, vials, a trail. A list is one drawing (letters and icons written
// once) and its rows are hot fields over it; what stands under the pointer is a second, light drawing: `aura`.
// Pure functions, sizes in CSS px. A piece whose words the drawn letters cannot say comes back null.

import { fit, isDrawable, measure, wrap } from './core/drawntext.mjs';
import { HUES, INK, LIQUID, LOOKS, PAINT, SIGN_CALM, arrow, board, hopping, inks, isPlain, n, pen, plank, post, sheet, stop, tape, vessel, way } from './kit.mjs';

export { LOOKS };

/** @typedef {{ look: string, isBright: boolean, isBig: boolean }} Style */
/** @typedef {{ svg: string, width: number, height: number }} Drawing */

/** Signs and minus the letters do not hold, said with ones they do. */
const said = (/** @type {string} */ words) => words.replace(/\u2212/g, '–').replace(/\u00a0/g, ' ');
/** The size words are said at: smaller before they are cut, down to `least`. */
const snug = (words, px, least, room) => Math.max(least, Math.min(px, (px * room) / Math.max(1, measure(words, px))));
const by = (look, values) => values[look];
const NOTE = '#fdf1d3';

/** Quotes weigh twice in a tree: a drawing without apostrophes of its own is written with them. */
export const light = (svg) => (svg.includes("'") ? svg : svg.split('"').join("'"));

/** A drawing of nothing: it gives a hot field its size. */
export const blank = (w, h) => (`<svg xmlns="http://www.w3.org/2000/svg" width="${n(w)}" height="${n(h)}"/>`).replace(/"/g, "'");

/** The body a piece stands on, at its own zero. @returns {{ defs: string, body: string }} */
function under(s, w, h, o) {
  const [a, b] = HUES[o.hue];
  if (s.look === 'shelf') return { defs: '', body: plank(w, h - 12, o.hue, s.isBright) };
  if (s.look === 'notes') return { defs: '', body: sheet(w, h, s.isBright ? NOTE : 'var(--paper)', o.fold ?? 11) + (o.isTaped === false ? '' : tape(o.cx - 11, b)) };
  if (s.look === 'signs') return { defs: '', body: post(h) + board(4, 4, w - 5, h - 8, s.isBright ? PAINT[o.hue] : SIGN_CALM, s.isBright ? '#fff' : a) };
  if (s.look === 'vials') return vessel(1, 3, w - 2, h - 6, o.share ?? 0, o.hue, o.id ?? 'v');
  return { defs: '', body: way(o.cx, h, o.isEnd, o.isStart) + stop(o.cx, o.mid, o.r, o.hue, s.isBright) };
}

const STAR = 'M0 -4.6L1.2 -1.2 4.6 0 1.2 1.2 0 4.6 -1.2 1.2 -4.6 0 -1.2 -1.2Z';
/** What the pointer adds, lying over the piece: a light in the look's manner and sparks about the icon. */
export function aura(s, w, h, o) {
  const [a, b] = HUES[o.hue];
  const { cx, mid, r } = o;
  const at = [[cx - r, mid - r * 0.7, 0], [cx + r * 0.95, mid - r * 0.55, 0.35], [cx + r * 0.7, mid + r * 0.85, 0.7]];
  const stars = at.map(([x, y, d]) => `<g transform="translate(${n(Math.max(5, x))} ${n(Math.max(5, y))})"><path class="star" style="animation-delay:${d}s" d="${STAR}" fill="${a}" stroke="${INK}" stroke-width="1.1"/></g>`).join('');
  const body = by(s.look, {
    shelf: `<rect x="1" y="1" width="${w - 2}" height="${h - 5}" rx="10" fill="${b}" opacity=".13"/><path class="march" d="M8 ${h - 1.4}H${w - 8}" stroke="${a}" stroke-width="2" stroke-linecap="round" stroke-dasharray="7 7"/>`,
    notes: `<path d="M5 6L${w - 6} 5.6 ${w - 5} ${h - 7} 4 ${h - 6.4}Z" fill="${b}" opacity=".12"/><path class="gr" d="M12 ${n(h - 6.4)}q${n(w * 0.2)} -1.6 ${n(w * 0.42)} -.4t${n(w * 0.42)} -.4" fill="none" stroke="${b}" stroke-width="2.6" stroke-linecap="round"/>`,
    signs: `<path class="march" d="M8 6.6H${n(w - 14)}L${n(w - 4.4)} ${h / 2}L${n(w - 14)} ${h - 6.6}H8Z" fill="#fff" fill-opacity=".1" stroke="#fff" stroke-opacity=".85" stroke-width="1.8" stroke-linejoin="round" stroke-dasharray="8 6"/>`,
    vials: `<rect x="3" y="5" width="${w - 6}" height="${h - 10}" rx="${Math.min(h / 2 - 5, 15)}" fill="#fff" opacity=".07"/>${[cx + r * 0.6, w - 24, w - 13].map((k, i) => `<circle class="up" style="animation-delay:${n(i * 0.24)}s" cx="${n(k)}" cy="${n(h * (0.62 + (i % 2) * 0.1))}" r="${1.8 + (i % 3) * 0.7}" fill="none" stroke="${a}" stroke-width="1.3"/>`).join('')}`,
    trail: `<rect x="1" y="1" width="${w - 2}" height="${h - 2}" rx="12" fill="${b}" opacity=".1"/><circle class="ring" cx="${cx}" cy="${mid}" r="${n(r + 1)}" fill="none" stroke="${a}" stroke-width="2.4"/>`,
  });
  return pen().done(w, h, body + stars);
}

const LEFT = { shelf: 6, notes: 14, signs: 22, vials: 10, trail: 4 };
const RIGHT = { shelf: 6, notes: 12, signs: 14, vials: 15, trail: 4 };

/**
 * A tile: an icon, what it is, the figure, a note, and where a press leads. The icon is a drawing of its own, so under the
 * pointer a hopping one can take its place.
 * @param {Style} s @param {number} w
 * @param {{ icon: string, hue: string, label: string, value: string, note: string, go: string, share?: number, isEnd?: boolean }} raw
 */
export function tile(s, w, raw) {
  const o = { ...raw, label: said(raw.label), value: said(raw.value), note: said(raw.note), go: said(raw.go) };
  if (!isPlain([o.label, o.value, o.note, o.go])) return null;
  const p = pen();
  const big = s.isBig ? 50 : 38;
  const h = (s.isBig ? 76 : 66) + by(s.look, { shelf: 6, notes: 2, signs: 4, vials: 6, trail: 0 });
  const ink = inks(s.look, o.hue, s.isBright);
  const box = big * 1.1;
  const cx = LEFT[s.look] + box / 2;
  const mid = s.look === 'shelf' ? (h - 11) / 2 : h / 2;
  const x = LEFT[s.look] + box + 9;
  const right = w - RIGHT[s.look];
  const goes = o.go ? measure(o.go, 10.5) + 14 : 0;
  // The place it leads to is named only where the label keeps its room; the arrow always stays
  const isNamed = o.go !== '' && right - x - goes - 8 >= measure(o.label, 11);
  const go = !o.go ? '' : isNamed ? p.say(o.go, 10.5, right - 13, mid - 15.4, ink.go, { at: 'end' }) + arrow(right - 10.5, mid - 19, ink.go, 2) : arrow(right - 10.5, mid - 18.6, ink.go);
  const room = right - x;
  const top = room - (o.go ? (isNamed ? goes + 6 : 14) : 0);
  const words = p.say(o.label, snug(o.label, 11, 9.4, top), x, mid - 15.4, ink.m, { max: top })
    + p.say(o.value, snug(o.value, 17, 13, room), x, mid + 5, ink.t, { max: room })
    + p.say(o.note, snug(o.note, 10.5, 9.2, room), x, mid + 21, ink.m, { max: room });
  const u = under(s, w, h, { hue: o.hue, cx, mid, r: n(big * 0.62), share: o.share, isEnd: o.isEnd, isStart: o.isStart });
  const cy = s.look === 'shelf' ? h - 11 - big / 2 : mid;
  const px = s.look === 'trail' ? big * 0.84 : big;
  const still = pen();
  return {
    base: p.done(w, h, u.body + words + go, u.defs),
    still: still.done(w, h, `<g class="in">${still.put(o.icon, cx, cy, px)}</g>`),
    hop: hopping(w, h, o.icon, cx, cy, px),
    aura: aura(s, w, h, { hue: o.hue, cx, mid: cy, r: big * 0.6 }),
    width: w, height: h,
  };
}

/** @typedef {{ icon: string, hue: string, name: string, note: string, end: { words: string, tone: 't' | 'ok' | 'bad' | 'm' }[], share: number | null, isOpen?: boolean }} Row */
/**
 * A list as one drawing: icon, name, note, figures at the end, and the share of the longest one as the look draws it.
 * @param {Style} s @param {number} w @param {Row[]} rows
 */
export function list(s, w, rows) {
  const all = rows.map((r) => ({ ...r, name: said(r.name), note: said(r.note), end: r.end.map((e) => ({ ...e, words: said(e.words) })) }));
  if (!all.length || !isPlain(all.flatMap((r) => [r.name, r.note, ...r.end.map((e) => e.words)]))) return null;
  const p = pen();
  const px = s.isBig ? 32 : 25;
  const h = by(s.look, { shelf: 44, notes: 44, signs: 42, vials: 43, trail: 44 }) + (s.isBig ? 6 : 0);
  const cx = by(s.look, { shelf: 6, notes: 12, signs: 22, vials: 11, trail: 6 }) + px / 2;
  const mid = s.look === 'shelf' || s.look === 'trail' ? (h - 7) / 2 : h / 2;
  const x = cx + px / 2 + 9;
  const drawn = all.map((o, i) => {
    const ink = inks(s.look, o.hue, s.isBright);
    // A board is as long as its share: the list itself is the chart
    const least = x + measure(o.name, 12.5) + o.end.reduce((sum, e) => sum + measure(e.words, 12.5) + 7, 0) + 24;
    const span = s.look === 'signs' && o.share !== null ? Math.min(w - 5, Math.max(least, (0.4 + 0.6 * o.share) * (w - 5))) : w - 5;
    const right = s.look === 'signs' ? 4 + span - 18 : w - by(s.look, { shelf: 6, notes: 13, vials: 15, trail: 4 });
    const ends = [...o.end].reverse().reduce((r, e) => ({ at: r.at - measure(e.words, 12.5) - 7, body: p.say(e.words, 12.5, r.at, mid + 4.4, ink[e.tone], { at: 'end' }) + r.body }), { at: right, body: '' });
    const room = { max: Math.max(12, ends.at - x - 3) };
    const words = o.note ? p.say(o.name, 12.5, x, mid - 1.6, ink.t, room) + p.say(o.note, 9.6, x, mid + 11.6, ink.m, room) : p.say(o.name, 12.5, x, mid + 4.4, ink.t, room);
    const u = rowBody(s, w, h, { ...o, i, span, right, x, cx, mid, px, isEnd: i === all.length - 1 });
    return { defs: u.defs, body: `<g transform="translate(0 ${i * h})"><g class="in" style="animation-delay:${n(Math.min(i, 8) * 0.04)}s">${u.body}${p.put(o.icon, cx, mid, s.look === 'trail' ? px * 0.86 : px, true)}${words}${ends.body}</g></g>` };
  });
  return {
    svg: p.done(w, h * all.length, drawn.map((d) => d.body).join(''), drawn.map((d) => d.defs).join('')),
    width: w, height: h * all.length, row: h,
    auras: all.map((o) => aura(s, w, h, { hue: o.hue, cx, mid, r: px * 0.62 })),
  };
}

function rowBody(s, w, h, o) {
  const [a, b] = HUES[o.hue];
  const share = Math.max(0.02, Math.min(1, o.share ?? 0));
  const lit = o.isOpen ? `<rect x="1" y="1" width="${w - 2}" height="${h - 3}" rx="9" fill="${b}" opacity=".2"/>` : '';
  if (s.look === 'shelf') {
    const y = h - 4;
    const bar = o.share === null ? '' : `<g class="gr"><path d="M3 ${y}H${n(3 + (w - 6) * share)}" stroke="${b}" stroke-width="3.6" stroke-linecap="round"/><path d="M5 ${y - 1}H${n(5 + (w - 10) * share)}" stroke="${a}" stroke-width="1" stroke-linecap="round"/></g>`;
    return { defs: '', body: `${lit}<path d="M3 ${y}H${w - 3}" stroke="${INK}" stroke-width="6.4" stroke-linecap="round"/><path d="M3 ${y}H${w - 3}" stroke="var(--wood1)" stroke-width="3.6" stroke-linecap="round"/>${bar}` };
  }
  if (s.look === 'notes') {
    const long = n((o.right - o.x + 4) * Math.max(0.03, share));
    const mark = o.share === null ? '' : `<path class="gr" d="M${n(o.x - 4)} ${n(o.mid - 7)}l${long} -2.4 1.6 16 -${long} 2Z" fill="${b}" opacity="${s.isBright ? '.6' : '.42'}"/>`;
    return { defs: '', body: `${sheet(w, h, s.isBright ? NOTE : 'var(--paper)', 0)}${lit}${mark}${o.isOpen ? tape(w * 0.46, b) : ''}` };
  }
  if (s.look === 'signs') return { defs: '', body: post(h) + board(4, 3, o.span, h - 6, s.isBright ? PAINT[o.hue] : SIGN_CALM, s.isBright ? '#fff' : a) + (o.isOpen ? `<path d="M9 ${h - 7}H${n(o.span - 12)}" stroke="#fff" stroke-width="2" stroke-linecap="round"/>` : '') };
  if (s.look === 'vials') return vessel(1, 3, w - 2, h - 6, o.isOpen ? 1 : o.share ?? 0, o.isOpen ? 'teal' : o.hue, `v${o.i}`);
  const to = n(o.x + (w - o.x - 14) * share);
  const path = (e) => `M${n(o.x)} ${h - 6}q${n((e - o.x) / 4)} -3.4 ${n((e - o.x) / 2)} 0t${n((e - o.x) / 2)} 0`;
  const track = o.share === null ? '' : `<path d="${path(w - 14)}" fill="none" stroke="var(--road)" stroke-opacity=".5" stroke-width="2.4" stroke-dasharray="1 5" stroke-linecap="round"/><g class="gr"><path d="${path(to)}" fill="none" stroke="${INK}" stroke-width="6" stroke-linecap="round"/><path d="${path(to)}" fill="none" stroke="${b}" stroke-width="3.4" stroke-linecap="round"/></g><path d="M${to} ${h - 6}v-12h8l-2.2 3 2.2 3h-8" fill="${b}" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/>`;
  return { defs: '', body: `${lit}${way(o.cx, h, o.isEnd, o.i === 0)}<circle cx="${o.cx}" cy="${n(o.mid)}" r="${n(o.px * 0.62)}" fill="var(--card2)" stroke="${INK}" stroke-width="2"/>${track}` };
}

/** The plate of a heading, `wide` with its words. */
function plate(s, w, wide, title, px, say) {
  if (s.look === 'shelf') return `<rect x="1.5" y="3" width="${n(wide)}" height="26" rx="5" fill="#7a5330" stroke="${INK}" stroke-width="2"/><path d="M6 6.6H${n(wide - 5)}" stroke="#c99a63" stroke-width="1.8" stroke-linecap="round"/><path d="M36 25.6H${n(wide - 12)}" stroke="#5d3e22" stroke-width="1.3" stroke-linecap="round"/><circle cx="${n(wide - 5)}" cy="16" r="1.7" fill="${INK}"/>${say(title, px, 32, 21, '#fff8ea')}`;
  if (s.look === 'notes') return `<path d="M3 5H${n(wide + 8)}L${n(wide)} 16L${n(wide + 8)} 27H3L9 16Z" fill="#2f6fc4" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/><path d="M12 8.4H${n(wide - 2)}" stroke="#fff" stroke-opacity=".45" stroke-width="1.5" stroke-linecap="round"/>${say(title, px, 33, 21, '#fff')}`;
  if (s.look === 'signs') return `<path d="M9 10H15.4V34H9Z" fill="var(--wood2)" stroke="${INK}" stroke-width="1.9"/>${board(2, 3.4, wide + 8, 25, '#f2ae45', '#fff')}${say(title, px, 32, 21, '#2a1702')}`;
  if (s.look === 'vials') return `<rect x="1.5" y="3" width="${n(wide + 4)}" height="26" rx="13" fill="#0b6a94" stroke="${INK}" stroke-width="2.1"/><path d="M12 7H${n(wide - 8)}" stroke="#fff" stroke-opacity=".5" stroke-width="2" stroke-linecap="round"/>${say(title, px, 33, 21, '#fff')}`;
  return `<path d="M2 28.4V14Q2 3 15 3T28 14V28.4Z" fill="var(--road)" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/><path d="M0 28.6H${w}" stroke="#4a8a4c" stroke-width="2.2" stroke-linecap="round"/><path d="M34 28.4q.8 -3.6 -.6 -5.6 3 1.4 3.4 5.4 .4 -3 2 -4.6 -.2 3 .8 4.8Z" fill="#4fae5f"/>${say(title, px, 44, 21, 'var(--t)')}`;
}

/** The heading of a section; `isOpen` null: it does not fold. @param {Style} s @param {number} w @param {{ icon: string, title: string, count: string, isOpen: boolean | null }} raw */
export function heading(s, w, raw) {
  const o = { ...raw, title: said(raw.title), count: said(raw.count) };
  if (!isPlain([o.title, o.count])) return null;
  const p = pen();
  const px = 14.5;
  const title = fit(o.title, px, w - 60);
  const wide = Math.min(w - 12, measure(title, px) + 46);
  const mark = o.isOpen === null ? '' : `<path d="M${w - 16} ${o.isOpen ? 19 : 13}l5 ${o.isOpen ? -5 : 5} 5 ${o.isOpen ? 5 : -5}" fill="none" stroke="var(--t)" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`;
  const end = w - (o.isOpen === null ? 4 : 24);
  const room = end - wide - 18;
  const told = measure(o.count, 11.5) <= room ? o.count : o.count.split(' · ')[0] ?? '';
  const count = told && room > 24 ? p.say(told, 11.5, end, 20.4, 'var(--m)', { at: 'end', max: room }) : '';
  return {
    svg: p.done(w, 34, plate(s, w, wide, title, px, p.say) + p.put(o.icon, 15, 16, 25) + count + mark),
    aura: aura(s, w, 34, { hue: 'amber', cx: 14, mid: 16, r: 11 }), width: w, height: 34,
  };
}

/**
 * The card on top of a tab: what goes on now, its state, how far it is, and room below for drawn buttons (`foot` px).
 * @param {Style} s @param {number} w
 * @param {{ icon: string, hue: string, eyebrow: string, title: string, note: string, tone: 'ok' | 'go' | 'm', done: number, total: number, foot: number }} raw
 */
export function card(s, w, raw) {
  const o = { ...raw, eyebrow: said(raw.eyebrow), title: said(raw.title), note: said(raw.note) };
  if (!isPlain([o.eyebrow, o.title, o.note])) return null;
  const p = pen();
  const big = w < 320 ? 44 : 58;
  const ink = inks(s.look, o.hue, s.isBright);
  const cx = LEFT[s.look] + big * 0.55;
  const x = LEFT[s.look] + big * 1.1 + 11;
  const right = w - RIGHT[s.look] - 2;
  const px = w < 320 ? 15 : 18;
  const titles = wrap(o.title, px, right - x, 2);
  const notes = wrap(o.note, 11.2, right - x, 3);
  const top = 13;
  const yTitle = top + 13 + px;
  const yNote = yTitle + (titles.length - 1) * (px + 3) + 17;
  const yBar = yNote + (notes.length - 1) * 14 + 9;
  const tall = Math.max(yBar + (o.total ? 15 : 2), top + big + 4);
  const h = Math.ceil(tall + o.foot + (s.look === 'shelf' ? 14 : 9));
  const mid = top + big / 2 + 2;
  const words = p.say(o.eyebrow, 11, x, top + 9, ink.m, { max: right - x })
    + titles.map((t, i) => p.say(t, px, x, yTitle + i * (px + 3), ink.t, { max: right - x })).join('')
    + notes.map((t, i) => p.say(t, 11.2, x, yNote + i * 14, ink[o.tone], { max: right - x })).join('');
  const u = under(s, w, h, { hue: o.hue, cx, mid, r: n(big * 0.6), share: o.total ? o.done / o.total : 0, isEnd: true, isStart: true });
  const bar = o.total ? points(s, x, yBar, right - x, o) : '';
  return { svg: p.done(w, h, `${u.body}<g class="in">${p.put(o.icon, cx, mid, s.look === 'trail' ? big * 0.86 : big)}</g>${words}${bar}`, u.defs), width: w, height: h, left: x };
}

/** The points done of a stage: one mark a point while they fit, else one bar. */
function points(s, x, y, w, o) {
  const [a, b] = HUES[o.hue === 'amber' ? 'teal' : o.hue];
  const step = Math.min(17, w / o.total);
  if (step >= 9) {
    const shape = (i) => {
      const cx = n(x + step * i + step / 2 - 1);
      const isDone = i < o.done;
      const fill = isDone ? b : 'none';
      const edge = isDone ? INK : 'currentColor';
      if (s.look === 'notes' || s.look === 'shelf') return `<rect x="${n(cx - 4.4)}" y="${y - 0.4}" width="8.8" height="8.8" rx="2.4" fill="${fill}" stroke="${edge}" stroke-width="1.7"/>`;
      if (s.look === 'signs') return `<path d="M${n(cx - 4.4)} ${y}h5.4l3.6 4 -3.6 4h-5.4Z" fill="${fill}" stroke="${edge}" stroke-width="1.7" stroke-linejoin="round"/>`;
      return `<circle cx="${cx}" cy="${y + 4}" r="4.4" fill="${fill}" stroke="${edge}" stroke-width="1.7"/>`;
    };
    return `<g style="color:#8f9bb3">${Array.from({ length: o.total }, (_, i) => shape(i)).join('')}</g>`;
  }
  return `<rect x="${x}" y="${y}" width="${n(w)}" height="8" rx="4" fill="${INK}"/><g class="gr"><rect x="${x + 1.6}" y="${y + 1.6}" width="${n(Math.max(5, (w - 3.2) * (o.done / o.total)))}" height="4.8" rx="2.4" fill="${b}"/><path d="M${x + 4} ${y + 3}h${n(Math.max(1, (w - 10) * (o.done / o.total)))}" stroke="${a}" stroke-width="1.2" stroke-linecap="round"/></g>`;
}

/** The tabs as one drawing of equal cells, the open one standing out in the look's manner. @param {Style} s @param {number} w @param {{ icon: string, hue: string, label: string, isOn: boolean }[]} tabs */
export function tabBar(s, w, tabs) {
  const p = pen();
  const cell = w / tabs.length;
  const h = 58;
  const body = tabs.map((t, i) => {
    const c = Math.floor(cell) - 4;
    const [a, b] = HUES[t.hue];
    const on = !t.isOn ? '' : by(s.look, {
      shelf: `<rect x="2" y="2" width="${c - 2}" height="${h - 12}" rx="9" fill="${b}" opacity=".2"/>${`<g transform="translate(0 ${h - 13})">${plank(c + 1, 1, t.hue)}</g>`}`,
      notes: `${sheet(c + 2, h, s.isBright ? NOTE : 'var(--paper)', 0)}${tape(c / 2 - 10, b)}`,
      signs: `<path d="M${n(c / 2 - 3)} 40V${h}h6V40Z" fill="var(--wood2)" stroke="${INK}" stroke-width="1.8"/>${board(1, 3, c + 1, h - 14, s.isBright ? PAINT[t.hue] : SIGN_CALM, s.isBright ? '#fff' : a)}`,
      vials: `<rect x="2" y="3" width="${c - 2}" height="${h - 8}" rx="17" fill="${LIQUID[t.hue]}" stroke="${INK}" stroke-width="2.2"/><path d="M14 8H${c - 14}" stroke="#fff" stroke-opacity=".5" stroke-width="2.2" stroke-linecap="round"/>`,
      trail: `<path d="M4 ${h - 6}H${c - 2}" stroke="${INK}" stroke-width="7" stroke-linecap="round"/><path d="M4 ${h - 6}H${c - 2}" stroke="${b}" stroke-width="4" stroke-linecap="round"/><circle cx="${n(c / 2 + 0.5)}" cy="19" r="17.4" fill="${b}" opacity=".24"/>`,
    });
    const ink = t.isOn ? inks(s.look, t.hue, s.isBright).t : 'var(--m)';
    const lift = t.isOn && s.look === 'notes' ? 3 : 0;
    const size = t.isOn ? 29 : 25;
    return `<g transform="translate(${n(i * cell)} 0)">${on}<g class="in" style="animation-delay:${n(i * 0.05)}s">${p.put(t.icon, c / 2 + 0.5, 19 + lift, size)}</g>${p.say(t.label, measure(t.label, 11) <= c - 4 ? 11 : 9.8, c / 2 + 0.5, 43 + lift, ink, { at: 'mid', max: c + 2 })}</g>`;
  }).join('');
  return { svg: p.done(w, h, body), width: w, height: h, cell, auras: tabs.map((t) => aura({ ...s, look: s.look === 'signs' ? 'shelf' : s.look }, Math.floor(cell) - 4, h - 4, { hue: t.hue, cx: (cell - 4) / 2, mid: 19, r: 17 })) };
}

/** The five looks to choose from, each cell drawn in its own. @param {{ isBright: boolean }} s @param {number} w @param {string} now @param {readonly (readonly [string, string])[]} looks */
export function lookBar(s, w, now, looks) {
  const p = pen();
  const cols = w >= 400 ? 5 : 3;
  const cell = w / cols;
  const c = Math.floor(cell) - 6;
  const h = 62;
  const ART = { shelf: 'archive', notes: 'prompt', signs: 'map', vials: 'keeper', trail: 'today' };
  const HUE = { shelf: 'amber', notes: 'blue', signs: 'green', vials: 'teal', trail: 'clay' };
  const cells = looks.map(([look, name], i) => {
    const own = { look, isBright: s.isBright, isBig: false };
    const u = under(own, c, 40, { hue: HUE[look], cx: 20, mid: 20, r: 15, share: 0.62, id: `k${i}`, fold: 7 });
    const ink = inks(look, HUE[look], s.isBright);
    const lines = `<path d="M44 ${look === 'shelf' ? 10 : 15}H${c - 20}" stroke="${ink.t}" stroke-width="3.6" stroke-linecap="round"/><path d="M44 ${look === 'shelf' ? 19 : 25}H${n(44 + (c - 64) * 0.6)}" stroke="${ink.m}" stroke-width="2.6" stroke-linecap="round"/>`;
    const isOn = look === now;
    const mark = isOn ? `<rect x="${n(c / 2 - measure(name, 11) / 2 - 9)}" y="42.5" width="${n(measure(name, 11) + 18)}" height="17" rx="8.5" fill="#0f84b8" stroke="${INK}" stroke-width="1.8"/>` : '';
    return { defs: u.defs, body: `<g transform="translate(${n((i % cols) * cell + 2)} ${Math.floor(i / cols) * h + 1})"${isOn ? '' : ' opacity=".82"'}>${u.body}${p.put(ART[look], 20 + (look === 'signs' ? 6 : 0), look === 'shelf' ? 14 : 20, look === 'trail' ? 21 : 25)}${lines}${mark}${p.say(name, 11, c / 2, 55, isOn ? '#fff' : 'var(--t)', { at: 'mid', max: c })}</g>` };
  });
  const rows = Math.ceil(looks.length / cols);
  return { svg: p.done(w, rows * h, cells.map((x) => x.body).join(''), cells.map((x) => x.defs).join('')), width: w, height: rows * h, cell, row: h, cols, aura: aura({ look: 'trail' }, c, h - 4, { hue: 'teal', cx: 20, mid: 20, r: 16 }) };
}

/**
 * Commands as a field of small pieces: an icon, a name, two lines of what it does.
 * @param {Style} s @param {number} w @param {{ icon: string, hue: string, name: string, note: string }[]} raw
 */
export function grid(s, w, raw) {
  const all = raw.map((o) => ({ ...o, name: said(o.name), note: said(o.note) }));
  if (!all.length || !isPlain(all.flatMap((o) => [o.name, o.note]))) return null;
  const p = pen();
  const cols = w >= 640 ? 3 : w >= 400 ? 2 : 1;
  const cell = w / cols;
  const c = Math.floor(cell) - (cols > 1 ? 6 : 0);
  const px = s.isBig ? 42 : 34;
  const h = (s.isBig ? 66 : 60) + (s.look === 'shelf' ? 6 : 0);
  const cx = LEFT[s.look] + px * 0.58;
  const mid = s.look === 'shelf' ? (h - 11) / 2 : h / 2;
  const x = LEFT[s.look] + px * 1.16 + 8;
  const right = c - RIGHT[s.look];
  const cells = all.map((o, i) => {
    const ink = inks(s.look, o.hue, s.isBright);
    const u = under(s, c, h, { hue: o.hue, cx, mid, r: n(px * 0.62), share: 0, id: `c${i}`, isStart: i < cols, isEnd: i + cols >= all.length });
    const lines = wrap(o.note, 10, right - x, 2);
    const y = mid - (lines.length > 1 ? 9 : 3);
    const size = snug(o.name, 13, 10, right - x);
    const words = p.say(o.name, size, x, y, ink.t, { max: right - x }) + lines.map((t, k) => p.say(t, 10, x, y + 14 + k * 12.4, ink.m, { max: right - x })).join('');
    return { defs: u.defs, body: `<g transform="translate(${n((i % cols) * cell)} ${Math.floor(i / cols) * h})"><g class="in" style="animation-delay:${n(Math.min(i, 9) * 0.035)}s">${u.body}${p.put(o.icon, cx, s.look === 'shelf' ? h - 12 - px / 2 : mid, s.look === 'trail' ? px * 0.86 : px, true)}${words}</g></g>` };
  });
  const rows = Math.ceil(all.length / cols);
  return {
    svg: p.done(w, rows * h, cells.map((x) => x.body).join(''), cells.map((x) => x.defs).join('')),
    width: w, height: rows * h, cell, row: h, cols, auras: all.map((o) => aura(s, c, h, { hue: o.hue, cx, mid, r: px * 0.6 })),
  };
}

/** Every icon with its name. @param {readonly (readonly [string, string])[]} names @param {number} w */
export function gallery(names, w) {
  const p = pen();
  const cols = w >= 440 ? 6 : w >= 300 ? 4 : 3;
  const step = w / cols;
  const body = names.map(([name, words], i) => {
    const x = (i % cols) * step + step / 2;
    const y = Math.floor(i / cols) * 68;
    return p.put(name, x, y + 24, 42) + p.say(words, 9.6, x, y + 59, 'var(--m)', { at: 'mid', max: step - 4 });
  }).join('');
  const h = Math.ceil(names.length / cols) * 68;
  return { svg: p.done(w, h, body), width: w, height: h };
}

/** What the words of a button on a piece are painted with; null where the button's own colour reads. @param {Style} s @param {string} hue */
export function buttonInk(s, hue) {
  const { t } = inks(s.look, hue, s.isBright);
  return t.startsWith('var') ? null : t;
}
