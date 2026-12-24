import { describe, expect, test } from 'claude-code/testing'
import type { TestBody } from 'claude-code/testing'
import { ROWS_DRAWN, pageOf } from './cockpit'
import { DRAW_LIMIT, TREE_CHARS } from './trail-how'
import { drawnButton } from './core/drawnbutton.mjs'
import { budgetOf, buttonsOf, holdsHere, needsPx, readOf, walk } from './trail-fixture'
import { PX_PER_COLUMN } from './trail-draw'

// The cockpit in the trail look (NOWY_WYGLAD E4). The cockpit of words (VS Code, the terminal, an older app) is the one
// from before the change, so it says what the drawn one must hold: the same buttons, the same data, the same calls.

type On = Parameters<TestBody>[1]
type Engine = Parameters<TestBody>[0]
type Surface = 'desktop' | 'vscode' | 'terminal'

const HOME = 'C:/Users/Ktos'
const CWD = 'C:/Users/Ktos/Desktop/Projekt'
const USER_FILE = `${HOME}/.claude/settings.json`
const key = (path: string) => path.replaceAll('\\', '/')

const NAMES = ['relai', 'relai-mods', 'relai-panel', 'relai-cache-keeper', 'relai-progress', 'filetree', 'everything-claude-code', '設計']
const isMod = (name: string) => name.startsWith('relai-') || name === 'filetree'
const HOOKS = {
  UserPromptSubmit: [{ hooks: [{ type: 'command', command: `node "${HOME}/.claude/hooks/relai-prompt-consent-gate.js"` }] }],
  PreToolUse: [{ matcher: 'Bash|Write|Edit|MultiEdit', hooks: [{ type: 'command', command: `node "${HOME}/.claude/hooks/gateguard-fact-force.js"` }] }],
}

type World = {
  calls: string[][], disk: Record<string, string>, isFailing: boolean
  /** The CLI runs past the mod's limit: the engine refuses the call. */
  isHanging: boolean
  /** While set, a call of the CLI does not end before it. */
  hold: Promise<void> | null
}

function world(on: On, o: { names?: readonly string[], version?: string } = {}): World {
  const names = o.names ?? NAMES
  const w: World = {
    calls: [], isFailing: false, isHanging: false, hold: null,
    disk: {
      [`${HOME}/.claude/plugins/installed_plugins.json`]: JSON.stringify({ version: 2, plugins: {
        ...Object.fromEntries(names.map((n) => [`${n}@relai`, [{ scope: 'user', version: '1.0.0', installPath: `C:/x/${n}` }]])),
        'security-guidance@official': [{ scope: 'local', projectPath: `${HOME}/Desktop/Parkly`, version: '2.0.0', installPath: 'C:/x/sg' }],
      } }),
      [USER_FILE]: JSON.stringify({ enabledPlugins: Object.fromEntries(names.filter((n) => n !== 'filetree').map((n) => [`${n}@relai`, true])), hooks: HOOKS }),
      ...Object.fromEntries(names.flatMap((n) => [
        [`C:/x/${n}/.claude-plugin/plugin.json`, JSON.stringify({ description: `opis ${n}` })],
        [`C:/x/${n}/hooks/hooks.json`, JSON.stringify(isMod(n) ? { modules: ['./register.tsx'] } : { hooks: { SessionStart: [], Stop: [] } })],
      ])),
    },
  }
  const { disk } = w
  // Every folder of the disk, made once: a search through 260 files at each question took seconds
  const folders = new Set(Object.keys(disk).flatMap((p) => p.split('/').map((_, i, all) => all.slice(0, i).join('/'))))
  on('env.get', ($, e) => ({ value: e.name === 'USERPROFILE' ? HOME : '' }))
  on('settings.read', () => ({ value: {} }))
  on('fs.exists', ($, e) => ({ value: key(e.path) in disk || folders.has(key(e.path)) }))
  on('fs.read', ($, e) => (key(e.path) in disk ? { value: disk[key(e.path)] ?? '' } : { deny: `ENOENT ${e.path}` }))
  on('fs.list', () => ({ value: [] }))
  on('fs.stat', ($, e) => (key(e.path) in disk ? { value: { kind: 'file' as const, size: (disk[key(e.path)] ?? '').length, mtimeMs: w.calls.length, isLink: false } } : { deny: `ENOENT ${e.path}` }))
  on('fs.write', ($, e) => { disk[key(e.path)] = e.text; return { value: undefined } })
  on('process.run', async ($, e) => {
    const argv = [...e.argv]
    if (argv[1] !== '--version') {
      w.calls.push(argv)
      if (w.isHanging) return { deny: 'timed out after 20000 ms' }
      if (w.hold) await w.hold
    }
    const [, , verb, id = ''] = argv
    if (verb && !w.isFailing) {
      const s = JSON.parse(disk[USER_FILE] ?? '{}') as { enabledPlugins: Record<string, boolean> }
      if (argv[5] === 'user') disk[USER_FILE] = JSON.stringify({ ...s, enabledPlugins: { ...s.enabledPlugins, [id]: verb === 'enable' } })
    }
    return { value: { exitCode: w.isFailing ? 1 : 0, stdout: '2.1.355', stderr: w.isFailing ? 'Error: plugin not found' : '', isStdoutTruncated: false, isStderrTruncated: false } }
  })
  on('command.register', () => ({ value: { command: 'relai-mods' } }))
  on('command.run', () => ({ text: 'ok' }))
  on('ui.panes', () => ({ value: [] }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('session.cwd', () => ({ value: CWD }))
  on('session.version', () => ({ value: { version: o.version ?? '2.1.355', base: o.version ?? '2.1.355' } }) as never)
  return w
}

const pane = (bodyColumns: number) => ({
  plugin: 'relai-mods', component: 'Pane', requestId: 'relai-mods',
  props: { title: 'RelAI Mods', isFocused: false, bodyColumns, placement: 'dock', scroll: { offset: 0, bodyRows: 40 }, view: {} },
} as const)

async function open($: Engine, surface: Surface, columns: number | null = 60) {
  await $.session.start({ cwd: CWD, surface, isInteractive: true })
  return $.ui.mount({ ...pane((columns ?? undefined) as number), surface })
}
type Ui = Awaited<ReturnType<typeof open>>
/** Whether the tree is the drawn one: 2.1.295 refuses a drawing in a button and stays with words (`holdsHere`). */
const isTrail = (tree: unknown) => walk(tree).some((n) => String((n as { key?: unknown }).key ?? n.props?.key ?? '').startsWith('list-'))

const FILETREE = 'plugin-filetree@relai-user-'
const SELF = 'plugin-relai-mods@relai-user-'
const PANEL = 'plugin-relai-panel@relai-user-'

/** Waits for what a press set off, as a press does not wait for the CLI; the test's own `expect` then says what is missing. */
async function until(isDone: () => boolean | Promise<boolean>): Promise<void> {
  for (let i = 0; i < 50 && !(await isDone()); i += 1) await new Promise((r) => setTimeout(r, 5))
}
/** The buttons drawn as the chosen one: the bright sign with a tick (pick, trail-how.ts). */
const chosenOf = (tree: unknown): string[] => walk(tree).filter((n) => n.type === 'Button' && walk(n.children ?? []).some((d) => d.type === 'Svg' && d.props?.source === drawnButton({ label: String(n.props?.label), icon: 'yes', role: 'main' }).svg))
  .map((n) => String((n as { key?: unknown }).key ?? n.props?.key ?? ''))
/** How many times a tree says some words. */
const timesIn = (tree: unknown, words: string): number => readOf(tree).split(words).length - 1

/** The states a person can bring the pane to, each from the one before. */
const STEPS: readonly (readonly [string, (ui: Ui) => Promise<unknown>])[] = [
  ['at rest', async () => undefined],
  ['a plugin unfolded', (ui) => ui.press({ key: `pick-${FILETREE}` })],
  ['a change waiting', (ui) => ui.press({ key: `flip-row-${FILETREE}` })],
  ['the reload asked for', (ui) => ui.press({ key: 'reload' })],
  ['the decision card', (ui) => ui.press({ key: 'scope-flip' })],
  ['the card refused', (ui) => ui.press({ key: 'scope-no' })],
  ['the cockpit itself unfolded', (ui) => ui.press({ key: `pick-${SELF}` })],
  ['only what is off', (ui) => ui.press({ key: 'filter-off' })],
  ['nothing found', (ui) => ui.input({ key: 'query', text: 'nie ma takiego' })],
]

async function statesOf($: Engine, surface: Surface, columns = 60) {
  const ui = await open($, surface, columns)
  const seen: { name: string, tree: unknown }[] = []
  for (const [name, go] of STEPS) {
    await go(ui)
    seen.push({ name, tree: await ui.drawn() })
  }
  // The filter and the search live in the session's state: the next pane would open with them
  await ui.input({ key: 'query', text: '' })
  await ui.press({ key: 'filter-all' })
  await ui.unmount()
  return seen
}

describe('the drawn cockpit against the cockpit of words', () => {
  let words: { name: string, buttons: string[] }[] = []
  for (const surface of ['vscode', 'desktop', 'terminal'] as const) {
    test(`${surface}: the same buttons in every state`, async ($, on) => {
      world(on)
      const seen = (await statesOf($, surface)).map((s) => ({ name: s.name, buttons: buttonsOf(s.tree) }))
      if (surface === 'vscode') words = seen
      expect(seen.map((s) => s.name)).toEqual(STEPS.map(([name]) => name))
      expect(words[0]?.buttons).toContain(`flip-row-${FILETREE}`)
      expect(words[4]?.buttons).toContain('scope-yes')
      expect(seen).toEqual(words)
    })
  }

  test('the same data: header, groups, names, counts, locks, details, the waiting change and the card', async ($, on) => {
    world(on)
    const isHeld = await holdsHere($, on, 'relai-mods')
    const seen = await statesOf($, 'desktop')
    expect(isTrail(seen[0]?.tree)).toBe(isHeld)
    const said = Object.fromEntries(seen.map((s) => [s.name, readOf(s.tree)]))
    const has = (state: string, all: string[]) => expect([state, all.filter((w) => !said[state]?.includes(w))]).toEqual([state, []])
    has('at rest', ['7/9 włączone · 2 hooki własne', 'Mody', 'Pluginy', 'Hooki', 'tylko podgląd', 'relai-cache-keeper', 'everything-claude-code', '設計', 'security-guidance', 'projekt Parkly', ...(isHeld ? ['wyłączony'] : []) /* the older cockpit draws it in the switch */, 'ten kokpit', 'UserPromptSubmit', 'gateguard-fact-force.js', 'Wszystko 11', 'Wyłączone 2', 'RelAI w tym projekcie', 'włączony z ustawień globalnych'])
    has('a plugin unfolded', ['opis filetree', 'filetree@relai', 'Zmieni się', 'z PATH'])
    has('a change waiting', ['1 zmiana czeka na przeładowanie', 'Przeładuj', '8/9 włączone'])
    has('the reload asked for', ['Przeładowano z panelu'])
    has('the decision card', ['Włączyć RelAI w tym projekcie?', 'Plik', 'settings.local.json', 'relai → true', 'Tak', 'Nie'])
    has('the cockpit itself unfolded', ['claude plugin disable relai-mods@relai'])
    has('nothing found', ['Nic nie pasuje.'])
    expect(said['only what is off']).not.toContain('relai-cache-keeper')
  })
})

describe('the drawn cockpit', () => {
  test('a switch asks the CLI once, for the state the person saw; a refusal stands under the row', async ($, on) => {
    const w = world(on)
    const ui = await open($, 'desktop')
    await ui.press({ key: `flip-row-${FILETREE}` })
    expect(w.calls).toEqual([['claude', 'plugin', 'enable', 'filetree@relai', '--scope', 'user']])
    w.isFailing = true
    await ui.press({ key: `flip-row-${FILETREE}` })
    expect(w.calls[1]?.[2]).toBe('disable')
    expect(readOf(await ui.drawn())).toContain('Błąd CLI (kod 1): Error: plugin not found')
    await ui.unmount()
  })

  test('a switch under way says so in its row, a second press asks nothing, the next mod waits its turn; then the word goes', async ($, on) => {
    const w = world(on)
    if (!(await holdsHere($, on, 'relai-mods'))) return // words: the switch reads "…", mods.test.tsx
    const ui = await open($, 'desktop')
    let end = (): void => undefined
    w.hold = new Promise<void>((r) => { end = r })
    const busy = async (): Promise<number> => timesIn(await ui.drawn(), 'przełączam…')
    expect(await busy()).toBe(0)
    await ui.press({ key: `flip-row-${FILETREE}` })
    await until(() => w.calls.length === 1)
    expect([w.calls.length, await busy()]).toEqual([1, 1])
    await ui.press({ key: `flip-row-${FILETREE}` })
    await ui.press({ key: `flip-row-${PANEL}` })
    await until(async () => await busy() === 2)
    expect([w.calls.length, await busy()]).toEqual([1, 2]) // one call at a time, both rows say it
    end()
    await until(async () => w.calls.length === 2 && await busy() === 0)
    expect(w.calls.map((c) => c.slice(2, 4))).toEqual([['enable', 'filetree@relai'], ['disable', 'relai-panel@relai']])
    expect(await busy()).toBe(0)
    expect(readOf(await ui.drawn())).toContain('2 zmiany czekają na przeładowanie')
    await ui.unmount()
  })

  test('a call past the limit: the error without a code under the row, nothing waits for a reload', async ($, on) => {
    const w = world(on)
    w.isHanging = true
    const ui = await open($, 'desktop')
    await ui.press({ key: `flip-row-${FILETREE}` })
    await until(async () => timesIn(await ui.drawn(), 'Błąd CLI') > 0)
    const said = readOf(await ui.drawn())
    expect(['Błąd CLI (bez kodu, limit 20 s)', 'timed out'].filter((x) => !said.includes(x))).toEqual([])
    expect(['na przeładowanie', 'przełączam…'].filter((x) => said.includes(x))).toEqual([])
    await ui.unmount()
  })

  test('the filter in force is the marked one, and only it', async ($, on) => {
    world(on)
    if (!(await holdsHere($, on, 'relai-mods'))) return
    const ui = await open($, 'desktop')
    for (const key of ['filter-off', 'filter-hook', 'filter-all']) {
      await ui.press({ key })
      expect([key, chosenOf(await ui.drawn())]).toEqual([key, [key]])
    }
    await ui.unmount()
  })

  test('RelAI in this project: the button says a change is under way and opens no second card; a refusal stands under it', async ($, on) => {
    const w = world(on)
    if (!(await holdsHere($, on, 'relai-mods'))) return
    const ui = await open($, 'desktop')
    const flip = async (): Promise<string> => String((await ui.find({ key: 'scope-flip' }) as { props?: { label?: string } } | undefined)?.props?.label)
    expect(await flip()).toBe('Włącz')
    let end = (): void => undefined
    w.hold = new Promise<void>((r) => { end = r })
    w.isFailing = true
    await ui.press({ key: 'scope-flip' })
    await ui.press({ key: 'scope-yes' })
    await until(async () => w.calls.length === 1 && await flip() === '…')
    expect([w.calls.length, await flip()]).toEqual([1, '…'])
    await ui.press({ key: 'scope-flip' })
    expect(buttonsOf(await ui.drawn())).not.toContain('scope-yes')
    end()
    await until(async () => await flip() !== '…')
    expect([w.calls.length, await flip(), readOf(await ui.drawn()).includes('Błąd CLI (kod 1): Error: plugin not found')]).toEqual([1, 'Włącz', true])
    await ui.unmount()
  })

  test('a list of installs that cannot be read says so', async ($, on) => {
    world(on).disk[`${HOME}/.claude/plugins/installed_plugins.json`] = '['
    const ui = await open($, 'desktop')
    const said = readOf(await ui.drawn())
    expect(['Nie da się odczytać', 'installed_plugins.json'].filter((x) => !said.includes(x))).toEqual([])
    await ui.unmount()
  })

  test('odd names and widths: every row is there and can be pressed, no name becomes markup', async ($, on) => {
    const odd = ['relai-<b>&"x"', 'relai-„cudzysłów”', 'relai-🙂', `relai-${'bardzo-dluga-nazwa-'.repeat(12)}`]
    world(on, { names: ['relai', ...odd] })
    const isHeld = await holdsHere($, on, 'relai-mods')
    // No width said: 60 columns are assumed; under 31 a button may be wider than the pane, but nothing goes missing
    for (const columns of [null, 16, 31, 94]) {
      const ui = await open($, 'desktop', columns)
      const tree = await ui.drawn()
      const said = readOf(tree)
      const all = ['relai', ...odd].map((n) => `plugin-${n}@relai-user-`)
      expect([columns, isTrail(tree), all.filter((k) => !buttonsOf(tree).includes(`pick-${k}`) || !buttonsOf(tree).includes(`flip-row-${k}`))]).toEqual([columns, isHeld, []])
      if (columns !== 16) expect([columns, ['relai-<b>&"x"', 'relai-🙂', 'relai-bardzo-dluga'].filter((x) => !said.includes(x))]).toEqual([columns, []])
      if (isHeld && columns !== 16) expect([columns, needsPx(tree) <= (columns ?? 60) * PX_PER_COLUMN, needsPx(tree)]).toEqual([columns, true, needsPx(tree)])
      expect([columns, walk(tree).filter((n) => n.type === 'Svg' && String(n.props?.source).includes('<b>'))]).toEqual([columns, []])
      await ui.unmount()
    }
  })

  test('a drawing that throws says so in the pane, never an empty pane; the next one is drawn again', async ($, on) => {
    let isBroken = false
    const isQuery = (e: unknown) => (e as { plugin?: string }).plugin === 'relai-mods' && (e as { key?: string }).key === 'query'
    on('state.get', ($, e, next) => (isBroken && isQuery(e) ? { deny: 'stan niedostępny' } as never : next(e)))
    world(on)
    const ui = await open($, 'desktop')
    expect(readOf(await ui.drawn())).toContain('7/9 włączone')
    isBroken = true
    await ui.press({ key: 'filter-off' })
    const said = readOf(await ui.drawn())
    expect(['RelAI Mods', '⚠ Kokpit nie narysował listy: ', 'stan niedostępny', 'komendą /relai-mods'].filter((x) => !said.includes(x))).toEqual([])
    await ui.unmount()
    isBroken = false
    const again = await $.ui.mount({ ...pane(60), surface: 'desktop' })
    expect(readOf(await again.drawn())).not.toContain('⚠ Kokpit')
    expect(buttonsOf(await again.drawn())).toContain('filter-all')
    await again.unmount()
  })

  test('the decision card: the facts stand before Tak and Nie; Nie asks nothing, Tak asks the CLI for this project', async ($, on) => {
    const w = world(on)
    const ui = await open($, 'desktop')
    await ui.press({ key: 'scope-flip' })
    // The order of the elements, not of the words: "Tak" and "Nie" are letters of other words too
    const all = walk(await ui.drawn())
    const placeOf = (key: string): number => all.findIndex((n) => String((n as { key?: unknown }).key ?? n.props?.key ?? '') === key)
    const facts = all.flatMap((n, i) => (n.type === 'Text' && /^(Plik: |.*relai → true)/.test(readOf(n)) ? [i] : []))
    expect(facts.length).toBeGreaterThan(0)
    expect(placeOf('scope-yes')).toBeGreaterThan(0)
    expect([...facts, placeOf('scope-yes'), placeOf('scope-no')]).toEqual([...facts, placeOf('scope-yes'), placeOf('scope-no')].sort((a, b) => a - b))
    expect(w.calls).toEqual([])
    await ui.press({ key: 'scope-no' })
    expect([buttonsOf(await ui.drawn()).includes('scope-yes'), w.calls]).toEqual([false, []])
    await ui.press({ key: 'scope-flip' })
    await ui.press({ key: 'scope-yes' })
    await until(() => w.calls.length > 0)
    expect(w.calls[0]).toEqual(['claude', 'plugin', 'enable', 'relai@relai', '--scope', 'local'])
    await ui.unmount()
  })

  test('nothing leaves the pane at 31, 46, 60 and 94 columns, in any state', async ($, on) => {
    world(on)
    if (!(await holdsHere($, on, 'relai-mods'))) return // words: narrow.test.ts measures them
    for (const columns of [31, 46, 60, 94]) {
      const room = columns * PX_PER_COLUMN
      for (const s of await statesOf($, 'desktop', columns)) {
        expect([columns, s.name, needsPx(s.tree) <= room ? 'fits' : `${needsPx(s.tree)} > ${room}`]).toEqual([columns, s.name, 'fits'])
      }
    }
  })

  test('the model of the width sees a row that is too wide (positive control)', () => {
    const svg = (width: number) => ({ type: 'Svg', props: { width, source: '' } })
    expect(needsPx({ type: 'Box', props: { flexDirection: 'row' }, children: [svg(200), svg(60)] })).toBe(260)
    expect(needsPx({ type: 'Box', props: { flexDirection: 'column' }, children: [svg(200), svg(60)] })).toBe(200)
  })

  test('an engine without the light under the pointer gets the same drawing without it; 2.1.340', async ($, on) => {
    world(on, { version: '2.1.340' })
    const ui = await open($, 'desktop')
    const tree = await ui.drawn()
    expect(walk(tree).some((n) => n.hover !== undefined || n.props?.hover !== undefined)).toBe(false)
    expect(readOf(tree)).toContain('relai-cache-keeper')
    await ui.unmount()
  })
})

describe('the heaviest data', () => {
  // This machine on 2026-12-24: 114 installs, 97 of them RelAI switched on in other projects, and 18 hooks
  const many = (n: number) => Array.from({ length: n }, (_, i) => `${i % 2 ? 'relai-dodatek' : 'plugin-o-dlugiej-nazwie'}-${i}`)
  const picksOf = (tree: unknown) => buttonsOf(tree).filter((k) => k.startsWith('pick-'))

  test('the page of a group: all of a short list, a share of a long one, never past the end', () => {
    expect(pageOf(12, ROWS_DRAWN, 3, 4)).toEqual({ from: 0, to: 12, page: 0, last: 0 })
    expect(pageOf(40, 100, 3, 1)).toEqual({ from: 10, to: 20, page: 1, last: 3 })
    expect(pageOf(41, 41, 1, 9)).toEqual({ from: 30, to: 41, page: 1, last: 1 })
    expect(pageOf(0, 100, 0, 0)).toEqual({ from: 0, to: 0, page: 0, last: 0 })
  })

  test('135 rows with everything open: drawn, inside the three budgets, every row a turn of the page away', { timeoutMs: 20_000 }, async ($, on) => {
    const names = [...NAMES, ...many(124)]
    const w = world(on, { names })
    if (!(await holdsHere($, on, 'relai-mods'))) return

    const ui = await open($, 'desktop', 94)
    await ui.press({ key: `flip-row-${FILETREE}` })
    w.isFailing = true
    await ui.press({ key: `flip-row-${FILETREE}` })
    for (const k of ['reload', 'scope-flip', `pick-${FILETREE}`]) await ui.press({ key: k })
    const heavy = await ui.drawn()
    expect(isTrail(heavy)).toBe(true)
    expect(buttonsOf(heavy)).toContain('scope-yes')
    expect(readOf(heavy)).toContain('Błąd CLI')
    const seen = new Set<string>()
    for (const kind of ['mod', 'plugin', 'hook']) {
      for (;;) {
        const tree = await ui.drawn()
        const b = budgetOf(tree)
        expect([b.svg < 131_072, b.chars <= TREE_CHARS, b.weight <= DRAW_LIMIT, b]).toEqual([true, true, true, b])
        picksOf(tree).forEach((k) => seen.add(k))
        if (!buttonsOf(tree).includes(`page-${kind}-down`)) break
        await ui.press({ key: `page-${kind}-down` })
      }
    }
    expect(names.filter((n) => !seen.has(`pick-plugin-${n}@relai-user-`))).toEqual([])
    expect(seen.size).toBe(135) // 132, the other project's one, two hooks
    // Another search is another list: it opens on its first page
    await ui.input({ key: 'query', text: 'relai-dodatek' })
    expect(readOf(await ui.drawn())).toContain('Następne: 31–60 z 62')
    await ui.press({ key: 'page-mod-down' })
    expect(readOf(await ui.drawn())).toContain('Poprzednie: 1–30 z 62')
    await ui.unmount()
  })

  for (const columns of [31, 94]) {
    test(`thirty rows on one page, then an error of the CLI under every one, at ${columns} columns: all there, inside the budgets`, async ($, on) => {
      const names = many(2 * ROWS_DRAWN)
      const refused = Object.fromEntries(names.map((n) => [`plugin-${n}@relai-user-`, `Błąd CLI (kod 1): ${n}: ${'plugin not found in any marketplace '.repeat(4)}`]))
      let isRefused = false
      // Thirty presses would redraw the pane sixty times: the errors come from the state instead
      on('state.get', ($, e, next) => (isRefused && (e as { key?: string }).key === 'errors' ? { value: { value: refused, version: 1 } } as never : next(e)))
      world(on, { names })
      const ui = await open($, 'desktop', columns)
      await ui.input({ key: 'query', text: 'relai-dodatek' })
      for (const isErr of [false, true]) {
        isRefused = isErr
        if (isErr) await ui.press({ key: 'filter-mod' })
        const tree = await ui.drawn()
        const said = readOf(tree)
        const rows = picksOf(tree)
        const b = budgetOf(tree)
        expect([isErr, rows.length, rows.filter((k) => !said.includes(k.slice('pick-plugin-'.length).split('@')[0] ?? '?')), timesIn(tree, 'Błąd CLI')]).toEqual([isErr, ROWS_DRAWN, [], isErr ? ROWS_DRAWN : 0])
        expect([isErr, b.svg < 131_072, b.chars <= TREE_CHARS, b.weight <= DRAW_LIMIT, b]).toEqual([isErr, true, true, true, b])
      }
      await ui.unmount()
    })
  }
})
