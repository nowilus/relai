// RelAI core / panel: scene-now — the scene of "Teraz": the project's signpost, the plan's road, who works on it
// (NOWY_WYGLAD E1, accepted by Łukasz 2026-12-23). Pure functions; same ESM rule and same copy as plan-state.mjs.

import { letters } from './drawntext.mjs';
import { STAGE_TILE, stageTileSvg } from './stageart.mjs';
import { signpost } from './signpost.mjs';
import { agentFigureSvg } from './agentfigure.mjs';
import { INK, n } from './trailkit.mjs';
import { ground, heightFor, nest, sceneIn } from './scene.mjs';

/** @typedef {import('./stageart.mjs').StageTile} StageTile */

const LEAST_TILES = 4;
const MOST_FIGURES = 3;
const STEP = 0.72; // of a figure: how far the next one stands
/** The smallest road, one size in every height of the scene: a little smaller to show the whole plan says more than bigger with an end counted. */
const LEAST_ROAD = 0.66;

/**
 * What stands in the scene: the signpost, how many stages, how many figures; null where nothing fits.
 * @param {number} px @param {number} stages @param {number} agents @param {(most: number) => number} [postWidth]
 * @param {number} [keep] the share of stages a heavy road keeps
 */
export function nowLayout(px, stages, agents, postWidth = () => 0, keep = 1) {
  const height = heightFor(px);
  if (!height) return null;
  const usual = height / 78;
  const figure = Math.round(height * 0.62);
  // What the signpost really takes, so a short name leaves its room to the road
  const most = px >= 300 ? Math.min(150, Math.round(px * 0.27)) : 0;
  const post = most ? Math.ceil(postWidth(Math.round(most / usual)) * usual) : 0;
  const gap = post ? 6 : 0;
  for (const figures of [Math.min(MOST_FIGURES, agents + 1), 1, 0]) {
    const room = px - post - gap - (figures ? figure + (figures - 1) * figure * STEP + 8 : 0);
    const k = Math.max(LEAST_ROAD, Math.min(usual, room / (Math.max(1, stages) * STAGE_TILE.width)));
    const tile = STAGE_TILE.width * k;
    const tiles = Math.min(Math.max(1, stages), Math.floor(room / tile + 0.001));
    // Beside the first one, figures stand only where the road still shows most of itself
    if (tiles < Math.min(stages, figures > 1 ? 7 : LEAST_TILES)) continue;
    if (keep === 1) return { height, k, usual, tile, figure, figures, most, post, gap, tiles };
    const left = Math.max(LEAST_TILES, Math.floor(tiles * keep));
    const wider = Math.min(usual, room / (left * STAGE_TILE.width));
    return { height, k: wider, usual, tile: STAGE_TILE.width * wider, figure, figures, most, post, gap, tiles: Math.min(stages, left) };
  }
  return null;
}

// No plan yet: the way begins and fades out, nothing stands on it
const start = (/** @type {number} */ x, /** @type {number} */ height, /** @type {number} */ tile) =>
  `<path d="M${n(x + 2)} ${n(height * 0.62)}q${n(tile)} ${n(-height * 0.3)} ${n(tile * 2)} 0t${n(tile * 2)} 0" fill="none" stroke="url(#fade)" stroke-width="7" stroke-linecap="round"/>`;
const FADE = '<linearGradient id="fade"><stop offset="0" stop-color="#59647c"/><stop offset="1" stop-color="#59647c" stop-opacity="0"/></linearGradient>';

/**
 * @param {{ px: number, project: { name: string, branch: string | null }, tiles: (count: number) => readonly StageTile[], stages: number,
 *   isWorking: boolean, agents: readonly { role: string, hue: number }[], most?: number }} o
 */
export function sceneNow(o) {
  return sceneIn(o.px, (height, keep) => {
    const at = nowLayout(o.px, o.stages, o.agents.length, (most) => signpost(o.project.name, o.project.branch, most)?.width ?? 0, keep);
    if (!at) return null;
    const { k, usual, tile, figure, figures, tiles, post, gap } = at;
    const board = post ? signpost(o.project.name, o.project.branch, Math.round(at.most / usual)) : null;
    const top = height - STAGE_TILE.height * k - 5;
    const road = o.stages
      ? o.tiles(tiles).map((t, i) => nest(stageTileSvg(t), post + gap + i * tile, top, tile, STAGE_TILE.height * k)).join('')
      : start(Math.max(6, post + gap), height, tile);
    const sign = board ? nest(board.svg, 0, height - STAGE_TILE.height * usual - 5, post, STAGE_TILE.height * usual) : '';
    const body = ground(o.px, height) + sign + road + people(o, height, figure, figures) + unseen(o, height, figure, figures);
    return { body, defs: o.stages ? '' : FADE };
  }, o.most);
}

/** Claude first, then the agents at work. @param {Parameters<typeof sceneNow>[0]} o @param {number} height @param {number} figure @param {number} figures */
function people(o, height, figure, figures) {
  if (!figures) return '';
  const shown = [{ role: 'manager', hue: 0, isRunning: o.isWorking }, ...o.agents.slice(0, figures - 1).map((a) => ({ ...a, isRunning: true }))];
  return shown.map((a, i) => {
    const drawn = agentFigureSvg(a.role, a.hue, { status: a.isRunning ? 'running' : 'done', phase: i * 0.37, px: figure });
    // At rest it stands without the mark of an outcome: nothing ended, nobody asked
    const svg = (a.isRunning ? drawn : drawn.replace(/<g transform="translate\(474 452\)[\s\S]*<\/svg>$/, '</svg>')).replaceAll('af-', `f${i}-`);
    const size = i ? figure * 0.82 : figure;
    return nest(svg, o.px - figure - i * figure * STEP + (figure - size) / 2, height - size - 3, size, size);
  }).reverse().join('');
}

/** Agents at work the place cannot show: counted at the first figure's shoulder, white on a blue it reads on (6:1).
 * @param {Parameters<typeof sceneNow>[0]} o @param {number} height @param {number} figure @param {number} figures */
function unseen(o, height, figure, figures) {
  const count = o.agents.length - Math.max(0, figures - 1);
  if (!figures || count <= 0) return '';
  return `<g transform="translate(${n(o.px - figure * 0.12 - 4)} ${n(height - figure + 4)})"><rect x="-13" y="-9" width="26" height="18" rx="9" fill="#0b6a94" stroke="${INK}" stroke-width="2"/>${letters(`+${count}`, 10.5, { x: 0, y: 3.8, isCentred: true, attrs: 'fill="#fff"' })}</g>`;
}
