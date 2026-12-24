import { describe, expect, test } from 'claude-code/testing'
import { setLanguage } from './core/lang.mjs'
import type { PlanState, Stage } from './core/plan-state.mjs'
import type { NextRow, Waiting } from './band'
import type { Work } from './focus'
import { nextStep } from './next-step'
import type { NextInput, Ready } from './next-step'
import { planBar } from './plan-bar'
import type { PlanBar } from './plan-bar'

// The drawn plan bar inside its window, at every width from 31 columns up (USPRAWNIENIA_PANELU, after E7): its buttons
// left a window of 31 columns, and at 46 "Otwórz E3 obok" stood on "Panel". band.test.ts had not seen it: it left out the
// widths under 40 and took every row that may wrap for one that does. The app wraps a row only where something bounds
// its width; a box that does not shrink, in a row, has the width of its content.

type Node = { type: string, key?: string, props: Record<string, unknown>, children: unknown[] }
const PX_PER_COLUMN = 7.5
const NARROWEST = 31
const WIDEST = 180
/** Columns: what rounding a drawing's pixels to columns may add. */
const ROUNDING = 0.15

const made = (type: string) => (p: Record<string, unknown> & { children?: unknown }) => {
  const { children, ...props } = p ?? {}
  return { type, props, children: [children].flat(9).filter((k) => k !== null && k !== undefined && k !== false) }
}
const TABLE = { Box: made('Box'), Text: made('Text'), Button: made('Button'), Svg: made('Svg') } as never

/** The columns a node takes in the app. `room`: what bounds it, null where nothing does. */
function laid(node: unknown, room: number | null): number {
  if (typeof node === 'string') return node.length
  if (typeof node !== 'object' || node === null) return 0
  const n = node as Node
  if (n.type === 'Svg') return Number(n.props.width ?? 0) / PX_PER_COLUMN
  const kids = n.children
  if (n.type === 'Text') {
    const whole = kids.reduce((sum: number, k) => sum + laid(k, null), 0)
    return n.props.wrap === 'truncate' && room !== null ? Math.min(whole, room) : whole
  }
  if (n.type === 'Button') return kids.length ? Math.max(...kids.map((k) => laid(k, null))) : String(n.props.label ?? '').length + 4
  const pad = 2 * Number(n.props.paddingX ?? 0)
  const own = typeof n.props.width === 'number' ? n.props.width : null
  const inside = own ?? (room === null ? null : room - pad)
  const gap = Number(n.props.columnGap ?? 0)
  const canShrink = (k: unknown) => (k as Node).props?.flexShrink !== 0
  const natural = kids.map((k) => laid(k, null))
  const inRow = (list: number[]) => list.reduce((a, b) => a + b, 0) + gap * Math.max(0, list.length - 1)
  let content: number
  if (n.props.flexDirection === 'column') content = Math.max(0, ...kids.map((k) => laid(k, inside)))
  else if (inside === null || inRow(natural) <= inside) content = inRow(natural)
  else if (n.props.flexWrap === 'wrap') {
    const items = kids.map((k, i) => (canShrink(k) ? laid(k, inside) : natural[i]!))
    let line = -gap
    content = 0
    for (const w of items) {
      line = line > 0 && line + gap + w > inside ? w : line + gap + w
      content = Math.max(content, line)
    }
  } else {
    const over = inRow(natural) - inside
    content = inRow(kids.map((k, i) => (canShrink(k) ? laid(k, Math.max(0, natural[i]! - over)) : natural[i]!)))
  }
  const width = Math.max(content, own ?? 0)
  return (n.props.overflow === 'hidden' && inside !== null ? Math.min(width, inside) : width) + pad
}

// ---------- the states of the bar ----------
const nothing = () => undefined
const stage = (id: string, status: string, name = 'Rdzeń planu i sonda mostka') => ({ id, name, status }) as Stage
const planOf = (plan: string, list: Stage[], at: number, more: Record<string, unknown> = {}) => ({
  kind: 'ok', plan, planStatus: 'ZAAKCEPTOWANY', list, stage: list[at] ?? null, stages: list.length, closed: at < 0 ? 0 : at, ...more,
}) as unknown as PlanState
const three = [stage('E1', 'ZREALIZOWANY'), stage('E2', 'W TOKU'), stage('E3', 'OCZEKUJE')]
const eleven = Array.from({ length: 11 }, (_, i) => stage(`E${i + 1}`, i < 6 ? 'ZREALIZOWANY' : i === 6 ? 'GOTOWY DO STARTU' : 'OCZEKUJE', 'Decyzje z karty potwierdzenia nad promptem i w panelu bocznym'))
const work = (plan: PlanState, more: Partial<Work> = {}): Work => ({ plan, unit: 'etapów', mention: null, tag: null, label: '', focus: null, isAsking: false, ...more })
const none = { kind: 'none' } as unknown as PlanState
const MENTION = 'aktywny plan: USPRAWNIENIA_PANELU'

const WORKS: Record<string, Work> = {
  'no plan': work(none),
  'the work not chosen': work(none, { isAsking: true }),
  'the work not chosen, a plan mentioned': work(none, { isAsking: true, mention: MENTION }),
  'outside the plan': work(none, { focus: { kind: 'outside' } as never, mention: MENTION }),
  'a plan that cannot be read': work({ kind: 'unknown', reason: 'brak pliku docs/plany/USPRAWNIENIA_PANELU/STATUS.md' } as unknown as PlanState),
  'three stages': work(planOf('PANEL_X', three, 1)),
  'eleven stages, long names': work(planOf('USPRAWNIENIA_PANELU', eleven, 6)),
  'a plan without stages': work(planOf('USPRAWNIENIA_PANELU', [], -1)),
  'a branch': work(planOf('BOCZNY_WATEK_Z_DLUGA_NAZWA', [], -1, { planStatus: 'OTWARTA' }), { unit: 'paczek', mention: MENTION }),
  'a branch with packets': work(planOf('BOCZNY_WATEK_Z_DLUGA_NAZWA', three, 1), { unit: 'paczek', mention: MENTION }),
}

const ready: Ready = { topic: 'USPRAWNIENIA_PANELU', stage: 'E10', name: 'Etap', isOther: true, model: null, effort: null, warn: '', isBeside: true }
const calm: NextInput = { isCard: false, isAsking: false, isWorking: false, said: null, consent: null, ready: null, opened: null, repo: null, waiting: null }
const repo = { files: 128, unsent: 3, hasRemote: true }
const STEPS: Record<string, Partial<NextInput> | null> = {
  'at rest': null,
  'the next stage': { ready, repo },
  'work not saved': { repo },
  'the next stage in a new window': { ready: { ...ready, isBeside: false }, repo },
  'the next stage, its model too weak': { ready: { ...ready, warn: 'Nowa sesja dostanie słabszy model niż wymaga plan.' } },
  'a consent': { consent: { stage: 'E10' } },
  'a stage opened': { opened: { stage: 'E10', session: 's' } },
  'an error': { ready, said: { text: 'Nie otwarto sesji: aplikacja odmówiła i nie podała powodu. Otwórz ją sam.', kind: 'error' } },
  'another session': { waiting: { title: 'Przegląd zmian w panelu i w paskach nad polem' } },
}
const card = (title: string, tone: string, state: string) => ({ title, state, facts: [{ label: 'a', value: 'b', tone }] })
const CARDS: Record<string, Waiting> = Object.fromEntries([
  ['a card', card('Start etapu E10', 'info', 'first')], ['a card with a warning', card('Start etapu E10', 'warn', 'first')], ['the second step of a card', card('Start etapu E10', 'info', 'second')],
].map(([name, c]) => [name, { card: c, decide: nothing, see: nothing }])) as never
const PROJECTS: Record<string, PlanBar['project']> = {
  'not read': null, short: { name: 'app', branch: null }, usual: { name: 'RelAI', branch: 'main' }, long: { name: 'JiraManagerIntegrations', branch: 'claude/wyglad-e4-mody-548e47' },
}

type Asked = { name: string, bar: Omit<PlanBar, 'columns'> }
function* bars(where: string): Generator<Asked> {
  const project = PROJECTS[where] ?? null
  for (const [w, own] of Object.entries(WORKS)) {
    const base = { work: own, points: own.plan.kind === 'ok' ? { stage: 'E2', done: 7, total: 13 } : null, chosen: '', project, onStage: nothing, onPane: nothing }
    for (const [s, given] of Object.entries(STEPS)) {
      const step = nextStep({ ...calm, ...(given ?? {}), isAsking: own.isAsking })
      yield { name: `${w}, ${s}, project ${where}`, bar: { ...base, waiting: null, next: step ? { step, press: nothing } as NextRow : null } }
    }
    for (const [c, waiting] of Object.entries(CARDS)) yield { name: `${w}, ${c}, project ${where}`, bar: { ...base, waiting, next: null } }
  }
}

const widthAt = (bar: Asked['bar'], columns: number) => laid(planBar(TABLE, { ...bar, columns }), columns)

describe('the drawn plan bar stays inside its window', () => {
  // A test a project's name, so that each keeps far from the 5 s a test may take
  for (const where of Object.keys(PROJECTS)) for (const lang of ['pl', 'en'] as const) for (const [from, to, step] of [[NARROWEST, 46, 1], [47, 80, 3], [81, WIDEST, 9]] as const) {
    test(`${lang}, project ${where}, ${from}–${to} columns: nothing leaves the window or stands on "Panel"`, () => {
      setLanguage(lang)
      const wrong = new Map<string, string>()
      try {
        for (const { name, bar } of bars(where)) for (let columns = from; columns <= to; columns += step) {
          const width = widthAt(bar, columns)
          if (width > columns + ROUNDING && !wrong.has(name)) wrong.set(name, `${name}: ${width.toFixed(1)} of ${columns}`)
        }
      } finally { setLanguage('pl') }
      expect([...wrong.values()]).toEqual([])
    })
  }

  test('the instrument sees a row that nothing bounds, and one that is bounded (positive control)', () => {
    const { Box, Svg } = TABLE as { Box: (p: object) => unknown, Svg: (p: object) => unknown }
    const buttons = [Svg({ width: 120 }), Svg({ width: 120 })]
    const loose = Box({ flexDirection: 'row', children: [Box({ flexShrink: 0, children: [Box({ flexDirection: 'row', flexWrap: 'wrap', columnGap: 1, children: buttons })] })] })
    expect(laid(loose, 20)).toBe(33)
    const bound = Box({ flexDirection: 'row', children: [Box({ flexShrink: 0, width: 18, children: [Box({ flexDirection: 'row', flexWrap: 'wrap', columnGap: 1, children: buttons })] })] })
    expect(laid(bound, 20)).toBe(18)
  })
})
