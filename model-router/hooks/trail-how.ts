// How a pane of a RelAI mod draws the trail look (NOWY_WYGLAD E4; DESIGN.md 4.1b): how wide it is, whether the surface
// shows drawings that press, whether the running Claude Code lights what stands under the pointer. trail-draw.tsx draws.
//
// One file, the same byte for byte in every mod with a trail pane but relai-panel, which has a longer table of its own
// (since.ts); core/panel/tests/mods-parity.test.js keeps the copies equal. No `$` here (P-023 pkt 10).

import type { Elements } from 'claude-code'
import { holdsDrawing } from './bar-draw'
import { PX_PER_COLUMN, type TrailAct, type TrailHow } from './trail-draw'

/** Box: hover with display and left. An older engine refuses the whole tree over it, out of the mod's sight (P-091). */
const HOVER_SINCE = [2, 1, 353] as const
/** Columns of a pane whose width the surface does not say. */
const COLUMNS = 60

/** Whether `version` ("2.1.355", "2.1.355-dev") lights what is under the pointer; one that cannot be read does not. */
export function canReveal(version: string | null): boolean {
  const m = /^(\d+)\.(\d+)\.(\d+)/.exec(version ?? '')
  if (!m) return false
  const own = [Number(m[1]), Number(m[2]), Number(m[3])]
  const at = own.findIndex((n, i) => n !== HOVER_SINCE[i])
  return at < 0 || (own[at] ?? 0) > (HOVER_SINCE[at] ?? 0)
}

type Table = Elements[keyof Elements]

/** `aside`: columns the pane's own margins and frames take. Drawings only on the desktop that holds them (P-089). */
export function howOf(el: Table, o: { surface: string, columns: number | undefined, version: string | null, aside?: number }): TrailHow {
  const isDrawn = o.surface === 'desktop' && holdsDrawing(el)
  const columns = Math.max(16, (o.columns || COLUMNS) - (o.aside ?? 0))
  return { px: Math.floor(columns * PX_PER_COLUMN), isDrawn, isLit: isDrawn && canReveal(o.version) }
}

// ---------- the budgets of a tree (DESIGN.md 9, P-023 pkt 7) ----------

/** Every element 1, a drawing with markup 4 more; past this the desktop draws nothing. */
export const DRAW_LIMIT = 1_200
/** Characters of the whole tree. */
export const TREE_CHARS = 280_000
const SVG_WEIGHT = 4
const HOLLOW_MOST = 200

export function treeWeight(node: unknown): number {
  if (Array.isArray(node)) return node.reduce((sum: number, n) => sum + treeWeight(n), 0)
  if (!node || typeof node !== 'object' || !('type' in node)) return 0
  const n = node as { type: string, props?: { source?: unknown }, children?: unknown[] }
  const own = n.type === 'Svg' && String(n.props?.source ?? '').length > HOLLOW_MOST ? 1 + SVG_WEIGHT : 1
  return own + treeWeight(n.children ?? [])
}

export const isLight = (tree: unknown): boolean => treeWeight(tree) <= DRAW_LIMIT && JSON.stringify(tree).length <= TREE_CHARS

/** Rows of a long list that keep their drawing, step by step; the older ones are then said in words. */
const ROWS_KEPT = [Infinity, 12, 8, 4] as const
/**
 * The tree of `draw` with all the drawing its budget holds: the light under the pointer goes first, then the drawings of
 * the older rows (`most`: how many keep theirs; a pane without a long list need not ask), at last all of them. Nothing
 * the pane says goes away.
 */
export function withinBudget<T>(how: TrailHow, draw: (how: TrailHow, most: number) => T): T {
  const dim = { ...how, isLit: false }
  const steps = how.isDrawn ? [...(how.isLit ? [[how, Infinity] as const] : []), ...ROWS_KEPT.map((most) => [dim, most] as const)] : []
  for (const [x, most] of steps) {
    const tree = draw(x, most)
    if (isLight(tree)) return tree
  }
  return draw({ ...dim, isDrawn: false }, Infinity)
}

export type Pick = { key: string, label: string, isOn: boolean, icon: TrailAct['icon'], press: () => void }
/**
 * One value of a group, or a switch: the chosen one has a tick and the bright sign; in words it keeps the dot of the
 * pane's own buttons (DESIGN.md 7), a sign the drawn letters do not have.
 */
export function pick(how: TrailHow, p: Pick): TrailAct {
  if (!how.isDrawn) return { key: p.key, label: p.isOn ? `● ${p.label}` : p.label, icon: p.icon, role: 'calm', press: p.press }
  return { key: p.key, label: p.label, icon: p.isOn ? 'yes' : p.icon, role: p.isOn ? 'main' : 'calm', press: p.press }
}
