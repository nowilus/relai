// relai-wzor-sceny: three low scenes for the top of a pane's tab (NOWY_WYGLAD E1, a trial, not production code). A scene
// draws the tab's data and nothing else; it gives way first: smaller, then fewer things, then none (null). Pure functions.

import { fit, isDrawable, letters, measure, WORD_CSS } from './core/drawntext.mjs';
import { STAGE_TILE, stageTileSvg } from './core/stageart.mjs';
import { signpost } from './core/signpost.mjs';
import { agentFigureSvg } from './core/agentfigure.mjs';
import { SLURP_CSS, SLURP_DEFS, TALL, coin, objectWidth, slurp, stopwatch } from './core/slurps.mjs';

const INK = '#0c0e18';
const n = (v) => Number(v.toFixed(1));
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** CSS px: how tall a scene is in a place of a width, and the least place that gets one. */
export const HEIGHTS = Object.freeze([[420, 100], [300, 84], [200, 66]]);
export const heightFor = (px) => HEIGHTS.find(([from]) => px >= from)?.[1] ?? 0;

// Quiet things behind the data, in both looks
const CSS = `${WORD_CSS}:root{--ground:#2b3a33;--turf:#3f5c49;--wood1:#6b4d31;--wood2:#8a6641;--dim:.5}@media (prefers-color-scheme:light){:root{--ground:#dfe6d6;--turf:#a9bf9c;--wood1:#b98d5c;--wood2:#d9b585;--dim:.62}}`;
const open = (w, h, css = '') => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><style>${CSS}${css}</style>`;

/** A finished drawing set into a scene at a place and a size. */
function nest(svg, x, y, w, h) {
  return svg.replace(/^<svg [^>]*?width="([\d.]+)" height="([\d.]+)"(?: viewBox="([^"]+)")?>/, (_, ow, oh, box) => `<svg x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" viewBox="${box ?? `0 0 ${ow} ${oh}`}" overflow="visible">`);
}

const ground = (w, h) => `<path d="M0 ${h - 9}Q${n(w * 0.16)} ${h - 15} ${n(w * 0.34)} ${h - 9}T${n(w * 0.68)} ${h - 10}T${w} ${h - 11}V${h - 2}Q${n(w / 2)} ${h + 1} 0 ${h - 2}Z" fill="var(--ground)"/><path d="M0 ${h - 9}Q${n(w * 0.16)} ${h - 15} ${n(w * 0.34)} ${h - 9}T${n(w * 0.68)} ${h - 10}T${w} ${h - 11}" fill="none" stroke="var(--turf)" stroke-width="1.6" stroke-linecap="round"/>`;

// ---------- Teraz ----------
const LEAST_TILES = 4;

/** What stands in the scene: the signpost, how many stages, how many figures. */
export function nowLayout(px, stages, agents, postWidth = () => 0) {
  const height = heightFor(px);
  if (!height) return null;
  const usual = height / 78;
  const figure = Math.round(height * 0.62);
  // What the signpost really takes, so a short name leaves its room to the road
  const most = px >= 300 ? Math.min(150, Math.round(px * 0.27)) : 0;
  const post = most ? Math.ceil(postWidth(Math.round(most / usual)) * usual) : 0;
  for (const figures of [Math.min(3, agents + 1), 1, 0]) {
    const room = px - post - (post ? 6 : 0) - (figures ? figure + (figures - 1) * figure * 0.72 + 8 : 0);
    // A road a little smaller that shows the whole plan says more than a bigger one with an end counted
    const k = Math.max(usual * 0.8, Math.min(usual, room / (Math.max(1, stages) * STAGE_TILE.width)));
    const tile = STAGE_TILE.width * k;
    const tiles = Math.min(Math.max(1, stages), Math.floor(room / tile + 0.001));
    // Beside the first one, figures stand only where the road still shows most of itself
    if (tiles >= Math.min(stages, figures > 1 ? 7 : LEAST_TILES)) return { height, k, usual, tile, figure, figures, most, post, tiles };
  }
  return null;
}

/**
 * @param {{ px: number, project: { name: string, branch: string | null }, tiles: (count: number) => object[], stages: number,
 *   isWorking: boolean, agents: { role: string, hue: number }[] }} o
 */
export function sceneNow(o) {
  const at = nowLayout(o.px, o.stages, o.agents.length, (most) => signpost(o.project.name, o.project.branch, most)?.width ?? 0);
  if (!at) return null;
  const { height, k, usual, tile, figure, figures, tiles } = at;
  const post = at.most ? signpost(o.project.name, o.project.branch, Math.round(at.most / usual)) : null;
  const postWidth = at.post;
  const top = height - STAGE_TILE.height * k - 5;
  const road = o.stages ? o.tiles(tiles).map((t, i) => nest(stageTileSvg(t), postWidth + (post ? 6 : 0) + i * tile, top, tile, STAGE_TILE.height * k)).join('')
    // No plan yet: the way begins and fades out, nothing stands on it
    : `<defs><linearGradient id="fade"><stop offset="0" stop-color="#59647c"/><stop offset="1" stop-color="#59647c" stop-opacity="0"/></linearGradient></defs><path d="M${n(postWidth + 8)} ${n(height * 0.62)}q${n(tile)} ${n(-height * 0.3)} ${n(tile * 2)} 0t${n(tile * 2)} 0" fill="none" stroke="url(#fade)" stroke-width="7" stroke-linecap="round"/>`;
  const shown = figures ? [{ role: 'manager', hue: 0, isRunning: o.isWorking }, ...o.agents.slice(0, figures - 1).map((a) => ({ ...a, isRunning: true }))] : [];
  const people = shown.map((a, i) => {
    const still = agentFigureSvg(a.role, a.hue, { status: a.isRunning ? 'running' : 'done', phase: i * 0.37, px: figure });
    // At rest it stands without the mark of an outcome: nothing ended, nobody asked
    const svg = (a.isRunning ? still : still.replace(/<g transform="translate\(474 452\)[\s\S]*<\/svg>$/, '</svg>')).replaceAll('af-', `f${i}-`);
    const size = i ? figure * 0.82 : figure;
    return nest(svg, o.px - figure - i * figure * 0.72 + (figure - size) / 2, height - size - 3, size, size);
  }).reverse().join('');
  // Agents at work the place cannot show: counted at the first figure's shoulder
  const unseen = o.agents.length - Math.max(0, figures - 1);
  const badge = figures && unseen > 0 ? `<g transform="translate(${n(o.px - figure * 0.12 - 4)} ${n(height - figure + 4)})"><rect x="-13" y="-9" width="26" height="18" rx="9" fill="#0f84b8" stroke="${INK}" stroke-width="2"/>${letters(`+${unseen}`, 10.5, { x: 0, y: 3.8, isCentred: true, attrs: 'fill="#fff"' })}</g>` : '';
  return { svg: `${open(o.px, height)}${ground(o.px, height)}${post ? nest(post.svg, 0, height - STAGE_TILE.height * usual - 5, postWidth, STAGE_TILE.height * usual) : ''}${road}${people}${badge}</svg>`, width: o.px, height };
}

// ---------- Koszty ----------
const plank = (w, y) => `<path d="M2 ${y}H${w - 2}L${w} ${y + 7}H0Z" fill="var(--wood2)"/><path d="M0 ${y + 7}H${w}V${y + 11}Q${w} ${y + 12.5} ${w - 2} ${y + 12.5}H2Q0 ${y + 12.5} 0 ${y + 11}Z" fill="var(--wood1)"/>`;

/**
 * @param {{ px: number, objects: { key: 'cost' | 'five' | 'week' | 'cache', left: number | null, tone: string, value: string, label: string, title: string }[] }} o
 *   in the order of importance: the last ones leave first
 */
export function sceneCosts(o) {
  const height = heightFor(o.px);
  if (!height || !o.objects.length) return null;
  const words = height >= 84;
  const tall = height - (words ? 38 : 24);
  const k = tall / (TALL + 26);
  const widthOf = (x) => Math.max(objectWidth(x.key) * k, measure(x.value, 13), words ? measure(x.label, 10) : 0) + 14;
  let list = o.objects;
  while (list.length > 1 && list.reduce((s, x) => s + widthOf(x), 0) > o.px) list = list.slice(0, -1);
  const air = (o.px - list.reduce((s, x) => s + widthOf(x), 0)) / list.length;
  const y = height - (words ? 35 : 21);
  let x0 = 0;
  const body = list.map((x) => {
    const w = widthOf(x) + air;
    const mid = x0 + w / 2;
    x0 += w;
    const drawing = x.key === 'cost' ? coin() : x.key === 'cache' ? stopwatch(x.left, x.tone) : slurp(x.key, x.left, x.tone);
    const said = (t, px, line, tone) => letters(t, px, { x: mid, y: line, isCentred: true, attrs: `fill="var(--${tone})"` });
    return `<g class="c"><title>${esc(x.title)}</title><rect x="${n(mid - w / 2)}" y="0" width="${n(w)}" height="${height}" fill="transparent"/>`
      + `<g transform="translate(${n(mid - (objectWidth(x.key) * k) / 2)} ${n(y - tall + 26 * k + 2)}) scale(${k.toFixed(4)})">${drawing}</g>`
      + said(x.value, 13, words ? height - 12 : height - 1, x.tone === 'bad' ? 'bad' : x.tone === 'mid' ? 'run' : 't') + (words ? said(x.label, 10, height - 1, 'm') : '') + '</g>';
  }).join('');
  return { svg: `${open(o.px, height, SLURP_CSS)}<defs>${SLURP_DEFS}</defs>${plank(o.px, y - 5)}${body}</svg>`, width: o.px, height, count: list.length };
}

// ---------- Dokumenty ----------
/** The spine of a group: its light and its deep. */
const SPINE = Object.freeze({
  core: ['#f2ae45', '#b9761c'], knowledge: ['#4fc3d9', '#1c7f98'], plan: ['#f08a68', '#b34f30'], plans: ['#b7a6ee', '#6f5db5'],
  other: ['#8fc98a', '#4a8a4c'], resources: ['#9fb0c8', '#5d6f8c'], archive: ['#c4a98a', '#83684a'],
});
const SHORT = Object.freeze({ core: 'Rdzeń', knowledge: 'Wiedza', plan: 'Plan', plans: 'Plany', other: 'Inne', resources: 'Zasoby', archive: 'Archiwum' });
const NAMED = 18; // past that many the names would only be noise
const EDITED = 17;
const hash = (s) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);

/**
 * @param {{ px: number, isMoving: boolean, groups: { key: string, docs: { path: string, name: string, isEdited: boolean, isHot: boolean, isNew: boolean }[] }[] }} o
 */
export function sceneDocs(o) {
  const height = heightFor(o.px);
  const all = o.groups.filter((g) => g.docs.length);
  if (!height || !all.length) return null;
  const words = height >= 84;
  const base = height - (words ? 22 : 9);
  const tall = base - 14;
  const thin = (d) => 6 + (hash(d.path) % 4);
  // Which documents stand: every edited one the place holds, then the rest, a fair share a group
  const labelOf = (g) => (words ? measure(SHORT[g.key] ?? g.key, 10) + 8 : 0);
  const groups = [];
  let room = o.px - 40; // the count of those out of sight
  for (const g of [...all].sort((a, b) => Number(b.docs.some((d) => d.isEdited)) - Number(a.docs.some((d) => d.isEdited)))) {
    const need = Math.max(labelOf(g), 30) + 8;
    if (need > room) break;
    room -= need;
    groups.push({ key: g.key, all: g.docs, least: need - 8, docs: [], used: 0 });
  }
  const give = (pick, w) => {
    let isMore = true;
    while (isMore) {
      isMore = false;
      for (const g of groups) {
        const d = g.all.find((x) => !g.docs.includes(x) && pick(x));
        if (!d) continue;
        const cost = Math.max(0, g.used + w(d) - g.least);
        if (cost > room) continue;
        room -= cost;
        g.least += cost;
        g.used += w(d);
        g.docs.push(d);
        isMore = true;
      }
    }
  };
  give((d) => d.isEdited, () => EDITED);
  give((d) => !d.isEdited, thin);
  const order = all.map((g) => g.key);
  groups.sort((a, b) => order.indexOf(a.key) - order.indexOf(b.key));
  const edited = groups.reduce((s, g) => s + g.docs.filter((d) => d.isEdited).length, 0);
  const isNamed = edited <= NAMED && words;
  let x = 4;
  const body = groups.map((g) => {
    const from = x;
    const [light, deep] = SPINE[g.key] ?? SPINE.other;
    const books = g.docs.map((d) => {
      const w = d.isEdited ? EDITED : thin(d);
      const h = d.isEdited ? tall : tall * (0.62 + (hash(d.path) % 7) * 0.035);
      const y = base - h - (d.isEdited ? 7 : 0);
      const here = x;
      x += w;
      if (!d.isEdited) return `<rect x="${n(here + 0.6)}" y="${n(y)}" width="${n(w - 1.2)}" height="${n(h)}" rx="1.6" fill="${deep}" opacity="var(--dim)"/><path d="M${n(here + 1.8)} ${n(y + 6)}h${n(w - 3.6)}" stroke="${light}" stroke-opacity=".7" stroke-width="1.4"/>`;
      const title = d.name.replace(/\.[a-z]+$/i, '');
      const named = isNamed && isDrawable(title) ? `<g transform="translate(${n(here + w / 2 + 3.2)} ${n(y + h - 6)}) rotate(-90)">${letters(fit(title, 9.5, h - 16), 9.5, { x: 0, y: 0, attrs: `fill="${INK}"` })}</g>` : '';
      const ribbon = d.isNew ? '#4fae5f' : d.isHot ? '#ff6a4d' : '#fff3c0';
      return `<g${d.isHot && o.isMoving ? ' class="hot"' : ''} style="transform-origin:${n(here + w / 2)}px ${base}px"><rect x="${n(here + 1)}" y="${n(y)}" width="${n(w - 2)}" height="${n(h)}" rx="2.4" fill="${light}" stroke="${INK}" stroke-width="1.8"/>`
        + `<path d="M${n(here + 5.4)} ${n(y - 5)}h6.2v${words ? 12 : 9}l-3.1 -2.8 -3.1 2.8Z" fill="${ribbon}" stroke="${INK}" stroke-width="1.4" stroke-linejoin="round"/>${named}</g>`;
    }).join('');
    const said = words ? letters(SHORT[g.key] ?? g.key, 10, { x: from + 1, y: height - 2, attrs: `fill="var(--${g.docs.some((d) => d.isEdited) ? 't' : 'm'})"` }) : '';
    x = Math.max(x, from + labelOf(g)) + 8;
    return books + said;
  }).join('');
  const total = all.reduce((s, g) => s + g.docs.length, 0);
  const shown = groups.reduce((s, g) => s + g.docs.length, 0);
  const rest = total - shown;
  const more = rest > 0 ? letters(`+${rest}`, 12, { x: o.px - 20, y: base - 8, isCentred: true, attrs: 'fill="var(--m)"' }) : '';
  const css = '@media (prefers-reduced-motion:no-preference){@keyframes hot{0%,100%{transform:none}25%{transform:rotate(-7deg) translateY(-3px)}60%{transform:rotate(5deg)}}.hot{animation:hot .7s ease-in-out 3}}';
  return { svg: `${open(o.px, height, css)}${plank(o.px, base)}${body}${more}</svg>`, width: o.px, height, shown, edited };
}
