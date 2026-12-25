import { describe, expect, mock, test } from 'claude-code/testing'
import type { TestBody } from 'claude-code/testing'
import { ROOMS } from './pane-trail'
import { PX_PER_COLUMN } from './trail-draw'
import { budgetOf, buttonsOf, holdsHere, isLively, needsPx, readOf, walk } from './trail-fixture'
import { DRAW_LIMIT, TREE_CHARS } from './trail-how'

// The agents pane in the trail look (NOWY_WYGLAD E4) against the pane from before the change, which stays for VS Code,
// the terminal and an older app: the same buttons in every state, the same data, and the budgets at the heaviest.

type On = Parameters<TestBody>[1]
type Engine = Parameters<TestBody>[0]
type Surface = 'desktop' | 'vscode' | 'terminal'

const CWD = 'C:/proj'
const NOW = Date.parse('2026-12-24T12:00:00Z')
const SESSION = 'session-1'
const TYPES = ['Explore', 'code-reviewer', 'general-purpose', 'relai:relai-tester', 'planner', 'doc-updater']

const rec = (agent: string) => JSON.stringify({
  v: 1, tool: 'claude-code', session: SESSION, turn: 'ta', index: 0, agent, kind: 'step', model: 'claude-opus-5-5', at: NOW,
  input: 100, cacheRead: 10_000, cacheWrite: 2_000, output: 50, missing: null,
})

function world(on: On, o: { version?: string, isMeasured?: boolean, measured?: number } = {}) {
  const disk: Record<string, string> = {
    [`${CWD}/docs/USTAWIENIA.md`]: '# USTAWIENIA\n\nWersja RelAI: 3.13.1\n',
    ...(o.isMeasured === false ? {} : { [`${CWD}/.claude/relai/pomiary/2026-12-24-${SESSION}.jsonl`]: Array.from({ length: o.measured ?? 50 }, (_, i) => rec(`agent-${i}`)).join('\n') + '\n' }),
  }
  const key = (path: string) => path.replaceAll('\\', '/')
  const clock = mock.clock(on, { now: NOW })
  mock.store(on, {})
  on('session.start', ($, e) => ({ cwd: e.cwd }))
  on('session.cwd', () => ({ value: CWD }))
  on('session.id', () => ({ value: SESSION }))
  on('session.version', () => ({ value: { version: o.version ?? '2.1.355', base: o.version ?? '2.1.355' } }) as never)
  on('fs.exists', ($, e) => ({ value: key(e.path) in disk || Object.keys(disk).some((p) => p.startsWith(key(e.path) + '/')) }))
  on('fs.read', ($, e) => (key(e.path) in disk ? { value: disk[key(e.path)] ?? '' } : { deny: 'ENOENT ' + e.path }))
  on('fs.stat', ($, e) => (key(e.path) in disk ? { value: { kind: 'file' as const, size: 1, mtimeMs: 1, isLink: false } } : { deny: 'ENOENT ' + e.path }))
  on('fs.list', ($, e) => {
    const dir = key(e.path ?? '') + '/'
    return { value: Object.keys(disk).filter((p) => p.startsWith(dir)).map((p) => ({ name: p.slice(dir.length), kind: 'file' as const, size: 1, mtimeMs: 0, isLink: false })) }
  })
  let spawns = 0
  on('agent.spawn', () => ({ model: 'claude-opus-5-5', agentId: `agent-${spawns++}` }))
  on('turn.complete', ($, e) => ({ text: e.answer }))
  on('tool.call', { tool: ['Read', 'Grep'] }, () => ({ result: 'ok' }) as never)
  on('command.register', () => ({ value: undefined }) as never)
  return { clock }
}

/** `n` agents, the first of them finished, broken off and failed in turn; each with `steps` calls. */
async function session($: Engine, n: number, steps: number) {
  await $.session.start({ cwd: CWD, surface: 'terminal', isInteractive: true })
  for (let i = 0; i < n; i += 1) {
    const task = i === 1 ? 'Zadanie o nazwie <b>nie znacznik</b> & „設計”' : `Sprawdź, czy każdy z modów rysuje swój panel na wszystkich powierzchniach, i zapisz wynik numer ${i}`
    await $.agent.spawn({ subagentType: TYPES[i % TYPES.length], description: task, prompt: 'x' } as never).catch(() => undefined)
  }
  for (let i = 0; i < n; i += 1) for (let s = 0; s < steps; s += 1) {
    await $.tool.call({ tool: 'Read', file_path: `${CWD}/docs/plany/NOWY_WYGLAD/bardzo-dlugi-plik-kroku-${s}.md`, agentId: `agent-${i}` } as never)
  }
  const end = (i: number, reason: string) => $.turn.complete({ answer: '', durationMs: 5000, isAborted: reason === 'aborted', turnId: 'ta', agentId: `agent-${i}`, reason } as never)
  for (let i = 0; i < Math.floor(n / 3); i += 1) await end(i, 'answer')
  for (let i = Math.floor(n / 3); i < Math.floor(n / 3) + Math.floor(n / 3); i += 1) await end(i, i % 2 ? 'aborted' : 'error')
  await new Promise((r) => setTimeout(r, 0))
}

const mount = ($: Engine, surface: Surface, bodyColumns = 60) => $.ui.mount({
  plugin: 'relai-progress', surface, component: 'Pane' as const, requestId: 'relai-agents',
  props: { title: 'RelAI Agents', isFocused: true, bodyColumns, placement: 'dock' as const, scroll: { offset: 0, bodyRows: 40 }, view: {} },
})
type Ui = Awaited<ReturnType<typeof mount>>
/** The card on top is drawn only in the trail look; the pane of before has drawings of its own. */
const isTrail = (tree: unknown) => walk(tree).some((n) => n.type === 'Svg' && String(n.props?.alt ?? '').startsWith('Agenci sesji.'))

/** The states a person can bring the pane to, each from the one before; the last ones bring it back. */
const STEPS: readonly (readonly [string, (ui: Ui) => Promise<unknown>])[] = [
  ['at rest', async () => undefined],
  ['steps open', (ui) => ui.press({ key: 'steps-agent-2' })],
  ['the done folded', (ui) => ui.press({ key: 'fold-done' })],
  ['the frame changed', async (ui) => ((await ui.find({ key: 'frame-switch' })) ? ui.press({ key: 'frame-switch' }) : undefined)],
  ['unfolded again', (ui) => ui.press({ key: 'fold-done' })],
  ['steps closed', (ui) => ui.press({ key: 'steps-agent-2' })],
  ['the frame back', async (ui) => ((await ui.find({ key: 'frame-switch' })) ? ui.press({ key: 'frame-switch' }) : undefined)],
]
async function statesOf($: Engine, surface: Surface, columns = 60) {
  const ui = await mount($, surface, columns)
  const seen: { name: string, tree: unknown }[] = []
  for (const [name, go] of STEPS) {
    await go(ui)
    seen.push({ name, tree: await ui.drawn() })
  }
  await ui.unmount()
  return seen
}

describe('the drawn agents pane against the pane of before', () => {
  test('the same buttons in every state; the terminal has all but the frame, which it never had', async ($, on) => {
    world(on)
    const isHeld = await holdsHere($, on, 'relai-progress')
    await session($, 3, 2)
    const keys = async (s: Surface) => (await statesOf($, s)).map((x) => ({ name: x.name, buttons: buttonsOf(x.tree).filter((k) => !k.endsWith('~u')) })) // the hidden copy that sizes a drawn frame
    const before = await keys('vscode')
    expect(before[0]?.buttons).toEqual(['fold-broken', 'fold-done', 'fold-running', 'frame-switch', 'steps-agent-0', 'steps-agent-1', 'steps-agent-2'])
    expect(before[2]?.buttons).not.toContain('steps-agent-0')
    expect(await keys('desktop')).toEqual(before)
    expect(await keys('terminal')).toEqual(before.map((x) => ({ ...x, buttons: x.buttons.filter((k) => k !== 'frame-switch') })))
    const ui = await mount($, 'desktop')
    expect(isTrail(await ui.drawn())).toBe(isHeld)
    await ui.unmount()
  })

  test('the same data on every surface: who, what, how it stands, figures, tiles and steps', async ($, on) => {
    world(on)
    await session($, 3, 2)
    for (const surface of ['vscode', 'desktop', 'terminal'] as const) {
      const [rest, open] = await statesOf($, surface)
      const said = readOf(rest?.tree).replaceAll('\u00a0', ' ')
      const wanted = ['3 agentów w tej sesji', '1 działa, 2 zakończonych', 'Koszt agentów', 'Kontekst agentów (suma)', 'Czas pracy', 'Koszt z pomiarów relai-panel', 'Działają', 'Zakończeni', 'Przerwani',
        'Analityk', '● działa', '✓ zakończony', 'Zadanie o nazwie <b>nie znacznik</b> & „設計”', 'bardzo-dlugi-plik-kroku-1.md', '$0.01']
      expect([surface, wanted.filter((w) => !said.includes(w))]).toEqual([surface, []])
      const steps = readOf(open?.tree)
      expect([surface, steps.includes('bardzo-dlugi-plik-kroku-0.md') && steps.includes('odczyt')]).toEqual([surface, true])
    }
  })

  test('no agents: one sentence and no button; no measurement: "brak pomiaru", never $0', async ($, on) => {
    world(on, { isMeasured: false })
    await $.session.start({ cwd: CWD, surface: 'terminal', isInteractive: true })
    const none = await mount($, 'desktop')
    expect(readOf(await none.drawn())).toContain('Ta sesja nie uruchomiła jeszcze żadnego subagenta.')
    expect(buttonsOf(await none.drawn())).toEqual([])
    await none.unmount()
    await session($, 1, 0)
    const one = await mount($, 'desktop')
    const said = readOf(await one.drawn()).replaceAll('\u00a0', ' ')
    expect(said).toContain('brak pomiaru')
    expect(said).not.toContain('$0')
    await one.unmount()
  })
})

describe('the drawn agents pane', () => {
  test('nothing leaves the pane at 31, 46, 60 and 94 columns, in any state', async ($, on) => {
    world(on)
    if (!(await holdsHere($, on, 'relai-progress'))) return // the cards of before: progress.test.ts
    await session($, 3, 2)
    for (const columns of [31, 46, 60, 94]) for (const s of await statesOf($, 'desktop', columns)) {
      const room = columns * PX_PER_COLUMN
      expect([columns, s.name, needsPx(s.tree) <= room ? 'fits' : `${needsPx(s.tree)} > ${room}`]).toEqual([columns, s.name, 'fits'])
    }
  })

  test('a cost with an agent unmeasured is said to be partial on its tile, at every width', async ($, on) => {
    world(on, { measured: 1 })
    await session($, 3, 1)
    for (const surface of ['desktop', 'vscode', 'terminal'] as const) for (const columns of [31, 46, 54, 60, 94]) {
      const ui = await mount($, surface, columns)
      const said = readOf(await ui.drawn()).replaceAll('\u00a0', ' ')
      expect([surface, columns, ['Koszt agentów', '$0.01', 'suma częściowa', 'brak pomiaru'].filter((x) => !said.includes(x))]).toEqual([surface, columns, []])
      await ui.unmount()
    }
  })

  for (const [version, isLit] of [['2.1.340', false], ['2.1.355', true]] as const) {
    test(`the light under the pointer on ${version}: ${isLit ? 'there' : 'none, the engine would refuse the whole pane'}`, async ($, on) => {
      world(on, { version })
      if (!(await holdsHere($, on, 'relai-progress'))) return
      await session($, 3, 1)
      const ui = await mount($, 'desktop')
      const tree = await ui.drawn()
      expect([isTrail(tree), isLively(tree)]).toEqual([true, isLit])
      await ui.unmount()
    })
  }

  test('the whole cost is not called partial', async ($, on) => {
    world(on)
    await session($, 3, 1)
    const ui = await mount($, 'desktop')
    expect(readOf(await ui.drawn())).not.toContain('częściowa')
    await ui.unmount()
  })

  test('each heading folds its own group, and only it', async ($, on) => {
    world(on)
    await session($, 3, 1)
    for (const surface of ['desktop', 'vscode'] as const) {
      const ui = await mount($, surface)
      const steps = async (): Promise<string[]> => buttonsOf(await ui.drawn()).filter((k) => k.startsWith('steps-') && !k.endsWith('~u'))
      for (const [fold, left] of [['fold-running', ['0', '1']], ['fold-done', ['1', '2']], ['fold-broken', ['0', '2']]] as const) {
        await ui.press({ key: fold })
        expect([surface, fold, await steps()]).toEqual([surface, fold, left.map((i) => `steps-agent-${i}`)])
        await ui.press({ key: fold })
      }
      await ui.unmount()
    }
  })

  test('steps past the forty kept are counted when the steps open', async ($, on) => {
    world(on)
    await session($, 1, 43)
    const ui = await mount($, 'desktop')
    await ui.press({ key: 'steps-agent-0' })
    const said = readOf(await ui.drawn()).replaceAll('\u00a0', ' ')
    expect([said.includes('Kroki 43'), said.includes('3 starszych kroków nie zachowano'), said.includes('kroku-3.md'), said.includes('kroku-42.md')]).toEqual([true, true, true, true])
    await ui.unmount()
  })

  test('odd tasks and widths: said as they are, nothing becomes markup, nothing leaves the pane', async ($, on) => {
    world(on)
    const isHeld = await holdsHere($, on, 'relai-progress')
    await $.session.start({ cwd: CWD, surface: 'terminal', isInteractive: true })
    const tasks = ['Napraw 🙂 <svg> & "to" „teraz”', '', 'Bez-ani-jednej-spacji-'.repeat(20)]
    for (const [i, description] of tasks.entries()) await $.agent.spawn({ subagentType: i === 1 ? 'własny-<b>typ🙂' : 'Explore', description, prompt: 'x' } as never)
    // No width said: 60 columns are assumed
    for (const columns of [0, 16, 31, 94]) {
      const ui = await mount($, 'desktop', columns)
      const tree = await ui.drawn()
      const said = readOf(tree)
      expect([columns, isTrail(tree), ['Napraw 🙂 <svg> & "to" „teraz”', 'Bez-ani-jednej-spacji-Bez'].filter((x) => !said.includes(x))]).toEqual([columns, isHeld, []])
      expect([columns, walk(tree).filter((n) => n.type === 'Svg' && String(n.props?.source).includes('<b>')).length]).toEqual([columns, 0])
      if (isHeld && columns !== 16) expect([columns, needsPx(tree) <= (columns || 60) * PX_PER_COLUMN, needsPx(tree)]).toEqual([columns, true, needsPx(tree)])
      await ui.unmount()
    }
  })

  test('the frame switch puts every agent in a frame and takes the road away; drawn again it is as before', async ($, on) => {
    world(on)
    if (!(await holdsHere($, on, 'relai-progress'))) return
    await session($, 6, 1)
    const framed = (tree: unknown) => walk(tree).filter((n) => n.props?.borderStyle === 'round').length
    const roads = (tree: unknown) => walk(tree).filter((n) => n.props?.height === 4000 && n.props?.width === 52).length / 2 // two pieces a road
    const states = await statesOf($, 'desktop')
    expect([framed(states[0]?.tree), roads(states[0]?.tree)]).toEqual([0, 3]) // three groups of two
    expect([framed(states[4]?.tree), roads(states[4]?.tree)]).toEqual([6, 0])
    expect([framed(states[6]?.tree), roads(states[6]?.tree)]).toEqual([0, 3])
    // The switch says what is on screen (Łukasz, 2026-12-25)
    const says = (tree: unknown) => walk(tree).filter((n) => n.type === 'Button').map((n) => String(n.props?.label)).filter((l) => l.startsWith('Układ: '))
    expect([says(states[0]?.tree), says(states[4]?.tree)]).toEqual([['Układ: droga · zmień'], ['Układ: ramki · zmień']])
  })

  test('the road runs under the figures, and every ring, the last one too, is held at the top of its agent', async ($, on) => {
    world(on)
    if (!(await holdsHere($, on, 'relai-progress'))) return
    await session($, 6, 1)
    const [first] = await statesOf($, 'desktop')
    // The app paints an absolute Box over the plain ones beside it, whatever their order (seen in the app 2026-12-25)
    const layers = walk(first?.tree).filter((n) => n.props?.position === 'absolute')
    const holds = (width: number) => layers.flatMap((n, i) => (walk(n).some((x) => x.type === 'Svg' && x.props?.width === width && x.props?.height !== 1) ? [i] : []))
    const roads = layers.flatMap((n, i) => (walk(n).some((x) => x.props?.height === 4000) ? [i] : []))
    const rings = holds(64).filter((i) => !roads.includes(i))
    expect(roads.length).toBe(3)
    // A plain drawing is centred beside the words, so an agent with its steps open would stand halfway down the list
    expect(rings.length).toBe(6)
    expect(rings.every((ring) => layers[ring]?.props?.top === 0)).toBe(true)
    expect(roads.every((road, i) => rings.filter((ring) => ring > road && ring < (roads[i + 1] ?? Infinity)).length === 2)).toBe(true)
  })

  test('fifty agents with their steps open: seen, drawn and inside the three budgets', { timeoutMs: 20_000 }, async ($, on) => {
    world(on)
    if (!(await holdsHere($, on, 'relai-progress'))) return
    await session($, 50, 5)
    const ui = await mount($, 'desktop', 94)
    const rest = await ui.drawn()
    expect(readOf(rest)).toContain('50 agentów w tej sesji')
    // Groups of 16, 18 and 16: what does not stand is counted, never left out in silence
    expect([...readOf(rest).matchAll(/jeszcze (\d+) starszych/g)].map((m) => Number(m[1])).sort()).toEqual([4, 4, 6])
    expect(buttonsOf(rest).filter((k) => k.startsWith('steps-'))).toHaveLength(ROOMS[0]!.rows * 3)
    for (const k of buttonsOf(rest).filter((x) => x.startsWith('steps-')).slice(0, 6)) await ui.press({ key: k })
    for (const tree of [rest, await ui.drawn()]) {
      const b = budgetOf(tree)
      expect(isTrail(tree)).toBe(true)
      expect([b.svg < 131_072, b.chars <= TREE_CHARS, b.weight <= DRAW_LIMIT, b]).toEqual([true, true, true, b])
    }
    await ui.unmount()
  })
})
