// RelAI core / panel: trail-chart — the requests of a session over time in the trail look (NOWY_WYGLAD E5): a post beside
// the road for each request, a flag on the dearest one, the scale in dots; the request's details in the system's own tooltip.
// It takes the place of the columns with a background and a font of their own (PANEL_CLAUDE E3). Drawn in the pane's
// own pixels like every piece of trail.mjs, for an Svg with isInteractive. Pure functions; same ESM rule and same copy
// as plan-state.mjs.

import { scaleLabel } from './charts.mjs';
import { measure } from './drawntext.mjs';
import { esc } from './scene.mjs';
import { HUES, INK, MAX_CHARS, n, pen } from './trailkit.mjs';

/** @typedef {import('./trailkit.mjs').Drawing} Drawing */
/** @typedef {{ value: number | null, title: string }} ChartPoint  `value` null: a request without a price; `title`: the lines of its tooltip */

/** Posts at most: past it neighbours share one. */
export const MAX_POSTS = 60;
/** CSS px: the tallest post, the room over it for the flag, the road under it. */
export const PLOT = Object.freeze({ height: 112, over: 18, road: 13 });
const SCALE = 10.5; // the size of the scale's figures
const POST = Object.freeze({ share: 0.64, widest: 34, outlined: 7 }); // of its pitch; px it may take; px from which an outline fits

/** Where the posts stand: the gutter of the scale on the left, a post in the middle of each pitch. @param {number} w @param {readonly ChartPoint[]} points @param {number} step */
export function layout(w, points, step) {
  const max = Math.max(0, ...points.map((p) => p.value ?? 0));
  const top = step > 0 ? Math.max(1, Math.ceil(max / step - 1e-9)) * step : max;
  const levels = step > 0 ? Array.from({ length: Math.round(top / step) + 1 }, (_, i) => i * step) : [0];
  const gutter = Math.ceil(Math.max(...levels.map((v) => measure(scaleLabel(v, step || 1), SCALE)))) + 9;
  const pitch = (w - gutter - 4) / Math.max(1, points.length);
  const wide = Math.max(1.5, Math.min(POST.widest, pitch * POST.share));
  const base = PLOT.over + PLOT.height;
  const y = (/** @type {number} */ v) => base - (top ? (v / top) * PLOT.height : 0);
  return { levels, gutter, pitch, wide, base, y, mid: (/** @type {number} */ i) => gutter + pitch * (i + 0.5) };
}

/** One post: an outline in ink, its colour, a light side. @param {number} x its middle @param {number} y its top @param {number} base @param {number} w @param {readonly [string, string]} hue */
function post(x, y, base, w, [light, strong]) {
  const left = x - w / 2;
  const r = Math.min(5, w / 2.4);
  const h = Math.max(3, base - y);
  const top = base - h;
  const ink = w >= POST.outlined ? ` stroke="${INK}" stroke-width="2.2"` : '';
  const shine = w >= POST.outlined && h > 12 ? `<path d="M${n(left + w * 0.27)} ${n(top + 6)}V${n(base - 5)}" stroke="${light}" stroke-width="${n(w * 0.17)}" stroke-linecap="round"/>` : '';
  return `<path d="M${n(left)} ${n(base)}V${n(top + r)}q0 ${n(-r)} ${n(r)} ${n(-r)}h${n(w - 2 * r)}q${n(r)} 0 ${n(r)} ${n(r)}V${n(base)}z" fill="${strong}"${ink} stroke-linejoin="round"/>${shine}`;
}

const FLAG = 12; // px it reaches beside its post
/** `way` -1: it flies to the left, off the edge of the drawing. */
const flag = (/** @type {number} */ x, /** @type {number} */ y, /** @type {1 | -1} */ way) => `<path d="M${n(x)} ${n(y)}v-14h${11 * way}l${-3 * way} 3.6 ${3 * way} 3.6h${-9.6 * way}" fill="${HUES.clay[1]}" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"/>`;

/**
 * The chart, or null when there is nothing to show (the caller then says it in blocks of text).
 * @param {number} w CSS px @param {readonly ChartPoint[]} points @param {{ step: number, mark: number }} o the scale's step; the dearest post
 * @returns {Drawing | null}
 */
export function callChart(w, points, o) {
  if (!points.length) return null;
  const p = pen();
  const { levels, gutter, pitch, wide, base, y, mid } = layout(w, points, o.step);
  const h = base + PLOT.road;

  // Without a single price there is no scale: "$0" would say the requests were free
  const scale = (points.some((pt) => pt.value !== null) ? levels : []).map((v) => p.say(scaleLabel(v, o.step || 1), SCALE, gutter - 8, (v ? y(v) : base) + 3.7, 'var(--m)', { at: 'end' })
    + (v ? `<path d="M${gutter} ${n(y(v))}H${w - 4}" stroke="var(--road)" stroke-opacity=".6" stroke-width="2" stroke-dasharray=".1 7" stroke-linecap="round"/>` : '')).join('');
  const line = `M${gutter - 2} ${base + 4}H${w - 5}`;
  const road = `<path d="${line}" stroke="${INK}" stroke-width="9" stroke-linecap="round"/><path d="${line}" stroke="var(--road)" stroke-width="5.6" stroke-linecap="round"/>`
    + `<path d="${line}" stroke="#fff" stroke-opacity=".45" stroke-width="1.1" stroke-dasharray="5 7"/>`;

  const posts = points.map((pt, i) => {
    const x = mid(i);
    const isDearest = i === o.mark && pt.value !== null;
    const body = pt.value === null
      ? `<circle cx="${n(x)}" cy="${base - 5}" r="${n(Math.min(4.5, wide / 2))}" fill="var(--card2)" stroke="var(--road)" stroke-width="2"/>`
      : (isDearest ? flag(x, y(pt.value), x + FLAG > w ? -1 : 1) : '') + post(x, y(pt.value), base, wide, HUES[isDearest ? 'amber' : 'blue']);
    // The whole pitch answers the pointer, so a low post is as easy to reach as a tall one
    return `<g class="b"><title>${esc(pt.title)}</title><rect x="${n(x - pitch / 2)}" y="0" width="${n(pitch)}" height="${h}" fill="transparent"/><g class="c">${body}</g></g>`;
  }).join('');

  const css = '<style>.b:hover .c{filter:brightness(1.18)}</style>';
  const svg = p.done(w, h, `${css}${scale}${road}${posts}`);
  return svg.length < MAX_CHARS ? { svg, width: w, height: h } : null;
}
