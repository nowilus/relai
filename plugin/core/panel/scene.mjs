// RelAI core / panel: scene — what the six scenes of the pane share (NOWY_WYGLAD E2; DESIGN.md 4.1b). A scene is a low
// drawing at the top of a tab: it shows data the tab already has and nothing else, and it gives way first: smaller, then
// fewer things, then none. Each scene is a file of its own (scene-now … scene-help), so a mod carries only what it draws;
// all of them go through `sceneIn`, the one place with the limits. Pure functions; same ESM rule and same copy as
// plan-state.mjs.

import { MAX_CHARS, light, n, styleOf } from './trailkit.mjs';

/** @typedef {{ svg: string, width: number, height: number }} Scene */

/** CSS px: how tall a scene is from a width on; under the last one there is none. */
export const HEIGHTS = Object.freeze([[420, 100], [300, 84], [200, 66]]);
export const heightFor = (/** @type {number} */ px) => HEIGHTS.find(([from = 0]) => px >= from)?.[1] ?? 0;
/** From this height on a scene has room for words under its things. */
export const WORDS_FROM = 84;
export { MAX_CHARS };
/** How much of its things a scene keeps, try by try, until it fits. */
const KEEP = Object.freeze([1, 0.7, 0.45, 0.25]);

/**
 * A scene within its limits, or null: no room, nothing to show, or too heavy. `most` is what the tab has left of its own
 * budget, so a full tab stands without a scene instead of vanishing with it.
 * @param {number} px the place's width, CSS px
 * @param {(height: number, keep: number) => { body: string, css?: string, defs?: string } | null} draw `keep`: the share of things to show
 * @param {number} [most] characters
 * @returns {Scene | null}
 */
export function sceneIn(px, draw, most = MAX_CHARS) {
  const height = heightFor(px);
  if (!height) return null;
  for (const keep of KEEP) {
    const made = draw(height, keep);
    if (!made) return null;
    const svg = framed(px, height, made);
    if (svg.length < Math.min(most, MAX_CHARS)) return { svg, width: px, height };
  }
  return null;
}

/** @param {number} px @param {number} height @param {{ body: string, css?: string, defs?: string }} made */
const framed = (px, height, { body, css = '', defs = '' }) => // a tile set in brings its own style, under the same class names
  light(`<svg xmlns="http://www.w3.org/2000/svg" width="${px}" height="${height}" viewBox="0 0 ${px} ${height}">${styleOf(body, body.replace(/<svg [\s\S]*?<\/svg>/g, ''))}${css ? `<style>${css}</style>` : ''}${defs ? `<defs>${defs}</defs>` : ''}${body}</svg>`);

export const esc = (/** @type {string} */ s) => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');

const OPENING = /^<svg [^>]*?width="([\d.]+)" height="([\d.]+)"(?: viewBox="([^"]+)")?>/;
/** A finished drawing set into a scene at a place and a size. @param {string} svg @param {number} x @param {number} y @param {number} w @param {number} h */
export const nest = (svg, x, y, w, h) => svg.replace(OPENING, (_, ow, oh, box) => `<svg x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" viewBox="${box ?? `0 0 ${ow} ${oh}`}" overflow="visible">`);

/** Grass along the bottom. @param {number} w @param {number} h */
export function ground(w, h) {
  const top = `M0 ${h - 9}Q${n(w * 0.16)} ${h - 15} ${n(w * 0.34)} ${h - 9}T${n(w * 0.68)} ${h - 10}T${w} ${h - 11}`;
  return `<path d="${top}V${h - 2}Q${n(w / 2)} ${h + 1} 0 ${h - 2}Z" fill="var(--ground)"/><path d="${top}" fill="none" stroke="var(--turf)" stroke-width="1.6" stroke-linecap="round"/>`;
}
/** A board things stand on, its top edge at `y`. @param {number} w @param {number} y @param {number} [x] */
export const plank = (w, y, x = 0) => `<path d="M${n(x + 2)} ${n(y)}H${n(x + w - 2)}L${n(x + w)} ${n(y + 7)}H${n(x)}Z" fill="var(--wood2)"/><path d="M${n(x)} ${n(y + 7)}H${n(x + w)}V${n(y + 11)}Q${n(x + w)} ${n(y + 12.5)} ${n(x + w - 2)} ${n(y + 12.5)}H${n(x + 2)}Q${n(x)} ${n(y + 12.5)} ${n(x)} ${n(y + 11)}Z" fill="var(--wood1)"/>`;
