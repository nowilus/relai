import type { RenderElement, RenderNode } from 'claude-code'
import { drawnCells, wordsOf } from './drawn-fixture'

// Test-only: reads and presses the rows and tiles of "Mapa", drawn or in words (USPRAWNIENIA_PANELU E6). A drawn list is one
// drawing with a field per row, so a row is known by its label; in words each row has a button with its own key.

type Ui = { find: (q: { key: string }) => Promise<unknown>, drawn: () => Promise<RenderNode | undefined>, press: (q: { key: string }) => Promise<unknown> }
type Kind = 'stage' | 'plan'

const P = (n: RenderNode | undefined) => ((n && typeof n !== 'string' ? n.props : {}) ?? {}) as Record<string, unknown>
function* walk(n: RenderNode | undefined): Generator<RenderElement> {
  if (!n || typeof n === 'string') return
  yield n
  for (const k of (n as { children?: RenderNode[] }).children ?? []) yield* walk(k)
}

/** The key of a row's button; undefined where the row is not there. `tag`: "PLAN/E2" for a stage, the name for a plan. */
export async function rowKey(ui: Ui, kind: Kind, tag: string): Promise<string | undefined> {
  if ((await ui.find({ key: `fold-${kind}:${tag}` })) !== undefined) {
    const own = await ui.find({ key: `${kind}:${tag}-row` })
    if (own !== undefined) return `fold-${kind}:${tag}`
  }
  const [plan = '', stage] = tag.split('/')
  const from = kind === 'stage' ? `fold-stage:${plan}/` : 'fold-plan:'
  const start = new RegExp(`^(Rozwiń|Zwiń): ${stage ?? plan}( ·|\\.)`)
  return [...walk(await ui.drawn())].filter((n) => n.type === 'Button').map((n) => ({ key: String(P(n).key ?? ''), label: String(P(n).label ?? '') }))
    .find((b) => b.key.startsWith(from) && start.test(b.label))?.key
}

/** What a row says, whole: its name, its facts, its cost. */
export async function rowSays(ui: Ui, kind: Kind, tag: string): Promise<string> {
  const key = await rowKey(ui, kind, tag)
  if (key === undefined) return ''
  if (key === `fold-${kind}:${tag}`) return wordsOf(await ui.find({ key: `${kind}:${tag}-row` }))
  return String(P((await ui.find({ key })) as RenderElement).label ?? '')
}

export async function pressRow(ui: Ui, kind: Kind, tag: string): Promise<void> {
  const key = await rowKey(ui, kind, tag)
  if (key === undefined) throw new Error(`no row of ${kind} ${tag}`)
  await ui.press({ key })
}

/** What a tile of a crew task says, by its key without "pick-". */
export async function taskSays(ui: Ui, id: string): Promise<string> {
  const label = String(P(((await ui.find({ key: `pick-${id}` })) ?? { props: {} }) as RenderElement).label ?? '')
  return label.includes(': ') ? label : wordsOf(await ui.find({ key: `pick-${id}-row` }))
}

/** Every fold of the map that is closed now, by its button's key. */
export async function closedFolds(ui: Ui): Promise<string[]> {
  return [...walk(await ui.drawn())].filter((n) => n.type === 'Button' && String(P(n).key ?? '').startsWith('fold-') && String(P(n).label ?? wordsOf(n)).includes('Rozwiń')).map((n) => String(P(n).key))
}

// ---------- how tall it stands ----------
const CELL = 7.5
const LINE = 20
const keyOf = (n: RenderNode) => String((n as { key?: string }).key ?? P(n).key ?? '')
const kids = (n: RenderNode): RenderNode[] => (typeof n === 'string' ? [] : (n as { children?: RenderNode[] }).children ?? [])
/** How far down the pane the element under `key` ends, CSS px, its texts broken at the pane's width; null: not there. */
export function endOf(tree: RenderNode, key: string, px: number): number | null {
  let found: number | null = null
  const room = (p: Record<string, unknown>, side: 'X' | 'Y') => Number(p[`padding${side}`] ?? p.padding ?? 0)
  const place = (n: RenderNode, top: number, w: number): number => {
    const tall = heightOf(n, top, w)
    if (typeof n !== 'string' && keyOf(n) === key) found = top + tall
    return tall
  }
  const heightOf = (n: RenderNode, top: number, w: number): number => {
    if (typeof n === 'string') return 0
    const p = P(n)
    if (n.type === 'Svg') return Number(p.height ?? 0)
    if (n.type === 'Button') return drawnCells(n) === null ? 28 : Number(P(kids(n).find((k) => P(k).height !== undefined)).height)
    if (n.type === 'Input' || n.type === 'Select') return 28
    if (n.type === 'Text') return Math.ceil((wordsOf(n).length * 6.8) / Math.max(1, w)) * LINE
    const border = p.borderStyle ? 2 : 0
    const inner = w - 2 * (room(p, 'X') * CELL + border)
    const start = top + room(p, 'Y') * LINE + border
    const flow = kids(n).filter((k) => P(k).position !== 'absolute')
    const isRow = p.flexDirection === 'row' && !(p.flexWrap === 'wrap' && flow.every((k) => typeof k !== 'string' && k.type === 'Box'))
    const gap = Number(p.rowGap ?? p.gap ?? 0) * LINE
    let at = start
    flow.forEach((k, i) => { if (!isRow) at += (i ? gap : 0) + place(k, at + (i ? gap : 0), inner) })
    const body = isRow ? Math.max(0, ...flow.map((k) => place(k, start, inner))) : at - start
    for (const over of kids(n).filter((k) => P(k).position === 'absolute')) place(over, start + Number(P(over).top ?? 0) * LINE, inner)
    return body + 2 * (room(p, 'Y') * LINE + border)
  }
  place(tree, 0, px)
  return found
}
