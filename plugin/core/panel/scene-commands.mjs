// RelAI core / panel: scene-commands — the scene of "Komendy": a workshop, the tools of each group on the wall and on the
// bench, the recommended command in front (NOWY_WYGLAD E2). A command this session cannot run stands dimmed. Nothing moves
// here. Pure functions; same ESM rule and same copy as plan-state.mjs.

import { isDrawable, measure } from './drawntext.mjs';
import { HUES, INK, n, pen, plain } from './trailkit.mjs';
import { WORDS_FROM, plank, sceneIn } from './scene.mjs';

/** @typedef {import('./trailkit.mjs').PanelIcon} PanelIcon */
/** @typedef {import('./trailkit.mjs').Hue} Hue */
/** @typedef {{ icon: PanelIcon, isOff: boolean }} Tool */
/** @typedef {{ label: string, tools: readonly Tool[] }} ToolGroup */

const GAP = 12; // px between groups
const REST = 34; // px for the count of the tools out of sight
const LEAST = 16.4; // px: how small the tools get before a group leaves, the same in every height of the scene
const LABEL = 10;

const columnsOf = (/** @type {ToolGroup} */ g) => Math.ceil(g.tools.length / 2);

/** How large the tools stand and which groups; the last ones leave first. @param {readonly ToolGroup[]} groups @param {number} room @param {number} icon @param {boolean} hasWords */
export function hang(groups, room, icon, hasWords) {
  const widthOf = (/** @type {ToolGroup} */ g, /** @type {number} */ step) => Math.max(columnsOf(g) * step, hasWords ? measure(g.label, LABEL) : 0) + GAP;
  const wide = (/** @type {readonly ToolGroup[]} */ all, /** @type {number} */ step) => all.reduce((s, g) => s + widthOf(g, step), 0) - GAP;
  for (let count = groups.length; count > 0; count -= 1) {
    const shown = groups.slice(0, count);
    const free = room - (count < groups.length ? REST : 0);
    for (let k = 1; icon * k >= Math.min(icon, LEAST) - 0.001; k -= 0.05) {
      const step = icon * k * 1.12;
      if (wide(shown, step) <= free) return { shown, size: icon * k, step, widthOf };
    }
  }
  return { shown: [], size: icon, step: icon, widthOf };
}

/** @param {{ px: number, featured: { icon: PanelIcon, name: string, hue: Hue } | null, groups: readonly ToolGroup[], most?: number }} o */
export function sceneCommands(o) {
  const groups = o.groups.filter((g) => g.tools.length).map((g) => ({ ...g, label: plain(g.label) }));
  const featured = o.featured && { ...o.featured, name: plain(o.featured.name) };
  const isSayable = isDrawable(featured?.name ?? '') && groups.every((g) => isDrawable(g.label));
  if ((!groups.length && !featured) || !isSayable) return null;
  return sceneIn(o.px, (height) => {
    const p = pen();
    const hasWords = height >= WORDS_FROM;
    const base = height - (hasWords ? 22 : 9);
    const big = base * 0.76;
    const front = featured ? Math.max(big * 1.2, hasWords ? Math.min(measure(featured.name, LABEL), big * 2) : 0) + 16 : 0;
    // The names of groups go first: a wider pane never shows fewer tools than a narrow one
    const named = hang(groups, o.px - front - 8, base * 0.36, hasWords);
    const bare = hasWords && named.shown.length < groups.length ? hang(groups, o.px - front - 8, base * 0.36, false) : named;
    const isNamed = hasWords && bare.shown.length <= named.shown.length;
    const { shown, size, step, widthOf } = isNamed ? named : bare;
    // The upper row hangs from the rail, the lower one stands on the bench
    const [high, low] = [size / 2 + 8, base - size / 2 + 3];
    const spare = Math.max(0, o.px - front - 8 - (shown.length < groups.length ? REST : 0) - shown.reduce((s, g) => s + widthOf(g, step), 0) + GAP);
    const extra = Math.min(18, spare / Math.max(1, shown.length));
    let x = front + 4;
    const tools = shown.map((g) => {
      const from = x;
      x += widthOf(g, step) + extra;
      const cols = columnsOf(g);
      return g.tools.map((t, i) => {
        const [cx, cy] = [from + (i % cols) * step + step / 2, i < cols ? high : low];
        const hook = i < cols ? `<path d="M${n(cx)} 3.4v5" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>` : '';
        return `<g${t.isOff ? ' opacity=".34"' : ''}>${hook}${p.put(t.icon, cx, cy, size, true)}</g>`;
      }).join('') + (isNamed ? p.say(g.label, LABEL, from + 1, height - 2, 'var(--m)') : '');
    }).join('');
    const hidden = groups.slice(shown.length).reduce((s, g) => s + g.tools.length, 0);
    const more = hidden ? p.say(`+${hidden}`, 12, o.px - 4, base - 8, 'var(--m)', { at: 'end' }) : '';
    const rail = shown.length ? `<path d="M${n(front + 2)} 3H${n(o.px - 2)}" stroke="var(--wood1)" stroke-width="4" stroke-linecap="round"/>` : '';
    return { body: plank(o.px, base) + rail + tools + more + (featured ? inFront(p, featured, { front, big, base, height, hasWords }) : ''), defs: p.defs() };
  }, o.most);
}

/** The recommended command: large, on the bench, in its own light. @param {ReturnType<typeof pen>} p @param {{ icon: PanelIcon, name: string, hue: Hue }} f @param {{ front: number, big: number, base: number, height: number, hasWords: boolean }} at */
function inFront(p, f, { front, big, base, height, hasWords }) {
  const cx = front / 2 - 2;
  const cy = base - big / 2 + 5;
  const [bright, mid] = HUES[f.hue];
  return `<circle cx="${n(cx)}" cy="${n(cy)}" r="${n(big * 0.6)}" fill="${mid}" opacity=".2"/><circle cx="${n(cx)}" cy="${n(cy)}" r="${n(big * 0.6)}" fill="none" stroke="${bright}" stroke-opacity=".7" stroke-width="1.6" stroke-dasharray="3 5" stroke-linecap="round"/>`
    + p.put(f.icon, cx, cy, big) + (hasWords ? p.say(f.name, LABEL, cx, height - 2, 'var(--t)', { at: 'mid', max: front - 6 }) : '');
}
