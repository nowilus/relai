// RelAI core / panel: scene-map — the scene of "Mapa": the whole road of a plan, its branches as side paths, how many
// stages are closed (NOWY_WYGLAD E2). Only the stage in progress moves. Pure functions; same ESM rule and same copy as
// plan-state.mjs.

import { letters, measure } from './drawntext.mjs';
import { translator } from './lang.mjs';
import { EN } from './words-scene-map.mjs';
import { STAGE_TILE, stagePlace, stageTileSvg } from './stageart.mjs';
import { HUES, INK, n } from './trailkit.mjs';
import { WORDS_FROM, ground, heightFor, nest, sceneIn } from './scene.mjs';

/** @typedef {import('./stageart.mjs').StageTile} StageTile */
/** `at` is the number in the plan of the stage a branch came from: a stage out of sight has its branch on the tile that counts it. @typedef {{ stage: string | null, isOpen: boolean, at?: number }} SideWay */

const LEAST = 0.66; // the smallest road: a stage's number still reads
const ABOVE = 27; // px over the road for the side paths
const SUM = 62; // px the count of closed stages takes, with its air
const FLOOR = 5; // px of ground under the road
const tr = translator(EN);

/** The size of the road and how many tiles of it stand. @param {number} px @param {number} stages @param {boolean} hasSides @param {number} [keep] the share of tiles a heavy road keeps */
export function mapLayout(px, stages, hasSides, keep = 1) {
  const height = heightFor(px);
  if (!height || !stages) return null;
  const isRoomy = height >= WORDS_FROM;
  const sides = hasSides && isRoomy;
  const usual = (height - FLOOR - (sides ? ABOVE : 8)) / STAGE_TILE.height;
  const least = Math.min(LEAST, usual);
  const most = Math.max(1, Math.floor(Math.min(stages, px / (STAGE_TILE.width * least)) * keep + 0.001));
  const k = Math.max(least, Math.min(usual, px / (most * STAGE_TILE.width)));
  const tiles = Math.min(most, Math.floor(px / (STAGE_TILE.width * k) + 0.001));
  const road = tiles * STAGE_TILE.width * k;
  return { k, tiles, road, sides, hasSum: isRoomy && px - road >= SUM };
}

/**
 * `tiles` gives the road's tiles for a count: a plan too long is shown round its current stage, its ends counted.
 * @param {{ px: number, stages: number, closed: number, tiles: (count: number) => readonly StageTile[], branches: readonly SideWay[], most?: number }} o
 */
export function sceneMap(o) {
  const isSeen = (/** @type {readonly StageTile[]} */ all) => o.branches.some((b) => all.some((t, i) => isFrom(b, t, i === 0)));
  return sceneIn(o.px, (height, keep) => {
    const plain = mapLayout(o.px, o.stages, false, keep);
    if (!plain) return null;
    const at = (isSeen(o.tiles(plain.tiles)) && mapLayout(o.px, o.stages, true, keep)) || plain;
    const { k, tiles, sides, hasSum } = at;
    const tile = STAGE_TILE.width * k;
    const top = height - STAGE_TILE.height * k - FLOOR;
    const shown = o.tiles(tiles);
    const road = shown.map((t, i) => nest(stageTileSvg(t), i * tile, top, tile, STAGE_TILE.height * k)).join('');
    const paths = !sides ? '' : shown.map((t, i) => {
      const own = o.branches.filter((b) => isFrom(b, t, i === 0));
      if (!own.length) return '';
      const [x, y] = stagePlace(t.at);
      return side(i * tile + x * k, top + y * k, own.length, own.some((b) => b.isOpen), o.px);
    }).join('');
    return { body: ground(o.px, height) + paths + road + (hasSum ? sum(o.px, height, o.closed, o.stages) : '') };
  }, o.most);
}

/** Does a branch leave the road at this tile: at its stage, or at the end that hides it. @param {SideWay} b @param {StageTile} t @param {boolean} isFirst */
const isFrom = (b, t, isFirst) => (!t.count ? t.id === b.stage : b.at !== undefined && (isFirst ? b.at <= t.at : b.at >= t.at));

/** A side path from a stage up to its sign: an open branch ends in an empty ring, a closed one in a full one with a tick. @param {number} x @param {number} y @param {number} count @param {boolean} isOpen @param {number} px */
function side(x, y, count, isOpen, px) {
  const [end, r] = [11, 8.4];
  const d = `M${n(x)} ${n(y)}C${n(x - 9)} ${n(y - (y - end) * 0.45)} ${n(x + 9)} ${n(y - (y - end) * 0.7)} ${n(x)} ${end}`;
  const tone = HUES[isOpen ? 'amber' : 'green'][1];
  const sign = isOpen
    ? `<path d="M-3 4V-.2M-3 1.4Q-3 -.4 .2 -.6 3 -.8 3 -3" fill="none" stroke="var(--t)" stroke-width="1.6" stroke-linecap="round"/><circle cx="-3" cy="-3" r="1.5" fill="var(--t)"/><circle cx="3" cy="-4" r="1.5" fill="var(--t)"/>`
    : `<path d="M-3.4 .2L-.9 2.8 3.6 -2.6" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>`;
  return `<path d="${d}" fill="none" stroke="${INK}" stroke-width="5.4" stroke-linecap="round"/><path d="${d}" fill="none" stroke="var(--road)" stroke-width="3" stroke-linecap="round" stroke-dasharray="${isOpen ? '4 5' : 'none'}"/>`
    + `<g transform="translate(${n(x)} ${end})"><circle r="${r}" fill="${isOpen ? 'var(--card2)' : '#23763a'}" stroke="${INK}" stroke-width="2.2"/><circle r="${r - 1.9}" fill="none" stroke="${tone}" stroke-width="1.6"/>${sign}</g>`
    + (count > 1 ? letters(`×${count}`, 9.5, { x: timesAt(x, r + 3, measure(`×${count}`, 9.5), px), y: end + 3.4, attrs: 'fill="var(--m)"' }) : '');
}

/** Right of the sign, or left of it at the edge. @param {number} x @param {number} air @param {number} width @param {number} px */
const timesAt = (x, air, width, px) => (x + air + width <= px ? x + air : x - air - width);

/** How many stages are closed, where the road leaves room. @param {number} px @param {number} height @param {number} closed @param {number} stages */
function sum(px, height, closed, stages) {
  const words = tr`${closed} z ${stages}`;
  const done = tr`zamkniętych`;
  const mid = px - Math.max(measure(words, 17), measure(done, 9.5)) / 2 - 2;
  return letters(words, 17, { x: mid, y: height * 0.46, isCentred: true, attrs: 'fill="var(--t)"' }) + letters(done, 9.5, { x: mid, y: height * 0.46 + 14, isCentred: true, attrs: 'fill="var(--m)"' });
}
