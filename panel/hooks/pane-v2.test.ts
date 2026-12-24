import { describe, expect, mock, test, type TestBody } from 'claude-code/testing'
import type { On, RenderElement, RenderNode } from 'claude-code'
import { FORMS } from './core/commands.mjs'
import { NAMES, THEME } from './core/theme.mjs'
import { visible } from './skin'
import { stepRecord, serializeRecords, fileName } from './core/measure.mjs'
import { pct } from './fmt'
import { pressCommand, showCommand } from './commands-fixture'
import { drawnCells, tileSays, wordsOf } from './drawn-fixture'

// The side pane after brief v2 (AUDYT_MODOW Z2, docs/zasoby/PANEL_RELAI/STYL_PASKOW_CLAUDE.md
// §6, §7): the header with the tabs in one row, the "Teraz" bar with one main action, the
// commands as two cards and thirteen one-line rows with the form under its row, the costs with
// folded sections, and a `sent` line that does not outlive what it says.

type Engine = Parameters<TestBody>[0]

const CWD = 'C:/proj'
const NOW = new Date(2026, 9, 10, 12, 0).getTime()
const STATUS = [
  '# STATUS — plan PANEL_X', '',
  '[PLAN.html](PLAN.html) · **ZAAKCEPTOWANY 2026-10-08** · model wykonawczy: Opus, w Claude Code', '',
  '| Etap | Nazwa | Status | Prompt | Uwagi |', '|---|---|---|---|---|',
  '| E1 | Szkielet | ZREALIZOWANY 2026-10-08 | [PROMPT_ETAP_1.md](PROMPT_ETAP_1.md) | |',
  '| E2 | Decyzje | W TOKU | [PROMPT_ETAP_2.md](PROMPT_ETAP_2.md) | |',
].join('\n')
const PROMPT = ['# PROMPT_ETAP_2', '', '## Weryfikacja', '', '- [x] Rdzeń planu', '- [ ] Sonda mostka w gospodarzu', '- [ ] Testy'].join('\n')
const KOMENDY = [
  '## Komendy', '', '| Komenda | Co robi | Kiedy użyć |', '|---|---|---|',
  '| `/relai-backup` | pakuje cały projekt do jednego pliku ZIP | przed większą zmianą |',
  '| `/relai-tour` | oprowadza po projekcie | gdy wracasz po przerwie |', '',
  '## Frazy, które działają', '', '| Powiesz | Co się stanie |', '|---|---|',
  '| „kontynuujemy pracę" | RelAI odtwarza kontekst |', '| „sprawdź status" | krótki raport |', '',
].join('\n')
const FILES: Record<string, string> = {
  [`${CWD}/docs/USTAWIENIA.md`]: '# USTAWIENIA\n\nWersja RelAI: 2.7.1\n',
  [`${CWD}/CLAUDE.md`]: '# CLAUDE\n\nAktywny plan: [PANEL_X](docs/plany/PANEL_X/STATUS.md) — w toku.\n',
  [`${CWD}/docs/plany/PANEL_X/STATUS.md`]: STATUS,
  [`${CWD}/docs/plany/PANEL_X/PROMPT_ETAP_2.md`]: PROMPT,
  [`${CWD}/docs/KOMENDY.md`]: KOMENDY,
}
// /relai-adopt is not in this session: its row is dimmed
const COMMANDS = FORMS.map((f) => 'relai:' + f.command).filter((c) => c !== 'relai:relai-adopt')

type Calls = { commands: { command: string, args: string }[], reads: string[] }

function world(on: On, files: Record<string, string> = FILES, failing = '') {
  const calls: Calls = { commands: [], reads: [] }
  const disk: Record<string, string> = { ...files }
  const key = (path: string) => path.replace(/\\/g, '/')
  const clock = mock.clock(on, { now: NOW })
  mock.store(on, {})
  on('session.start', ($, e) => ({ cwd: e.cwd }))
  on('session.cwd', () => ({ value: CWD }))
  on('session.id', () => ({ value: 'session-1' }))
  on('session.model', () => ({ value: 'claude-opus-5-5' }))
  on('fs.exists', ($, e) => ({ value: key(e.path) in disk || Object.keys(disk).some((p) => p.startsWith(key(e.path) + '/')) }))
  on('fs.read', ($, e) => { calls.reads.push(key(e.path)); return key(e.path) in disk ? { value: disk[key(e.path)] ?? '' } : { deny: 'ENOENT ' + e.path } })
  on('fs.write', ($, e) => { disk[key(e.path)] = e.text; return { value: undefined } })
  on('fs.stat', ($, e) => (key(e.path) in disk ? { value: { kind: 'file' as const, size: (disk[key(e.path)] ?? '').length, mtimeMs: 1, isLink: false } } : { deny: 'ENOENT ' + e.path }))
  on('fs.list', ($, e) => {
    const dir = key(e.path ?? '') + '/'
    const names = new Map<string, 'file' | 'dir'>()
    for (const p of Object.keys(disk).filter((x) => x.startsWith(dir))) {
      const rest = p.slice(dir.length)
      const cut = rest.indexOf('/')
      names.set(cut < 0 ? rest : rest.slice(0, cut), cut < 0 ? 'file' : 'dir')
    }
    return { value: [...names].map(([name, kind]) => ({ name, kind, size: 1, mtimeMs: NOW, isLink: false })) }
  })
  on('process.run', () => ({ value: { exitCode: 0, stdout: '', stderr: '', isStdoutTruncated: false, isStderrTruncated: false } as never }))
  on('command.list', () => ({ value: COMMANDS.map((name) => ({ name, description: `opis ${name}`, source: 'plugin' as const })) }))
  on('session.usage', () => ({ value: { startedAt: NOW, context: { tokens: 1000 } as never, rateLimits: [], cost: { usd: 1 } } }))
  on('command.run', ($, e) => {
    if (failing && e.command === failing) throw new Error('surowy błąd silnika')
    calls.commands.push({ command: e.command, args: e.args })
    return { text: 'ok' }
  })
  on('prompt.submit', ($, e) => ({ text: e.text }))
  on('ui.open', () => ({ value: { isPlaced: true as const } }))
  return { calls, clock, disk }
}

const pane = (columns: number) => ({
  component: 'Pane' as const, requestId: 'relai-panel',
  props: { title: 'RelAI', isFocused: true, bodyColumns: columns, placement: 'dock' as const, scroll: { offset: 0, bodyRows: 60 }, view: {} },
})

async function open($: Engine, surface: 'terminal' | 'desktop' = 'desktop', columns = 100) {
  await $.session.start({ cwd: CWD, surface: 'terminal', isInteractive: true })
  await $.command.run({ command: 'relai-panel' })
  return $.ui.mount({ plugin: 'relai-panel', surface, ...pane(columns) })
}

function* walk(node: RenderNode | undefined): Generator<RenderElement> {
  if (!node || typeof node === 'string') return
  yield node
  for (const k of (node as { children?: RenderNode[] }).children ?? []) yield* walk(k)
}
const kids = (node: RenderNode | undefined): RenderNode[] => (node && typeof node !== 'string' ? (node as { children?: RenderNode[] }).children ?? [] : [])
const props = (node: RenderNode | undefined) => ((node && typeof node !== 'string' ? node.props : {}) ?? {}) as Record<string, unknown>
const textOf = (node: RenderNode | undefined): string => node === undefined ? '' : typeof node === 'string' ? node : kids(node).map(textOf).join('')

// The width instrument of theme.test.ts (E8), verbatim
function minWidth(node: RenderNode): number {
  if (typeof node === 'string') return Math.max(0, ...node.split(/\s+/).map((w) => w.length))
  const p = (node.props ?? {}) as Record<string, unknown>
  if (node.type === 'Button') return drawnCells(node) ?? String(p.label ?? '').length + 4
  if (node.type === 'Text') return p.wrap && String(p.wrap).startsWith('truncate') ? 1 : minWidth(textOf(node))
  if (node.type !== 'Box') return 0
  const ks = kids(node).filter((k) => typeof k !== 'string' || k.trim())
  const widths = ks.map(minWidth)
  const isRow = p.flexDirection === 'row' && p.flexWrap !== 'wrap'
  const gap = Number(p.columnGap ?? p.gap ?? 0)
  const inner = isRow ? widths.reduce((a, b) => a + b, 0) + gap * Math.max(0, ks.length - 1) : Math.max(0, ...widths)
  const padX = Number(p.paddingLeft ?? p.paddingX ?? p.padding ?? 0) + Number(p.paddingRight ?? p.paddingX ?? p.padding ?? 0)
  return inner + padX + (p.borderStyle ? 2 : 0)
}

// The height instrument, desktop pixels: a line of text 20 px (a cell, so a gap or a padding of
// one is 20 px too), a native Button 28 px (taller than a line, P-021 pkt 6), an Svg its own
// height, a border 2 px a side. A row as tall as its tallest child (the pane is wide enough for
// one line), a column the sum of its children and gaps. No live screenshot: an estimate the
// layout is held to, so a change that adds a line to every row fails here first.
const PX = { line: 20, button: 28, border: 2 }
function height(node: RenderNode): number {
  if (typeof node === 'string') return 0
  const p = props(node)
  if (node.type === 'Text') return PX.line
  if (node.type === 'Button' || node.type === 'Input' || node.type === 'Select') return PX.button
  if (node.type === 'Svg') return Number(p.height ?? 0)
  if (node.type !== 'Box') return 0
  // A box placed absolute takes no room: the sheet's drawings and its top copy (P-044); the hidden
  // copy in flow is what sizes the sheet, as on the desktop
  const hs = kids(node).filter((k) => typeof k !== 'string' && props(k).position !== 'absolute').map(height)
  const isRow = p.flexDirection === 'row'
  const gap = Number(p.rowGap ?? p.gap ?? 0) * PX.line
  const inner = isRow ? Math.max(0, ...hs) : hs.reduce((a, b) => a + b, 0) + gap * Math.max(0, hs.length - 1)
  const padY = (Number(p.paddingTop ?? p.paddingY ?? p.padding ?? 0) + Number(p.paddingBottom ?? p.paddingY ?? p.padding ?? 0)) * PX.line
  return inner + padY + (p.borderStyle ? 2 * PX.border : 0) + Number(p.marginTop ?? 0) * PX.line
}

const FEATURED_V2 = ['relai-stage', 'relai-prompt', 'relai-tour']
const TABS_IN_ORDER = ['Teraz', 'Komendy', 'Koszty', 'Oszczędności', 'Dokumenty', 'Mapa', 'Pomoc']
const buttonsOf = (node: RenderNode | undefined) => [...walk(node)].filter((n) => n.type === 'Button')
const labelsOf = (node: RenderNode | undefined) => buttonsOf(node).map((b) => String(props(b).label ?? textOf(b)))

describe('the header and the "Teraz" bar (brief v2 §6.1–6.2)', () => {
  test('the drawn title and the seven tabs in the order of use, keys 1 to 7; no sentence about 14 commands', async ($, on) => {
    world(on)
    for (const surface of ['desktop', 'terminal'] as const) {
      const ui = await open($, surface)
      const head = await ui.find({ key: 'pane-head' })
      const tabs = buttonsOf(head)
      expect(tabs.map((n) => String(props(n).label ?? textOf(n)).split(',')[0])).toEqual(TABS_IN_ORDER)
      expect(tabs.map((n) => props(n).hotkey)).toEqual(['1', '2', '3', '4', '5', '6', '7']) // U23
      // The drawn tabs take the whole width and the app's bar names the pane; the words keep their heading
      expect(textOf(head).includes('Panel RelAI')).toBe(surface === 'terminal')
      expect(textOf(await ui.drawn())).not.toContain('komend RelAI')
      expect(await ui.find({ key: 'tab-sheet' })).toBeUndefined()
      expect(await ui.find({ key: 'tab-phrases' })).toBeUndefined()
      await ui.unmount()
    }
  })

  test('"Teraz": plan and stage, status, 1 of 3 and the next item from the stage prompt; one main action', async ($, on) => {
    world(on)
    for (const surface of ['desktop', 'terminal'] as const) {
      const ui = await open($, surface)
      const now = await ui.find({ key: 'now' })
      const text = wordsOf(now)
      expect(text).toContain('PANEL_X · E2')
      expect(text).toContain('w toku')
      expect(text).toContain('1 z 3')
      expect(text).toContain('następny: Sonda mostka')
      // Only what this plugin knows: the cache is another mod's to say
      expect(text).not.toMatch(/cache/)
      expect(labelsOf(now)).toEqual(['Wróć do etapu E2…', 'Zmień'])
      await ui.unmount()
    }
  })

  test('the start button opens the stage card in the strip and gives its button up; "Nie" brings the button back, nothing sent', async ($, on) => {
    const { calls } = world(on)
    const ui = await open($)
    await ui.press({ key: 'now-start' })
    expect(await ui.find({ key: 'now' })).toBeDefined()
    expect(await ui.find({ key: 'now-start' })).toBeUndefined() // one main button at a time
    expect(wordsOf(await ui.find({ key: 'confirm-card' }))).toContain('Start etapu')
    await ui.press({ key: 'confirm-no' })
    expect(await ui.find({ key: 'confirm-card' })).toBeUndefined()
    expect(await ui.find({ key: 'now-start' })).toBeDefined()
    expect(calls.commands.filter((c) => c.command !== 'relai-panel')).toEqual([])
    await ui.unmount()
  })

  test('"Teraz" is read when the tab opens, not when it draws: opening a form reads no file', async ($, on) => {
    const { calls } = world(on)
    const ui = await open($)
    await ui.press({ key: 'tab-commands' })
    const prompt = () => calls.reads.filter((p) => p.endsWith('PROMPT_ETAP_2.md')).length
    const opened = prompt()
    expect(opened).toBeGreaterThan(0) // the tabs' reads and the plan bar's own (E8: the points of the stage)
    await pressCommand(ui, 'relai-tour')
    await pressCommand(ui, 'relai-tour')
    expect(prompt()).toBe(opened)
    await ui.press({ key: 'tab-commands' }) // the tab chosen again is the person's refresh
    expect(prompt()).toBe(opened + 1)
    await ui.unmount()
  })

  test('no active plan: "Teraz" says so in words and offers to prepare one', async ($, on) => {
    world(on, { ...FILES, [`${CWD}/CLAUDE.md`]: '# CLAUDE\n\nAktywny plan: brak\n' })
    const ui = await open($)
    const now = await ui.find({ key: 'now' })
    expect(wordsOf(now)).toContain('Nie ma planu')
    expect(labelsOf(now)).toEqual(['Przygotuj plan…', 'Zmień'])
    await ui.unmount()
  })
})

// AUDYT_MODOW Z13: "Wybierz pracę…" on the plan bar opens the pane with the focus choice unfolded
describe('"Teraz" opened from the plan bar (Z13)', () => {
  const inCodex = { ...FILES, [`${CWD}/docs/plany/PANEL_X/STATUS.md`]: STATUS.replace('model wykonawczy: Opus, w Claude Code', 'model wykonawczy etapów: **gpt-6.1-sol w Codeksie**'), [`${CWD}/docs/plany/KOD_X/STATUS.md`]: STATUS.replace(/PANEL_X/g, 'KOD_X') }
  const band = { component: 'AbovePrompt' as const, props: { hasSurvey: false, isWorking: false, maxRows: 10, bodyColumns: 140, scroll: { offset: 0, bodyRows: 9 }, view: {} } }

  test('the choice shows without a press on "Zmień", whose button says "Zwiń"', async ($, on) => {
    world(on, inCodex)
    // The engine's own band beneath the plugin
    on('ui.render', { component: 'AbovePrompt' }, ($, e) => {
      const { Box, Text } = $.ui.resolve(e)
      return Box({ key: 'engine', children: [Text({ children: ['engine'] })] })
    })
    await $.session.start({ cwd: CWD, surface: 'desktop', isInteractive: true })
    const bar = await $.ui.mount({ plugin: 'relai-panel', surface: 'desktop', ...band })
    await bar.press({ key: 'band-pick' })
    await bar.unmount()
    const ui = await $.ui.mount({ plugin: 'relai-panel', surface: 'desktop', ...pane(100) })
    const keys = [...walk(await ui.find({ key: 'now-focus-list' }))].filter((n) => n.type === 'Button').map((b) => String(props(b).key ?? ''))
    expect(keys).toEqual(['focus-plan:KOD_X:E2', 'focus-outside'])
    expect(props(await ui.find({ key: 'now-focus-change' })).label).toBe('Zwiń')
    expect(await ui.find({ key: 'now-card' })).toBeDefined() // on "Teraz"
    await ui.unmount()
  })
})

// 2026-10-25 (Łukasz, live): "Polecane teraz" offered the stage of PANEL_CODEX, a plan run in
// Codex. The card offers a stage of a plan run in Claude Code, or says why there is none here.
describe('"Etap planu" in "Polecane teraz" when the active plan runs in another tool', () => {
  const codexStatus = STATUS.replace('model wykonawczy: Opus, w Claude Code', 'model wykonawczy etapów: **gpt-6.1-sol w Codeksie**')
  const codexOnly = { ...FILES, [`${CWD}/docs/plany/PANEL_X/STATUS.md`]: codexStatus }
  const withClaudePlan = { ...codexOnly, [`${CWD}/docs/plany/KOD_X/STATUS.md`]: STATUS.replace(/PANEL_X/g, 'KOD_X') }
  const hintOf = async (files: Record<string, string>, $: Engine, on: On) => {
    const { calls } = world(on, files)
    const ui = await open($)
    // The stage's tile says it, after its name
    await showCommand(ui, 'relai-stage')
    const hint = (await tileSays(ui, 'cmd-relai-stage')).replace(/^Otwórz: |\(\/relai-stage\)\. /g, '').replace('Etap planu ', '')
    return { calls, ui, hint }
  }

  test('the active plan in Claude Code: the card names its stage, as before', async ($, on) => {
    const { ui, hint } = await hintOf(FILES, $, on)
    expect(hint).toBe('PANEL_X · E2 Decyzje')
    await ui.unmount()
  })

  test('the active plan in Codex, no plan run here: the card says so and names no stage of it', async ($, on) => {
    const { ui, hint } = await hintOf(codexOnly, $, on)
    expect(hint).toBe('aktywny plan PANEL_X prowadzony w Codex — tu brak planu do uruchomienia')
    expect(hint).not.toContain('E2')
    await ui.unmount()
  })

  test('the active plan in Codex, a plan run here: the card names that plan, and "Przygotuj start" reads it', async ($, on) => {
    const { calls, ui, hint } = await hintOf(withClaudePlan, $, on)
    expect(hint).toBe('KOD_X · E2 Decyzje')
    await pressCommand(ui, 'relai-stage')
    const before = calls.reads.length
    await ui.press({ key: 'prepare' })
    const read = calls.reads.slice(before)
    expect(read).toContain(`${CWD}/docs/plany/KOD_X/STATUS.md`)
    expect(read).not.toContain(`${CWD}/docs/plany/PANEL_X/STATUS.md`)
    await ui.unmount()
  })
})

describe('the commands tab (USPRAWNIENIA_PANELU E5, U14)', () => {
  test('every command is a tile pressed anywhere: its icon, name and purpose, the first three recommended', async ($, on) => {
    world(on)
    const ui = await open($)
    await ui.press({ key: 'tab-commands' })
    const featured = buttonsOf(await ui.find({ key: 'group-featured-cells' })).map((b) => String(props(b).key))
    expect(featured).toEqual(FEATURED_V2.map((c) => `cmd-${c}`))
    for (const { command } of FORMS) {
      expect(`${command}: ${await showCommand(ui, command)}`).toBe(`${command}: true`)
      const label = await tileSays(ui, `cmd-${command}`)
      // A drawn tile says the command and what a press does; in words its name and purpose stand side by side
      if (label.includes(': ')) expect(label).toMatch(new RegExp(`^Otwórz: .+ [(]/${command}[)][.] `))
      expect(label).toContain(NAMES[command]?.[0] ?? '?')
      expect(label.endsWith('Niedostępna w tej sesji')).toBe(command === 'relai-adopt')
    }
    await ui.unmount()
  })

  test('the form opens above the tiles; the tile stays and its label says "Zamknij"', async ($, on) => {
    world(on)
    const ui = await open($)
    await pressCommand(ui, 'relai-backup')
    const all = JSON.stringify(await ui.drawn())
    expect(all.indexOf('"form-top"')).toBeGreaterThan(0)
    expect(all.indexOf('"form-top"')).toBeLessThan(all.indexOf('"group-featured"'))
    expect(props(await ui.find({ key: 'form-body' })).borderColor).toBe('claude')
    const label = async () => (await tileSays(ui, 'cmd-relai-backup')).split(': ')
    const isDrawn = (await label()).length > 1 // 2.1.295 stands in words: the form's own "Zamknij" is the way back
    if (isDrawn) expect((await label())[0]).toBe('Zamknij')
    await pressCommand(ui, 'relai-backup')
    expect(await ui.find({ key: 'form' })).toBeUndefined()
    if (isDrawn) expect((await label())[0]).toBe('Otwórz')
    await ui.unmount()
  })

  test('one group open at a time: the tab as it opens fits 1000 px of a desktop at 100 columns, form closed', async ($, on) => {
    world(on)
    const ui = await open($)
    await ui.press({ key: 'tab-commands' })
    const px = height((await ui.drawn()) as RenderNode)
    // The scene, "Polecane teraz", one open group and three folded headings; the list of 0.26.1 stood at 1313
    expect(`${px} px`).toBe(`${Math.min(px, 1000)} px`)
    for (const id of ['know', 'care', 'mods', 'work']) {
      await ui.press({ key: `fold-cmd:${id}` })
      const open = []
      for (const g of ['work', 'know', 'care', 'mods']) if (await ui.find({ key: `group-${g}-cells` })) open.push(g)
      expect(open).toEqual([id])
    }
    await ui.press({ key: 'fold-cmd:work' })
    expect(await ui.find({ key: 'group-work-cells' })).toBeUndefined()
    await ui.unmount()
  })

  test('the height instrument catches a row of two lines (planted defect)', () => {
    const planted = { type: 'Box', props: { flexDirection: 'row', borderStyle: 'round' }, children: [
      { type: 'Box', props: { flexDirection: 'column' }, children: [{ type: 'Text', props: {}, children: ['a'] }, { type: 'Text', props: {}, children: ['b'] }] },
      { type: 'Button', props: { label: 'Otwórz' }, children: [] },
    ] } as unknown as RenderNode
    expect(height(planted)).toBeGreaterThan(PX.button + 2 * PX.border)
  })
})

// A session with three calls and a subagent: something in every section of the costs
function measured(): Record<string, string> {
  const usage = { input_tokens: 3, cache_read_input_tokens: 40_000, cache_creation_input_tokens: 2_000, output_tokens: 300, model: 'claude-opus-5-5' }
  const records = [0, 1, 2].map((i) => stepRecord({ session: 'session-1', turn: `t${i}`, index: 0, agent: i === 2 ? 'agent-1' : null, model: 'claude-opus-5-5', at: NOW - (3 - i) * 60_000, usage, stage: 'PANEL_X/E2', task: null }))
  return { [`${CWD}/.claude/relai/pomiary/${fileName(new Date(NOW), 'session-1')}`]: serializeRecords(records) }
}

describe('the costs tab (brief v2 §7, P3)', () => {
  const SECTIONS = ['stages', 'turns', 'agents', 'models', 'pricing'] as const
  const CONTENT: Record<string, string> = { stages: 'cost-stages', turns: 'cost-turns', agents: 'cost-agents-0', models: 'cost-models-0', pricing: 'cost-pricing' }

  test('percents without hundredths; the five sections folded with a summary each, unfolded in $.state', async ($, on) => {
    world(on, { ...FILES, ...measured() })
    for (const surface of ['terminal', 'desktop'] as const) {
      const ui = await open($, surface)
      await ui.press({ key: 'tab-costs' })
      // The figure: drawn on a desktop (its alt), text on the terminal
      const cache = await ui.find({ key: 'cost-cache' })
      const figure = surface === 'desktop' ? String([...walk(cache)].find((n) => n.type === 'Svg')?.props?.alt ?? '') : textOf(cache)
      expect(figure).toMatch(/^\d{1,3} %/)
      expect(textOf(await ui.drawn())).not.toMatch(/\d\.\d\d ?%/)
      for (const s of SECTIONS) {
        const row = await ui.find({ key: `costs-${s}-row` })
        expect(props(row).backgroundColor).toBeUndefined() // on the frame of the tab (E3)
        expect(props(row).borderColor).toBe('subtle')
        expect(textOf(await ui.find({ key: `costs-${s}-sum` })).length).toBeGreaterThan(3)
        expect(props(await ui.find({ key: `fold-costs:${s}` })).label).toBe('▸ Rozwiń')
        expect(await ui.find({ key: CONTENT[s]! })).toBeUndefined()
        if (surface === 'desktop') expect([...walk(row)].some((n) => n.type === 'Svg')).toBe(true) // the drawn heading
      }
      expect(textOf(await ui.find({ key: 'costs-turns-sum' }))).toContain('3 wywołania w 3 turach')
      expect(textOf(await ui.find({ key: 'costs-agents-sum' }))).toMatch(/\d+ %/)
      await ui.press({ key: 'fold-costs:agents' })
      expect(props(await ui.find({ key: 'fold-costs:agents' })).label).toBe('▾ Zwiń')
      expect(textOf(await ui.find({ key: 'cost-agents-0' }))).toMatch(/\d{1,3} % sesji/)
      await ui.unmount()
      // Kept by the host: the pane mounted again shows it unfolded
      const again = await $.ui.mount({ plugin: 'relai-panel', surface, ...pane(100) })
      expect(await again.find({ key: 'cost-agents-0' })).toBeDefined()
      await again.press({ key: 'fold-costs:agents' })
      expect(await again.find({ key: 'cost-agents-0' })).toBeUndefined()
      await again.press({ key: 'tab-commands' })
      await again.unmount()
    }
  })

  test('a whole percent: 95.5 reads 96 %, a share short of the whole never 100 %, above nothing never 0 %', () => {
    expect([pct(955, 1000), pct(996, 1000), pct(1000, 1000), pct(1, 1000), pct(0, 1000), pct(5, 0)]).toEqual(['96 %', '99 %', '100 %', '<1 %', '0 %', '0 %'])
  })

  test('nothing on the costs tab is wider than 40 columns, folded or unfolded', async ($, on) => {
    world(on, { ...FILES, ...measured() })
    for (const surface of ['terminal', 'desktop'] as const) {
      const ui = await open($, surface, 40)
      await ui.press({ key: 'tab-costs' })
      expect(minWidth(await ui.drawn())).toBeLessThanOrEqual(40)
      for (const s of SECTIONS) await ui.press({ key: `fold-costs:${s}` })
      expect(minWidth(await ui.drawn())).toBeLessThanOrEqual(40)
      for (const s of SECTIONS) await ui.press({ key: `fold-costs:${s}` })
      await ui.press({ key: 'tab-commands' })
      await ui.unmount()
    }
  })
})

describe('the sent line (UX-16)', () => {
  test('a success stays, an hour too, until "Schowaj"', async ($, on) => {
    const { clock } = world(on)
    const ui = await open($)
    await pressCommand(ui, 'relai-tour')
    await ui.press({ key: 'send' })
    expect(textOf(await ui.find({ key: 'sent' }))).toContain('Wysłano do czatu: /relai:relai-tour')
    await clock.advance(60_000)
    expect(await ui.find({ key: 'sent' })).toBeDefined()
    await clock.advance(3_600_000)
    expect(await ui.find({ key: 'sent' })).toBeDefined()
    await ui.press({ key: 'strip-hide' })
    expect(await ui.find({ key: 'sent' })).toBeUndefined()
    await ui.unmount()
  })

  test('an error stays, starts with what to do and never shows the engine\'s words alone', async ($, on) => {
    const { clock } = world(on, FILES, 'relai:relai-tour')
    const ui = await open($)
    await pressCommand(ui, 'relai-tour')
    await ui.press({ key: 'send' })
    await clock.advance(30_000)
    const said = textOf(await ui.find({ key: 'sent' }))
    // The engine's own words stay, after what failed (the test engine answers a hook that threw
    // with "no implementation for command.run")
    const raw = said.match(/Nie wysłano \/relai:relai-tour: (.+)$/)?.[1] ?? ''
    expect(raw).toContain('command.run')
    const first = said.replace(/^✗ /, '').split(/(?<=\.) /)[0] ?? ''
    expect(first).toMatch(/^(Spróbuj|Sprawdź|Popraw|Zaznacz|Wpisz)/)
    expect(first).not.toContain(raw)
    await ui.unmount()
  })

  test('it stays on a tab change and on opening or closing a form; the next action takes its place', async ($, on) => {
    world(on)
    const ui = await open($)
    await pressCommand(ui, 'relai-tour')
    await ui.press({ key: 'send' })
    const said = async () => textOf(await ui.find({ key: 'sent' }))
    await pressCommand(ui, 'relai-backup') // another form
    expect(await said()).toContain('/relai:relai-tour')
    await ui.press({ key: 'tab-help' })
    expect(await said()).toContain('/relai:relai-tour')
    await ui.press({ key: 'tab-commands' })
    await ui.press({ key: 'send' }) // the next action
    expect(await said()).toContain('/relai:relai-backup')
    await pressCommand(ui, 'relai-update')
    await ui.press({ key: 'prepare' }) // a card: the old result makes room for the question
    expect(await said()).toBe('')
    expect(await ui.find({ key: 'confirm-card' })).toBeDefined()
    await ui.press({ key: 'confirm-no' })
    await ui.unmount()
  })
})

describe('Pomoc: the cheat sheet and the phrases in one tab', () => {
  test('a search narrows commands (aliases and what they do) and phrases; a phrase is sent by a click', async ($, on) => {
    world(on)
    const ui = await open($)
    await ui.press({ key: 'tab-help' })
    // The sheet folded by default (Łukasz 2026-10-15: "Zwinięta domyślnie"), one press unfolds it
    expect(await ui.find({ key: 'sheet-relai-backup' })).toBeUndefined()
    await ui.press({ key: 'fold-help:sheet' })
    expect(textOf(await ui.find({ key: 'sheet-relai-backup' }))).toContain('pakuje cały projekt')
    expect(await ui.find({ key: 'phrase-1' })).toBeDefined()
    await ui.input({ key: 'search', text: 'status' })
    expect(await ui.find({ key: 'sheet-relai-backup' })).toBeUndefined()
    expect(await ui.find({ key: 'phrase-0' })).toBeUndefined()
    expect((await ui.find({ key: 'phrase-1' }))?.text).toContain('sprawdź status')
    await ui.unmount()
  })

  test('nothing is wider than 40 columns: the header, "Teraz", a form under its row, Pomoc', async ($, on) => {
    world(on)
    for (const surface of ['terminal', 'desktop'] as const) {
      const ui = await open($, surface, 40)
      const widths: string[] = []
      const measure = async (where: string) => { widths.push(`${surface} ${where}: ${minWidth(await ui.drawn())}`) }
      await ui.press({ key: 'tab-now' })
      expect(await ui.find({ key: 'now' })).toBeDefined()
      await measure('now')
      await pressCommand(ui, 'relai-stage')
      await measure('stage form')
      await pressCommand(ui, 'relai-stage')
      await ui.press({ key: 'tab-now' })
      await ui.press({ key: 'now-start' })
      expect(await ui.find({ key: 'confirm-card' })).toBeDefined()
      await measure('card in the bar\'s place')
      await ui.press({ key: 'confirm-no' })
      await ui.press({ key: 'tab-help' })
      await measure('help')
      await ui.press({ key: 'tab-commands' })
      await ui.unmount()
      expect(widths.filter((w) => Number(w.split(': ')[1]) > 40)).toEqual([])
      expect(widths.length).toBe(4)
    }
  })
})
