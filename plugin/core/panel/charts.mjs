// RelAI core / panel: charts — the drawings of the cost report (plan PANEL_CLAUDE, E3).
//
// Geometry only: no word is placed by a coordinate here (L-0137, "layout bez rozjazdów"). Labels
// stand beside the drawings in the pane's own boxes, where the surface lays them out; a figure on its
// own ("$0.42") is drawn by wordArt (drawntext.mjs). The requests over time are a drawing of the trail look: trail-chart.mjs.
// A desktop draws these as Svg; the terminal gets the same figures as blocks of text. Every
// drawing carries width="1000": an Svg element without a width takes the markup's own width
// (2.1.293 types), and markup without one drew nothing on the desktop (E3, live, 2026-10-08).
//
// ESM without engine or Node API, for the same reason as cache-timer.mjs; the plugin carries a
// byte-identical copy written by core/tools/sync-panel-core.js.

/** @typedef {{ value: number, color: string }} Slice */

/**
 * One rounded bar split into slices by value, as wide as its slot (the viewBox stretches).
 * Slices of zero are left out; an all-zero bar is the empty track alone.
 * @param {readonly Slice[]} slices
 * @param {string} track  the color under the slices
 * @param {number} height  in CSS pixels
 */
export function stackBar(slices, track, height) {
  const W = 1000;
  const total = slices.reduce((s, x) => s + Math.max(0, x.value), 0);
  let x = 0;
  const rects = [];
  for (const s of slices) {
    if (!total || s.value <= 0) continue;
    const w = (s.value / total) * W;
    rects.push(`<rect x="${x.toFixed(2)}" y="0" width="${(w + 0.5).toFixed(2)}" height="${height}" fill="${s.color}"/>`);
    x += w;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${height}" preserveAspectRatio="none" width="${W}" height="${height}">`
    + `<defs><clipPath id="c"><rect width="${W}" height="${height}" rx="${height / 2}" ry="${height / 2}"/></clipPath></defs>`
    + `<g clip-path="url(#c)"><rect width="${W}" height="${height}" fill="${track}"/>${rects.join('')}</g></svg>`;
}

/**
 * Columns over time, one per value, the tallest the full height; null draws an empty slot.
 * The column at `mark` takes `markColor` (the most expensive turn).
 * @param {readonly (number | null)[]} values
 * @param {{ color: string, markColor: string, track: string, mark: number, height: number }} o
 */
export function columns(values, o) {
  const W = 1000;
  const n = Math.max(1, values.length);
  const step = W / n;
  const gap = Math.min(step * 0.28, 14);
  const max = Math.max(0, ...values.map((v) => v ?? 0));
  const bars = values.map((v, i) => {
    const x = i * step + gap / 2;
    const w = Math.max(1, step - gap);
    const h = v && max ? Math.max(2, (v / max) * (o.height - 2)) : 2;
    const fill = v === null ? o.track : i === o.mark ? o.markColor : o.color;
    return `<rect x="${x.toFixed(2)}" y="${(o.height - h).toFixed(2)}" width="${w.toFixed(2)}" height="${h.toFixed(2)}" rx="${Math.min(4, w / 3).toFixed(2)}" fill="${fill}"/>`;
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${o.height}" preserveAspectRatio="none" width="${W}" height="${o.height}">${bars.join('')}</svg>`;
}

/**
 * A round step for a scale over 0..max: 1, 2 or 5 times a power of ten, giving about `lines`
 * grid lines; 0 for an empty scale.
 * @param {number} max @param {number} [lines]
 */
export function niceStep(max, lines = 4) {
  if (!(max > 0)) return 0;
  const raw = max / lines;
  const pow = 10 ** Math.floor(Math.log10(raw));
  const unit = raw / pow;
  return (unit <= 1 ? 1 : unit <= 2 ? 2 : unit <= 5 ? 5 : 10) * pow;
}

/** A scale value in dollars, with as many decimals as the step needs ("$0.05", "$0.1" never). */
export function scaleLabel(/** @type {number} */ v, /** @type {number} */ step) {
  if (v === 0) return '$0';
  if (step >= 1) return '$' + v.toFixed(0);
  // As many places as the step has, so two marks never say the same; the hair takes the error of the logarithm
  return '$' + v.toFixed(Math.max(2, Math.ceil(-Math.log10(step) - 1e-9)));
}

/**
 * Consecutive ranges [first, last] covering 0..n-1 in at most `max` columns, as even as they
 * can be; one range per item when they fit.
 * @param {number} n @param {number} max
 * @returns {[number, number][]}
 */
export function bucketRanges(n, max) {
  if (n <= 0) return [];
  const per = Math.ceil(n / max);
  /** @type {[number, number][]} */
  const out = [];
  for (let s = 0; s < n; s += per) out.push([s, Math.min(n - 1, s + per - 1)]);
  return out;
}

/**
 * The terminal's bar: `cols` cells of █ split by value, each run in its slice's color; a value
 * that rounds to nothing keeps one cell when it is not zero, so no slice disappears.
 * @param {readonly Slice[]} slices
 * @param {number} cols
 * @returns {{ text: string, color: string }[]}
 */
export function blocks(slices, cols) {
  const live = slices.filter((s) => s.value > 0);
  const total = live.reduce((s, x) => s + x.value, 0);
  if (!total || cols < 1) return [];
  const cells = live.map((s) => Math.max(1, Math.round((s.value / total) * cols)));
  let over = cells.reduce((a, b) => a + b, 0) - cols;
  while (over > 0) {
    const i = cells.indexOf(Math.max(...cells));
    cells[i] = (cells[i] ?? 1) - 1;
    over -= 1;
  }
  return live.map((s, i) => ({ text: '█'.repeat(cells[i] ?? 0), color: s.color })).filter((r) => r.text);
}

const SPARK = '▁▂▃▄▅▆▇█';

/**
 * The terminal's columns: one character per value, ▁ to █ by height; a gap (null) is a space.
 * @param {readonly (number | null)[]} values
 */
export function spark(values) {
  const max = Math.max(0, ...values.map((v) => v ?? 0));
  return values.map((v) => (v === null ? ' ' : SPARK[max ? Math.min(7, Math.round((v / max) * 7)) : 0])).join('');
}

/**
 * The progress as one bar cut into a segment per item (E9, calibration 2026-10-09, "Pola
 * i segmenty"), each in its own color, in order; as wide as its slot (the viewBox stretches,
 * the markup carries a width: P-020). Null for no items: the caller says so in words.
 * @param {readonly string[]} colors  one per item
 * @param {number} height  in CSS pixels
 * @returns {string | null}
 */
export function segments(colors, height) {
  if (colors.length === 0) return null;
  const W = 1000;
  const gap = Math.min(8, (W * 0.4) / Math.max(1, colors.length - 1));
  const w = (W - gap * (colors.length - 1)) / colors.length;
  const rects = colors.map((color, i) => `<rect x="${(i * (w + gap)).toFixed(2)}" y="0" width="${w.toFixed(2)}" height="${height}" rx="2" ry="2" fill="${color}"/>`);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${height}" preserveAspectRatio="none" width="${W}" height="${height}">${rects.join('')}</svg>`;
}
