import type { RenderElement, RenderNode } from 'claude-code'
import { wordsOf } from './drawn-fixture'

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
