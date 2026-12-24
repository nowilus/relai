import { wordsOf } from './drawn-fixture'
import { describe, expect, mock, test, type TestBody } from 'claude-code/testing'
import type { On, RenderNode } from 'claude-code'
import { FORMS } from './core/commands.mjs'
import { CHIP_KEY, KEY } from './core/theme.mjs'
import { orderRelai } from './bar-card'
import { pressCommand } from './commands-fixture'

describe('the band order (E10, Aneks E.10)', () => {
  const row = (plugin: string) => ({ plugin, tree: { type: 'Box', props: { key: plugin } } })
  test('RelAI bars always plan, progress, cache — in the places RelAI rows held; other plugins stay put', () => {
    const rows = [row('relai-cache-keeper'), row('other'), row('relai-panel'), row('relai-progress')]
    expect(orderRelai(rows).map((r) => r.plugin)).toEqual(['relai-panel', 'other', 'relai-progress', 'relai-cache-keeper'])
    // the same rows, never new ones or copies: the engine compares a rewrite by value
    expect(orderRelai(rows).every((r) => rows.includes(r))).toBe(true)
    expect(orderRelai(orderRelai(rows))).toEqual(orderRelai(rows))
  })

  // Live 2026-12-23: the app parts the rows it stacks by a hairline of its own, so the path is what parts them
  const arranged = async ($: Engine, on: On, surface: 'terminal' | 'desktop', plugins: string[]) => {
    const parts: string[][] = []
    world(on)
    on('ui.render', { component: 'AbovePromptList' }, ($, e) => {
      const names = ((e.props as { rows?: { plugin: string }[] }).rows ?? []).map((r) => r.plugin)
      parts.push(names)
      const { Box, Text } = $.ui.resolve(e)
      return Box({ key: `part-${names[0]}`, children: [Text({ children: [names.join(' ')] })] })
    })
    await start($)
    const ui = await $.ui.mount({ plugin: 'relai-panel', surface, component: 'AbovePromptList', props: { rows: plugins.map((plugin) => ({ plugin, key: plugin })), hasSurvey: false, isCollapsed: false, isWorking: false, maxRows: 10, bodyColumns: 140, scroll: { offset: 0, bodyRows: 9 }, view: {} } } as never)
    const drawn = await ui.drawn()
    const seen = [...JSON.stringify(drawn).matchAll(/"key":"(part-[\w-]+|rule-\d)"/g)].map((m) => m[1])
    await ui.unmount()
    return { parts, seen }
  }
  test('a path between each two RelAI bars, none above the first, under the last or beside another plugin', async ($, on) => {
    const { parts, seen } = await arranged($, on, 'desktop', ['relai-cache-keeper', 'relai-panel', 'relai-progress', 'other', 'another'])
    expect(parts).toEqual([['relai-panel'], ['relai-progress'], ['relai-cache-keeper', 'other', 'another']])
    expect(seen).toEqual(['part-relai-panel', 'rule-1', 'part-relai-progress', 'rule-2', 'part-relai-cache-keeper'])
  })
  test('no agents: one path, between the plan and the cache', async ($, on) => {
    expect((await arranged($, on, 'desktop', ['relai-panel', 'relai-cache-keeper'])).seen).toEqual(['part-relai-panel', 'rule-1', 'part-relai-cache-keeper'])
  })
  test('one RelAI bar, or a terminal: the rows go on whole and in order, with no path', async ($, on) => {
    expect((await arranged($, on, 'terminal', ['relai-cache-keeper', 'other', 'relai-panel'])).parts).toEqual([['relai-panel', 'other', 'relai-cache-keeper']])
  })
})

// The plan bar of brief v2 (docs/zasoby/PANEL_RELAI/STYL_PASKOW_CLAUDE.md §1–§2, AUDYT_MODOW Z1):
// one calm row, and a second row only while a confirmation card waits for "Tak". The bar shows
// the pane's own card (R4, D-35): its "Tak" and "Nie" go the same way as the pane's, so the proof
// is the effect — what reached the engine stubs beneath the plugin.

type Engine = Parameters<TestBody>[0]

const CWD = 'C:/proj'
const STAGE_NAME = 'Decyzje z karty potwierdzenia nad promptem i w panelu bocznym'
const STATUS = [
  '# STATUS — plan PANEL_X', '',
  '[PLAN.html](PLAN.html) · **ZAAKCEPTOWANY 2026-10-08** · model wykonawczy: Opus, w Claude Code', '',
  '| Etap | Nazwa | Status | Prompt | Uwagi |', '|---|---|---|---|---|',
  '| E1 | Szkielet | ZREALIZOWANY 2026-10-08 | [PROMPT_ETAP_1.md](PROMPT_ETAP_1.md) | |',
  `| E2 | ${STAGE_NAME} | GOTOWY DO STARTU | [PROMPT_ETAP_2.md](PROMPT_ETAP_2.md) | |`,
  '| E3 | Koszty | OCZEKUJE | — | |',
].join('\n')
const PROMPT = ['# PROMPT_ETAP_2', '', '## Zakres etapu', '', '**Katalog roboczy tego etapu: `.claude/relai/work/PANEL_X/E2/`.**', '',
  '## Weryfikacja', '', '- [ ] a', '- [ ] b', '', '## Na koniec', '', '- [ ] nie liczy się'].join('\n')

const FILES: Record<string, string> = {
  [`${CWD}/docs/USTAWIENIA.md`]: '# USTAWIENIA\n\nWersja RelAI: 2.7.1 · zainicjowano: 2026-08-07\n',
  [`${CWD}/CLAUDE.md`]: '# CLAUDE\n\nAktywny plan: [PANEL_X](docs/plany/PANEL_X/STATUS.md) — w toku.\n',
  [`${CWD}/docs/plany/PANEL_X/STATUS.md`]: STATUS,
  [`${CWD}/docs/plany/PANEL_X/PROMPT_ETAP_2.md`]: PROMPT,
}

type Calls = { commands: { command: string, args: string }[], prompts: string[], opens: string[], processes: string[][] }

function world(on: On, files: Record<string, string> = FILES, beneath = 'engine'): Calls {
  const calls: Calls = { commands: [], prompts: [], opens: [], processes: [] }
  const disk: Record<string, string> = { ...files }
  const key = (path: string) => path.replace(/\\/g, '/')
  mock.clock(on, { now: new Date(2026, 9, 10, 12, 0).getTime() })
  mock.store(on, {})
  on('session.start', ($, e) => ({ cwd: e.cwd }))
  on('session.cwd', () => ({ value: CWD }))
  on('session.id', () => ({ value: 'session-1' }))
  on('session.model', () => ({ value: 'claude-opus-5-5' }))
  on('fs.exists', ($, e) => ({ value: key(e.path) in disk || Object.keys(disk).some((p) => p.startsWith(key(e.path) + '/')) }))
  on('fs.read', ($, e) => (key(e.path) in disk ? { value: disk[key(e.path)] ?? '' } : { deny: 'ENOENT ' + e.path }))
  on('fs.write', ($, e) => { disk[key(e.path)] = e.text; return { value: undefined } })
  // The folders under a path, from the files on the disk: the pane's choice reads docs/plany/
  on('fs.list', ($, e) => {
    const dir = key(e.path ?? '') + '/'
    const names = new Map<string, 'file' | 'dir'>()
    for (const p of Object.keys(disk).filter((x) => x.startsWith(dir))) {
      const rest = p.slice(dir.length)
      const cut = rest.indexOf('/')
      names.set(cut < 0 ? rest : rest.slice(0, cut), cut < 0 ? 'file' : 'dir')
    }
    return { value: [...names].map(([name, kind]) => ({ name, kind, size: 1, mtimeMs: 0, isLink: false })) }
  })
  on('command.list', () => ({ value: FORMS.map((f) => ({ name: 'relai:' + f.command, description: 'opis', source: 'plugin' as const })) }))
  on('session.usage', () => ({ value: { startedAt: 0, context: { tokens: 1000 } as never, rateLimits: [], cost: { usd: 3.5 } } }))
  on('command.run', ($, e) => { calls.commands.push({ command: e.command, args: e.args }); return { text: 'ok' } })
  on('prompt.submit', ($, e) => { calls.prompts.push(e.text); return { text: e.text } })
  on('ui.open', ($, e) => { calls.opens.push(e.id); return { value: { isPlaced: true as const } } })
  // NOWA_SESJA: a Windows host without the app's start_session; what the new-session step runs
  on('env.get', ($, e) => ({ value: e.name === 'OS' ? 'Windows_NT' : undefined }))
  on('tool.list', () => ({ value: [] }))
  on('process.run', ($, e) => { if (e.argv[0] !== 'git') calls.processes.push([...e.argv]); return { value: { exitCode: 0, stdout: '', stderr: '', isStdoutTruncated: false, isStderrTruncated: false } as never } })
  // The engine's own band beneath the plugin: what it draws must stay
  on('ui.render', { component: 'AbovePrompt' }, ($, e) => {
    const { Box, Text } = $.ui.resolve(e)
    return Box({ key: beneath, children: [Text({ children: [beneath] })] })
  })
  return calls
}

const bar = (bodyColumns = 140) => ({
  component: 'AbovePrompt' as const,
  props: { hasSurvey: false, isWorking: false, maxRows: 10, bodyColumns, scroll: { offset: 0, bodyRows: 9 }, view: {} },
})
// The band's arrangement (2.1.323+): the harness renders every row itself (ours, then the stub
// beneath) and hands them to AbovePromptList, as the engine does live (Aneks E.10)
async function arrange($: { ui: { mount: (o: never) => Promise<{ unmount: () => Promise<void> }> } }, surface: 'terminal' | 'desktop') {
  const ui = await $.ui.mount({ plugin: 'relai-panel', surface, component: 'AbovePromptList', props: { rows: [], hasSurvey: false, isCollapsed: false, isWorking: false, maxRows: 10, bodyColumns: 140, scroll: { offset: 0, bodyRows: 9 }, view: {} } } as never)
  await ui.unmount()
}
const pane = {
  component: 'Pane' as const, requestId: 'relai-panel',
  props: { title: 'RelAI', isFocused: true, bodyColumns: 100, placement: 'dock' as const, scroll: { offset: 0, bodyRows: 60 }, view: {} },
}

async function start($: Engine) {
  await $.session.start({ cwd: CWD, surface: 'terminal', isInteractive: true })
}

// The stage card, prepared in the pane exactly as a person does (E5): nothing is sent by it.
// The chat as picked in the form: /clear by default here (the bar's tests of E5), a new session
// in the tests of NOWA_SESJA
async function prepareStage($: Engine, chat: 'fresh' | 'new' = 'fresh') {
  await $.command.run({ command: 'relai-panel' })
  const ui = await $.ui.mount({ plugin: 'relai-panel', surface: 'desktop', ...pane })
  await pressCommand(ui, 'relai-stage')
  await ui.select({ key: 'f-chat', value: chat })
  await ui.press({ key: 'prepare' })
  return ui
}

const sent = (calls: Calls) => calls.commands.filter((c) => c.command !== 'relai-panel')

const textOf = (node: RenderNode | undefined): string => !node ? '' : typeof node === 'string' ? node
  : ((node as { children?: RenderNode[] }).children ?? []).map(textOf).join('')

/** CSS px a column takes in the app (live 2026-12-23). */
const PX_PER_COLUMN = 7.5
// The narrowest the tree can be drawn, in columns — the instrument of theme.test.ts, and a drawing by its own width
function minWidth(node: RenderNode): number {
  if (typeof node === 'string') return Math.max(0, ...node.split(/\s+/).map((w) => w.length))
  const p = (node.props ?? {}) as Record<string, unknown>
  if (node.type === 'Svg') return Number(p.width ?? 0) / PX_PER_COLUMN
  if (node.type === 'Button') return p.plain ? Math.max(0, ...((node as { children?: RenderNode[] }).children ?? []).map(minWidth)) : String(p.label ?? '').length + 4
  if (node.type === 'Text') return p.wrap && String(p.wrap).startsWith('truncate') ? 1 : minWidth(textOf(node))
  if (node.type !== 'Box') return 0
  const kids = ((node as { children?: RenderNode[] }).children ?? []).filter((k) => typeof k !== 'string' || k.trim())
  const widths = kids.map(minWidth)
  const isRow = p.flexDirection === 'row' && p.flexWrap !== 'wrap'
  const gap = Number(p.columnGap ?? p.gap ?? 0)
  const inner = isRow ? widths.reduce((a, b) => a + b, 0) + gap * Math.max(0, kids.length - 1) : Math.max(0, ...widths)
  const padX = Number(p.paddingLeft ?? p.paddingX ?? p.padding ?? 0) + Number(p.paddingRight ?? p.paddingX ?? p.padding ?? 0)
  return inner + padX + (p.borderStyle ? 2 / PX_PER_COLUMN : 0) // a line of one px a side, only on the desktop
}

describe('the plan bar, calm', () => {
  test('the terminal, one row: the plan and stage, its status, the stage name; on the right the stages closed', async ($, on) => {
    // A stage in progress asks for nothing; one that waits brings its button (next-row.test.ts, E8)
    world(on, { ...FILES, [`${CWD}/docs/plany/PANEL_X/STATUS.md`]: STATUS.replace('GOTOWY DO STARTU', 'W TOKU') })
    await start($)
    const ui = await $.ui.mount({ plugin: 'relai-panel', surface: 'terminal', ...bar() })
    const row = await ui.find({ key: 'plan' })
    expect(row?.text).toContain('PANEL_X · E2')
    expect(row?.text).toContain('w toku')
    expect(row?.text).toContain(STAGE_NAME)
    const props = row?.props as { flexDirection?: string, flexWrap?: string } | undefined
    expect(props?.flexDirection).toBe('row')
    expect(props?.flexWrap).toBeUndefined() // one row: the name truncates, nothing wraps under it
    expect(await ui.find({ key: 'band-confirm' })).toBeUndefined() // calm: no second row
    expect((await ui.find({ key: 'figure' }))?.text).toBe('1/3 etapów')
    expect((await ui.find({ key: 'label' }))?.text).toBe('plan')
    expect(textOf(await ui.find({ key: 'relai-band-frame' }))).not.toContain('$3.50')
    expect((await ui.findAll({ type: 'Button' })).map((b) => String(b.props.label))).toEqual(['Panel']) // at rest the way to the pane alone
    await ui.unmount()
  })

  test('the desktop: every stage a tile of the road, the one in progress in words; besides them "Panel" alone', async ($, on) => {
    world(on, { ...FILES, [`${CWD}/docs/plany/PANEL_X/STATUS.md`]: STATUS.replace('GOTOWY DO STARTU', 'W TOKU') })
    await start($)
    const ui = await $.ui.mount({ plugin: 'relai-panel', surface: 'desktop', ...bar() })
    expect(wordsOf(await ui.find({ key: 'plan-title' }))).toBe('1 z 3 PANEL_X')
    expect(wordsOf(await ui.find({ key: 'road' }))).toBe('E1 E2 E3')
    expect(wordsOf(await ui.find({ key: 'about-E2' }))).toContain(`E2 ${STAGE_NAME}`)
    const buttons = await ui.findAll({ type: 'Button' })
    expect(buttons.map((b) => String(b.props.label))).toEqual([expect.stringContaining('zamknięty'), expect.stringContaining('w toku'), expect.stringContaining('czeka'), 'Otwórz panel RelAI'])
    expect(await ui.find({ key: 'band-confirm' })).toBeUndefined()
    expect(wordsOf(await ui.drawn())).not.toContain('$3.50')
    await ui.unmount()
  })
})

// USPRAWNIENIA_PANELU E4 (U11): the way to the pane stands on the bar at any width and in any state
describe('the plan bar, "Panel"', () => {
  const NO_PLAN = { ...FILES, [`${CWD}/CLAUDE.md`]: '# CLAUDE\n' }
  for (const [state, files] of [['a stage that waits', FILES], ['no active plan', NO_PLAN], ['the work not chosen', null]] as const) {
    test(`${state}: one at every width, inside the bar; the press opens the pane`, async ($, on) => {
      const calls = world(on, files ?? ASKING)
      await start($)
      const wrong: string[] = []
      for (const surface of ['terminal', 'desktop'] as const) for (const columns of [31, 40, 46, 54, 60, 67, 90, 140]) {
        const ui = await $.ui.mount({ plugin: 'relai-panel', surface, ...bar(columns) })
        const count = (await ui.findAll({ key: 'band-pane' })).length
        const width = minWidth(await ui.drawn())
        // A wider tree would be cut by the window (every state and width of the drawn bar: plan-bar-width.test.ts)
        if (count !== 1 || width > columns) wrong.push(`${surface} ${columns}: ${count} buttons, ${width} wide`)
        await ui.unmount()
      }
      expect(wrong).toEqual([])
      const ui = await $.ui.mount({ plugin: 'relai-panel', surface: 'desktop', ...bar(60) })
      const before = calls.opens.length
      await ui.press({ key: 'band-pane' })
      expect(calls.opens.slice(before)).toEqual(['relai-panel'])
      expect(sent(calls)).toEqual([])
      await ui.unmount()
    })
  }
})

test('"Panel" stands on the bar beside a waiting card too, at every width', async ($, on) => {
  world(on)
  await start($)
  const paneUi = await prepareStage($)
  const counts: string[] = []
  for (const surface of ['terminal', 'desktop'] as const) for (const columns of [31, 46, 60, 90, 140]) {
    const ui = await $.ui.mount({ plugin: 'relai-panel', surface, ...bar(columns) })
    counts.push(`${surface} ${columns}: ${(await ui.findAll({ key: 'band-yes' })).length} ${(await ui.findAll({ key: 'band-pane' })).length}`)
    await ui.unmount()
  }
  await paneUi.unmount()
  expect(counts.filter((c) => !c.endsWith(': 1 1'))).toEqual([])
})

describe('the plan bar, a card waiting for "Tak"', () => {
  test('the second row shows the card while it waits and sends nothing by itself', async ($, on) => {
    const calls = world(on)
    await start($)
    await prepareStage($)
    for (const surface of ['terminal', 'desktop'] as const) {
      const ui = await $.ui.mount({ plugin: 'relai-panel', surface, ...bar() })
      const row = await ui.find({ key: 'band-confirm' })
      expect(wordsOf(row)).toContain('Start etapu E2')
      expect(wordsOf(row)).toContain('nic nie idzie do czatu bez „Tak”')
      expect((await ui.find({ key: 'band-yes' }))?.text).toBe('Tak')
      expect((await ui.find({ key: 'band-no' }))?.text).toBe('Nie')
      // The words in the state's own tone: a theme key in the terminal, a drawing for both looks on the desktop
      const chip = JSON.stringify(await ui.find({ key: 'band-chip' }))
      expect(chip).not.toContain('backgroundColor')
      if (surface === 'terminal') expect(chip).toContain(`"color":"${CHIP_KEY.warn}"`)
      else expect(chip).toMatch(/var\(--run\)|"color":"warning"/) // drawn, or in words in an older app
      expect(wordsOf(await ui.find({ key: 'relai-band-frame' }))).toContain('PANEL_X') // the plan stays
      await ui.unmount()
    }
    expect(sent(calls)).toEqual([])
  })

  test('"Nie" on the bar sends nothing and the row is gone, in the pane too', async ($, on) => {
    const calls = world(on)
    await start($)
    const paneUi = await prepareStage($)
    const ui = await $.ui.mount({ plugin: 'relai-panel', surface: 'desktop', ...bar() })
    expect(await ui.find({ key: 'band-confirm' })).toBeDefined() // positive control
    await ui.press({ key: 'band-no' })
    expect(await ui.find({ key: 'band-confirm' })).toBeUndefined()
    expect(await paneUi.find({ key: 'confirm-card' })).toBeUndefined()
    expect(sent(calls)).toEqual([])
    expect(calls.prompts).toEqual([])
    await ui.unmount()
    await paneUi.unmount()
  })

  test('"Tak" on the bar runs the card\'s steps as the pane does: /clear, then the stage with its consent', async ($, on) => {
    const calls = world(on)
    await start($)
    const paneUi = await prepareStage($)
    const ui = await $.ui.mount({ plugin: 'relai-panel', surface: 'terminal', ...bar() })
    expect(sent(calls)).toEqual([]) // positive control of the order below: nothing before "Tak"
    await ui.press({ key: 'band-yes' })
    const out = sent(calls)
    expect(out.map((c) => c.command)).toEqual(['clear', 'relai:relai-stage'])
    expect(out[1]?.args).toMatch(/^PANEL_X E2 --zgoda-panelu karta-[a-z0-9]+-[a-z0-9]+$/)
    expect(await ui.find({ key: 'band-confirm' })).toBeUndefined()
    expect(await paneUi.find({ key: 'confirm-card' })).toBeUndefined()
    await ui.unmount()
    await paneUi.unmount()
  })

  test('"Tak" on the bar with a new session goes the pane\'s way: the link opened, nothing sent to this chat', async ($, on) => {
    const calls = world(on)
    await start($)
    const paneUi = await prepareStage($, 'new')
    const ui = await $.ui.mount({ plugin: 'relai-panel', surface: 'desktop', ...bar() })
    expect(calls.processes).toEqual([]) // positive control: nothing opened before "Tak"
    await ui.press({ key: 'band-yes' })
    expect(sent(calls)).toEqual([])
    expect(calls.processes.map((a) => a.slice(0, 2))).toEqual([['rundll32', 'url.dll,FileProtocolHandler']])
    expect(new URL(String(calls.processes[0]?.[2])).searchParams.get('q')).toBe('/relai:relai-stage PANEL_X E2')
    expect(await ui.find({ key: 'band-confirm' })).toBeUndefined()
    await ui.unmount()
    await paneUi.unmount()
  })

  test('a card kept in $.state from before a reload: "Tak" on the bar finds the command\'s name with the pane never opened', async ($, on) => {
    let injected: unknown = {
      id: 'karta-po-przeladowaniu', title: 'Przegląd projektu', facts: [], question: 'Uruchomić?', second: null,
      actions: [{ kind: 'command', command: 'relai-audit', args: '' }], state: 'open', fetch: null,
    }
    const isConfirm = (e: unknown) => (e as { plugin?: string }).plugin === 'relai-panel' && (e as { key?: string }).key === 'confirm'
    // The test holds the card itself, value and version: the store beneath never held the planted one
    let version = 1
    on('state.get', ($, e, next) => (isConfirm(e) ? { value: { value: injected, version } } as never : next(e)))
    on('state.set', ($, e, next) => {
      if (!isConfirm(e)) return next(e)
      injected = (e as { value?: unknown }).value
      version += 1
      return { value: { isSet: true, version } } as never
    })
    const calls = world(on)
    await start($)
    const ui = await $.ui.mount({ plugin: 'relai-panel', surface: 'desktop', ...bar() })
    expect(wordsOf(await ui.find({ key: 'band-confirm' }))).toContain('Przegląd projektu')
    await ui.press({ key: 'band-yes' })
    expect(sent(calls)).toEqual([{ command: 'relai:relai-audit', args: '' }])
    await ui.unmount()
  })

  test('nothing is wider than 40 columns, calm and with the card waiting, on terminal and desktop', async ($, on) => {
    world(on)
    await start($)
    const widths: string[] = []
    for (const surface of ['terminal', 'desktop'] as const) {
      const ui = await $.ui.mount({ plugin: 'relai-panel', surface, ...bar(40) })
      widths.push(`${surface} calm: ${minWidth(await ui.drawn())}`)
      await ui.unmount()
    }
    const paneUi = await prepareStage($)
    for (const surface of ['terminal', 'desktop'] as const) {
      const ui = await $.ui.mount({ plugin: 'relai-panel', surface, ...bar(40) })
      expect(await ui.find({ key: 'band-confirm' })).toBeDefined()
      widths.push(`${surface} card: ${minWidth(await ui.drawn())}`)
      await ui.unmount()
    }
    await paneUi.unmount()
    expect(widths.length).toBe(4)
    expect(widths.filter((w) => Number(w.split(': ')[1]) > 40)).toEqual([])
  })
})

// AUDYT_MODOW Z13 (Aneks B, decided 2026-10-11: always the button): a session with no work chosen
// while the active plan runs in another tool gets a second row on the plan bar — the sentence on an
// info chip and a native "Wybierz pracę…" that opens the pane on "Teraz" with the choice unfolded.
// The row goes when the work is chosen; a card waiting for "Tak" keeps the one second row.
const IN_CODEX = STATUS.replace('model wykonawczy: Opus, w Claude Code', 'model wykonawczy etapów: **gpt-6.1-sol w Codeksie**')
// A second plan run in Claude Code: the work this session can pick in the pane (2026-10-25 — the
// list offers open Claude Code plans only, so the Codex plan itself is not on it)
const ASKING: Record<string, string> = { ...FILES, [`${CWD}/docs/plany/PANEL_X/STATUS.md`]: IN_CODEX, [`${CWD}/docs/plany/KOD_X/STATUS.md`]: STATUS.replace(/PANEL_X/g, 'KOD_X') }
const FOCUS_FILE = `${CWD}/.claude/relai/fokus/session-1.json`

type Writes = { unfolded: Record<string, boolean>[], view: string[] }

// What the panel wrote to $.state, recorded on its way to the store (registered before world)
function stateWrites(on: On): Writes {
  const w: Writes = { unfolded: [], view: [] }
  on('state.set', ($, e, next) => {
    const x = e as { plugin?: string, key?: string, value?: unknown }
    if (x.plugin === 'relai-panel' && x.key === 'unfolded') w.unfolded.push(x.value as Record<string, boolean>)
    if (x.plugin === 'relai-panel' && x.key === 'view') w.view.push(String(x.value))
    return next(e)
  })
  return w
}

describe('the plan bar, the session\'s work not chosen (Z13)', () => {
  test('a second row: the sentence on an info chip and "Wybierz pracę…"; the first row stays one line', async ($, on) => {
    world(on, ASKING)
    await start($)
    for (const surface of ['terminal', 'desktop'] as const) {
      const ui = await $.ui.mount({ plugin: 'relai-panel', surface, ...bar() })
      const row = await ui.find({ key: 'band-focus' })
      expect(wordsOf(row)).toContain('ta sesja: praca nie wybrana')
      expect(wordsOf(row)).not.toContain('Zmień')
      const chip = JSON.stringify(await ui.find({ key: 'band-focus-chip' }))
      expect(chip).not.toContain('backgroundColor')
      if (surface === 'terminal') expect(chip).toContain(`"color":"${CHIP_KEY.info}"`)
      const pick = await ui.find({ key: 'band-pick' })
      expect(pick?.type).toBe('Button')
      expect(pick?.text).toMatch(/^Wybierz pracę/)
      if (surface === 'terminal') expect((row?.props as { flexWrap?: string } | undefined)?.flexWrap).toBe('wrap')
      expect(wordsOf(await ui.find({ key: 'relai-band-frame' }))).toContain('aktywny plan: PANEL_X (Codex)')
      await ui.unmount()
    }
  })

  test('"Wybierz pracę…" opens the pane once, on "Teraz" with the choice unfolded', async ($, on) => {
    const writes = stateWrites(on)
    const calls = world(on, ASKING)
    await start($)
    const ui = await $.ui.mount({ plugin: 'relai-panel', surface: 'desktop', ...bar() })
    expect(calls.opens).toEqual([]) // positive control: nothing opened before the press
    await ui.press({ key: 'band-pick' })
    expect(calls.opens).toEqual(['relai-panel'])
    expect(writes.unfolded.at(-1)?.['now:focus']).toBe(true)
    expect(writes.view.at(-1)).toBe('now')
    const paneUi = await $.ui.mount({ plugin: 'relai-panel', surface: 'desktop', ...pane })
    expect(await paneUi.find({ key: 'now-focus-list' })).toBeDefined()
    expect(sent(calls)).toEqual([]) // it opens the pane and chooses nothing by itself
    await paneUi.unmount()
    await ui.unmount()
  })

  test('the work chosen in the pane: the bar shows that plan and asks no more', async ($, on) => {
    world(on, ASKING)
    await start($)
    const ui = await $.ui.mount({ plugin: 'relai-panel', surface: 'desktop', ...bar() })
    await ui.press({ key: 'band-pick' })
    const paneUi = await $.ui.mount({ plugin: 'relai-panel', surface: 'desktop', ...pane })
    await paneUi.press({ key: 'focus-plan:KOD_X:E2' })
    await paneUi.unmount()
    await ui.unmount()
    const again = await $.ui.mount({ plugin: 'relai-panel', surface: 'desktop', ...bar() })
    expect(await again.find({ key: 'band-focus' })).toBeUndefined()
    expect(await again.find({ key: 'band-pick' })).toBeUndefined()
    expect(wordsOf(await again.find({ key: 'relai-band-frame' }))).toMatch(/KOD_X.*E2/)
    await again.unmount()
  })

  test('a focus set from the start: no button, no second row', async ($, on) => {
    const focus = JSON.stringify({ kind: 'plan', plan: 'PANEL_X', stage: 'E2', source: 'manual', at: 1 })
    world(on, { ...ASKING, [FOCUS_FILE]: focus })
    await start($)
    for (const surface of ['terminal', 'desktop'] as const) {
      const ui = await $.ui.mount({ plugin: 'relai-panel', surface, ...bar() })
      expect(wordsOf(await ui.find({ key: 'relai-band-frame' }))).toContain('PANEL_X')
      expect(await ui.find({ key: 'band-focus' })).toBeUndefined()
      expect(await ui.find({ key: 'band-pick' })).toBeUndefined()
      await ui.unmount()
    }
  })

  test('a card waiting while the work is not chosen: one second row, the card\'s', async ($, on) => {
    world(on, ASKING)
    await start($)
    await prepareStage($)
    for (const surface of ['terminal', 'desktop'] as const) {
      const ui = await $.ui.mount({ plugin: 'relai-panel', surface, ...bar() })
      expect(await ui.find({ key: 'band-confirm' })).toBeDefined()
      expect(await ui.find({ key: 'band-focus' })).toBeUndefined()
      expect(await ui.find({ key: 'band-pick' })).toBeUndefined()
      // The sentence is not lost while the card holds the row: the first row says it
      expect(wordsOf(await ui.find({ key: 'relai-band-frame' }))).toContain('ta sesja: praca nie wybrana')
      await ui.unmount()
    }
  })

  test('nothing is wider than 40 columns with the work not chosen, on terminal and desktop', async ($, on) => {
    world(on, ASKING)
    await start($)
    const widths: string[] = []
    for (const surface of ['terminal', 'desktop'] as const) {
      const ui = await $.ui.mount({ plugin: 'relai-panel', surface, ...bar(40) })
      expect(await ui.find({ key: 'band-pick' })).toBeDefined() // the instrument measures the new row
      widths.push(`${surface} asking: ${minWidth(await ui.drawn())}`)
      await ui.unmount()
    }
    expect(widths.length).toBe(2)
    expect(widths.filter((w) => Number(w.split(': ')[1]) > 40)).toEqual([])
  })
})

// WYGLAD_PANELU E1 (Aneks B, P-042): the bar follows the app's appearance by itself — Box and Text
// in theme keys only, the Svg marks with a dark and a light palette — and fits a narrow split pane
describe('the bar in the tool\'s own colors (WYGLAD_PANELU E1)', () => {
  const HEX = /^#[0-9a-f]{3,8}$/i
  const kidsOf = (n: RenderNode): RenderNode[] => (typeof n === 'string' ? [] : (n as { children?: RenderNode[] }).children ?? [])
  const propsOf = (n: RenderNode): Record<string, unknown> => (typeof n === 'string' ? {} : (n as { props?: Record<string, unknown> }).props ?? {})
  // Every raw color a Box or a Text paints with; an Svg's markup is its own (its marks switch by CSS)
  const rawColors = (n: RenderNode): string[] => {
    if (typeof n === 'string') return []
    const own = n.type === 'Svg' ? [] : ['color', 'backgroundColor', 'borderColor'].map((k) => String(propsOf(n)[k] ?? '')).filter((v) => HEX.test(v))
    return [...own, ...kidsOf(n).flatMap(rawColors)]
  }
  const svgSources = (n: RenderNode): string[] => (typeof n === 'string' ? []
    : [...(n.type === 'Svg' ? [String(propsOf(n).source ?? '')] : []), ...kidsOf(n).flatMap(svgSources)])

  test('no raw color on a Box or a Text, every Svg with both palettes', async ($, on) => {
    world(on, FILES, 'relai-cache-card') // a RelAI bar beneath, so the rule is drawn too
    await start($)
    for (const surface of ['terminal', 'desktop'] as const) {
      await arrange($ as never, surface)
      const ui = await $.ui.mount({ plugin: 'relai-panel', surface, ...bar(140) })
      const drawn = await ui.drawn()
      expect(rawColors(drawn)).toEqual([])
      const sources = svgSources(drawn)
      if (surface === 'desktop') {
        expect(sources.length).toBeGreaterThan(4) // the rule under the bar, the stages, their card
        for (const s of sources) expect(s).toMatch(/@media \(prefers-color-scheme: ?light\)/)
      } else expect(sources).toEqual([])
      await ui.unmount()
    }
  })

  test('fits a narrow split pane, half a window and a full one (40, 70, 140 columns)', async ($, on) => {
    world(on)
    await start($)
    for (const columns of [40, 70, 140]) {
      for (const surface of ['terminal', 'desktop'] as const) {
        const ui = await $.ui.mount({ plugin: 'relai-panel', surface, ...bar(columns) })
        expect(minWidth(await ui.drawn())).toBeLessThanOrEqual(columns)
        await ui.unmount()
      }
    }
  })
})
