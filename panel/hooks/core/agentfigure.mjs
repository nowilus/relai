// RelAI core / panel: agentfigure — an agent of the session as a living figure (USPRAWNIENIA_PANELU E8, Aneks C):
// the animal of its role (agentart.mjs) on a disc of the agent's own colour, so two agents of one role tell apart.
//
// At work it breathes, tilts its head, blinks and its vial glows with bubbles; finished it stands still with a mark of
// the outcome, and stopped or failed it stands grey with its eyes shut. All motion is CSS inside the drawing: no clock
// in the plugin, no redraw of the bar, nothing under reduced motion. The drawing is an image, not a sandboxed frame, so
// it may stand inside a Button card. Pure functions; same ESM rule and same copy as plan-state.mjs.

import { AGENT_ART } from './agentart.mjs';
import { drawnCount } from './drawnbutton.mjs';
import { fit, letters } from './drawntext.mjs';
import { AGENT_HUES, ROLES } from './mascots.mjs';

/** Units of the drawing: the figure is 480 tall; the frame leaves room for the disc, a hop and the mark. */
export const FIGURE = Object.freeze({ size: 560, floor: 516 });

/**
 * Where a figure's living parts are, in its own units: the eyes [x, y, rx, ry], the colour round them (the lids), the
 * vial [x, y], and the head [left, right, neck] when it can tilt apart from the body (no arm or prop over the neck).
 * @type {Readonly<Record<string, { eyes: number[][], lid: string, vial: number[], head?: number[] }>>}
 */
const PARTS = Object.freeze({
  reviewer: { eyes: [[198, 158, 36, 42], [320, 156, 36, 42]], lid: '#f6dcab', vial: [258, 366] },
  auditor: { eyes: [[192, 149, 30, 36], [303, 149, 30, 36]], lid: '#eab877', vial: [230, 365], head: [60, 400, 262] },
  developer: { eyes: [[190, 149, 34, 38], [309, 149, 34, 38]], lid: '#9a5526', vial: [264, 369], head: [90, 400, 256] },
  manager: { eyes: [[151, 134, 34, 40], [258, 128, 34, 40]], lid: '#fdf0da', vial: [215, 358], head: [30, 340, 228] },
  architect: { eyes: [[217, 151, 32, 38], [309, 151, 32, 38]], lid: '#6d9bd6', vial: [256, 348] },
  analyst: { eyes: [[245, 139, 32, 38], [360, 134, 32, 38]], lid: '#fb8a26', vial: [286, 348], head: [70, 460, 252] },
  tester: { eyes: [[181, 151, 30, 36], [279, 145, 30, 36]], lid: '#3b3c45', vial: [256, 337], head: [50, 420, 250] },
  writer: { eyes: [[190, 145, 32, 38], [286, 139, 32, 38]], lid: '#fdebd0', vial: [249, 369], head: [30, 365, 262] },
  worker: { eyes: [[136, 126, 34, 40], [256, 126, 34, 40]], lid: '#fbb63c', vial: [207, 358], head: [20, 340, 250] },
});

const INK = '#0c0e18';
const n = (/** @type {number} */ v) => Number(v.toFixed(2));

/** The mark of the outcome, bottom right: a tick, a pause, a cross. */
const MARKS = Object.freeze({
  done: { fill: '#3fae5a', sign: 'M-20 1L-6 16 21 -15' },
  stopped: { fill: '#8b8f99', sign: 'M-10 -14V14M10 -14V14' },
  failed: { fill: '#e2483d', sign: 'M-14 -14L14 14M14 -14L-14 14' },
});

function motion(/** @type {number} */ shift) {
  const at = (/** @type {number} */ s) => `${n(-(shift * 7.3) % s)}s`;
  return '@media (prefers-reduced-motion:no-preference){'
    + '@keyframes af-breathe{0%,100%{transform:scale(1,1)}50%{transform:scale(1.022,.962)}}'
    + '@keyframes af-head{0%,100%{transform:rotate(0)}18%{transform:rotate(-5deg)}36%{transform:rotate(-4deg)}58%{transform:rotate(5deg)}78%{transform:rotate(3deg)}}'
    + '@keyframes af-sway{0%,100%{transform:rotate(-2.2deg)}50%{transform:rotate(2.2deg)}}'
    + '@keyframes af-blink{0%,91%,100%{transform:scaleY(0)}94%,97%{transform:scaleY(1)}}'
    + '@keyframes af-glow{0%,100%{opacity:.12}50%{opacity:.75}}'
    + '@keyframes af-rise{0%{transform:translateY(0) scale(.4);opacity:0}25%{opacity:1}100%{transform:translateY(-120px) scale(1.15);opacity:0}}'
    + '@keyframes af-ring{0%{transform:scale(.82);opacity:.75}100%{transform:scale(1.16);opacity:0}}'
    + `.af-breathe{animation:af-breathe 1.9s ease-in-out ${at(1.9)} infinite}.af-head{animation:af-head 5.2s ease-in-out ${at(5.2)} infinite}`
    + `.af-sway{animation:af-sway 3.8s ease-in-out ${at(3.8)} infinite}.af-lid{animation:af-blink 4.1s linear ${at(4.1)} infinite}`
    + `.af-glow{animation:af-glow 1.9s ease-in-out ${at(1.9)} infinite}.af-rise{animation:af-rise 2.4s ease-out infinite}.af-ring{animation:af-ring 2.2s ease-out ${at(2.2)} infinite}}`
    + '.af-lid{transform:scaleY(0)}.af-rise,.af-ring{opacity:0}.af-glow{opacity:.12}';
}

/**
 * The figure as an SVG `px` CSS pixels a side.
 * @param {string} role @param {number} hue index of AGENT_HUES
 * @param {{ status: 'running' | 'done' | 'stopped' | 'failed', phase?: number, px: number }} o phase 0–1: two agents never move in step
 * @returns {string}
 */
export function agentFigureSvg(role, hue, o) {
  const key = role in ROLES && role in AGENT_ART ? role : 'worker';
  const art = AGENT_ART[key];
  const part = PARTS[key];
  const color = AGENT_HUES[((Math.trunc(hue) % AGENT_HUES.length) + AGENT_HUES.length) % AGENT_HUES.length].color;
  const isRunning = o.status === 'running';
  const isShut = o.status === 'stopped' || o.status === 'failed';
  const dx = n((FIGURE.size - art.width) / 2);
  const dy = FIGURE.floor - 480;
  const mid = art.width / 2;
  const paint = `<g id="af-art" stroke-width="1.7" stroke-linejoin="round" fill-rule="evenodd">${art.paths.map(([c, d]) => `<path fill="${c}" stroke="${c}" d="${d}"/>`).join('')}</g>`;
  const lids = isRunning || isShut
    ? part.eyes.map(([x, y, rx, ry]) => `<g${isShut ? '' : ` class="af-lid" style="transform-origin:${x}px ${y - ry}px"`}><ellipse cx="${x}" cy="${y}" rx="${rx + 3}" ry="${ry + 3}" fill="${part.lid}"/><path d="M${x - rx} ${y + ry * 0.35}Q${x} ${y + ry * 1.05} ${x + rx} ${y + ry * 0.35}" fill="none" stroke="${INK}" stroke-width="13" stroke-linecap="round"/></g>`).join('')
    : '';
  const [vx, vy] = part.vial;
  const glow = isRunning ? `<circle class="af-glow" cx="${vx}" cy="${vy}" r="74" fill="url(#af-light)"/>` : '';
  // The head is a second copy of the figure cut at the neck; the body keeps a strip above the cut, so a tilt opens no gap
  const head = isRunning ? part.head : undefined;
  const figure = head
    ? `<g clip-path="url(#af-body)"><use href="#af-art"/></g>${glow}<g class="af-head" style="transform-origin:${n((head[0] + head[1]) / 2)}px ${head[2]}px"><g clip-path="url(#af-top)"><use href="#af-art"/></g>${lids}</g>`
    : `<g${isRunning ? ` class="af-sway" style="transform-origin:${mid}px 480px"` : ''}><use href="#af-art"/>${lids}${glow}</g>`;
  const clips = head
    ? `<clipPath id="af-top"><rect x="${head[0]}" y="-20" width="${head[1] - head[0]}" height="${head[2] + 20}"/></clipPath><clipPath id="af-body"><path d="M-40 -20H${head[0] + 4}V${head[2] - 26}H${head[1] - 4}V-20H${art.width + 40}V500H-40Z"/></clipPath>`
    : '';
  const bubbles = isRunning
    ? [[-20, 11, 0], [14, 8, -0.8], [30, 6, -1.6]].map(([bx, br, delay]) => `<circle class="af-rise" cx="${vx + bx}" cy="${vy - 50}" r="${br}" fill="#7dfbe0" stroke="${INK}" stroke-width="3" style="transform-origin:${vx + bx}px ${vy - 50}px;animation-delay:${n(delay - (o.phase ?? 0))}s"/>`).join('')
    : '';
  const disc = (/** @type {string} */ attrs) => `<ellipse cx="${FIGURE.size / 2}" cy="${FIGURE.floor - 6}" rx="${n(Math.min(230, art.width * 0.52))}" ry="38" ${attrs}/>`;
  const mark = o.status === 'running' ? '' : MARKS[o.status];
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${o.px}" height="${o.px}" viewBox="0 0 ${FIGURE.size} ${FIGURE.size}"><style>${motion(o.phase ?? 0)}</style>`
    + `<defs>${paint}${clips}<radialGradient id="af-light"><stop offset="0" stop-color="#b8ffe9"/><stop offset=".45" stop-color="#2fe6c0" stop-opacity=".55"/><stop offset="1" stop-color="#2fe6c0" stop-opacity="0"/></radialGradient><filter id="af-grey"><feColorMatrix type="saturate" values=".12"/></filter></defs>`
    + (isRunning ? disc(`class="af-ring" fill="none" stroke="${color}" stroke-width="12" style="transform-origin:${FIGURE.size / 2}px ${FIGURE.floor - 6}px"`) : '')
    + disc(`fill="${color}" stroke="${INK}" stroke-width="9"`)
    + `<g transform="translate(${dx} ${dy})"${isShut ? ' filter="url(#af-grey)" opacity=".8"' : ''}><g${isRunning ? ` class="af-breathe" style="transform-origin:${mid}px 480px"` : ''}>${figure}</g>${bubbles}</g>`
    + (mark ? `<g transform="translate(474 452) scale(1.55)"><circle r="40" fill="${mark.fill}" stroke="${INK}" stroke-width="8"/><path d="${mark.sign}" fill="none" stroke="#fff" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/></g>` : '')
    + '</svg>';
}

/** A tile of the open agents' bar: the figure with its short name under it, in CSS px. */
export const TILE = Object.freeze({ width: 54, height: 56, figure: 40, font: 10.5 });
const TILE_CSS = `:root{--t:#f3f1ea;--m:#b9b5a9;--on:rgba(255,255,255,.17)}@media (prefers-color-scheme:light){:root{--t:#1b1a17;--m:#5d5a51;--on:rgba(0,0,0,.13)}}`;
const captionOf = (/** @type {string} */ words, /** @type {boolean} */ isOn) => letters(fit(words, TILE.font, TILE.width - 2), TILE.font, { x: TILE.width / 2, y: TILE.height - 4, isCentred: true, attrs: `fill="var(--${isOn ? 't' : 'm'})"` });
const tileSvg = (/** @type {string} */ body) => `<svg xmlns="http://www.w3.org/2000/svg" width="${TILE.width}" height="${TILE.height}"><style>${TILE_CSS}</style>${body}</svg>`;
const plate = (/** @type {string} */ fill) => `<rect x=".5" y=".5" width="${TILE.width - 1}" height="${TILE.height - 1}" rx="9" fill="var(${fill})"/>`;

/**
 * The figure with a caption; the chosen one stands on a rounded plate drawn inside, so choosing moves nothing around it.
 * @param {string} role @param {number} hue
 * @param {{ status: 'running' | 'done' | 'stopped' | 'failed', phase?: number, caption: string, isChosen: boolean }} o @returns {string}
 */
export function agentTileSvg(role, hue, o) {
  const figure = agentFigureSvg(role, hue, { status: o.status, phase: o.phase, px: TILE.figure }).replace('<svg ', `<svg x="${(TILE.width - TILE.figure) / 2}" y="1" `);
  return tileSvg(`${o.isChosen ? plate('--on') : ''}${figure}${captionOf(o.caption, o.isChosen)}`);
}

/** The head of a crowd: a round face with two ears and two eyes, 22 px wide. */
const HEAD = '<circle cx="-7" cy="-7.5" r="4.2"/><circle cx="7" cy="-7.5" r="4.2"/><ellipse rx="10.5" ry="9.5"/>';
const EYES = `<g fill="${INK}"><ellipse cx="-3.9" cy="-1" rx="1.5" ry="2"/><ellipse cx="3.9" cy="-1" rx="1.5" ry="2"/></g>`;
/** The tile of those that do not fit: a crowd with "+94" on it. @param {number} count @param {string} [caption] @returns {string} */
export function moreTileSvg(count, caption = 'w panelu') {
  const mid = TILE.width / 2;
  const badge = drawnCount(`+${count}`);
  const head = (/** @type {number} */ x, /** @type {number} */ y, /** @type {string} */ color) => `<g transform="translate(${x} ${y})" fill="${color}" stroke="${INK}" stroke-width="2">${HEAD}<g stroke="none">${EYES}</g></g>`;
  return tileSvg(`${head(mid - 13, 16, '#7f9fd6')}${head(mid + 13, 16, '#e39a55')}${head(mid, 18, '#f0d9b0')}`
    + badge.svg.replace('<svg ', `<svg x="${(TILE.width - badge.width) / 2}" y="22" `) + captionOf(caption, true));
}
