import { describe, expect, test } from 'claude-code/testing'
import type { TestBody } from 'claude-code/testing'
import { ROWS_DRAWN, pageOf } from './cockpit'
import { DRAW_LIMIT, TREE_CHARS } from './trail-how'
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

type World = { calls: string[][], disk: Record<string, string>, isFailing: boolean }

function world(on: On, o: { names?: readonly string[], version?: string } = {}): World {
  const names = o.names ?? NAMES
  const w: World = {
    calls: [], isFailing: false,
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
  on('process.run', ($, e) => {
    const argv = [...e.argv]
    if (argv[1] !== '--version') w.calls.push(argv)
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

async function open($: Engine, surface: Surface, columns = 60) {
  await $.session.start({ cwd: CWD, surface, isInteractive: true })
  return $.ui.mount({ ...pane(columns), surface })
}
type Ui = Awaited<ReturnType<typeof open>>
/** Whether the tree is the drawn one: 2.1.295 refuses a drawing in a button and stays with words (`holdsHere`). */
const isTrail = (tree: unknown) => walk(tree).some((n) => String((n as { key?: unknown }).key ?? n.props?.key ?? '').startsWith('list-'))

const FILETREE = 'plugin-filetree@relai-user-'
const SELF = 'plugin-relai-mods@relai-user-'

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

  test('135 rows with everything open: drawn, inside the three budgets, every row a turn of the page away', async ($, on) => {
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
})
