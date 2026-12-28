import { describe, expect, mock, test, type TestBody } from 'claude-code/testing'
import type { On } from 'claude-code'
import { FORMS } from './core/commands.mjs'
import { setLanguage } from './core/lang.mjs'
import { EN as BAR } from './core/words-bar.mjs'
import { EN as CRAFT } from './core/words-craft.mjs'
import { EN as FLOW_WORDS } from './core/words-flow.mjs'
import { EN as HELP } from './core/words-help.mjs'
import { EN as MAP } from './core/words-map.mjs'
import { EN as SCENE_MAP } from './core/words-scene-map.mjs'
import { EN as SIGNPOST } from './core/words-signpost.mjs'
import { band, hintOf } from './band'
import { planBar } from './plan-bar'
import { drawnWords, trailWords, wordsOf } from './drawn-fixture'
import { ENGLISH, POLISH, SHEET_EN, STATUS_EN, englishWith, guard, heardIn } from './english-fixture'
import type { Screen } from './english-fixture'
import { CWD as TCWD, focusFile, open, world as tabsWorld } from './tabs-fixture'
import { sceneMap } from './core/scene-map.mjs'
import { roadTiles } from './plan-road'
import type { Ui as Ui2 } from './tabs-fixture'

// Edge states of part C (USPRAWNIENIA_PANELU E7): presses of the bar that fail, commit, consent, another session,
// branch and crew states of the map, plan statuses the guard has no screen for.

type Engine = Parameters<TestBody>[0]

const CWD = 'C:/proj'
const NOW = new Date(2026, 11, 23, 12, 0).getTime()
const TRACE = `${CWD}/.claude/relai/fokus/otwarte-obok.json`
const CONSENT_DIR = `${CWD}/.claude/relai/zgoda-etapu`
const MODELS = [
  'list-date: 2026-12-21', '',
  'strong: Opus 5.6 | alias: opus | id: claude-opus-5-6 | family: claude',
  'balanced: Sonnet 5.6 | alias: sonnet | id: claude-sonnet-5-6 | family: claude',
].join('\n')

const APP = ['mcp__ccd_session__start_session', 'mcp__ccd_window__open_session_in', 'mcp__ccd_session_mgmt__detach_session', 'mcp__ccd_session_mgmt__list_sessions']
const NEW_ID = 'local_ad4bcaad-3366-4632-891d-d3c35680ea40'
const Z = String.fromCharCode(0)
const CHANGED = '1 .M N... 100644 100644 100644 aaa bbb docs/STATE.md'

type Host = {
  model?: string, version?: string, tools?: string[]
  git?: { records: string[], remote?: string, unsent?: string } // none: not a git folder
  sessions?: unknown[]
  fail?: string // a tool of the app that answers with an error
  failSubmit?: boolean
  other?: string // the trace another window writes at the very moment ours does
}

function world(on: On, files: Record<string, string>, host: Host = {}) {
  const disk: Record<string, string> = { ...files }
  const versions: Record<string, number> = Object.fromEntries(Object.keys(disk).map((k) => [k, 1]))
  const state = { ...host }
  const calls = { mcp: [] as { tool: string, args: Record<string, unknown> }[], prompts: [] as { text: string, consent?: unknown }[], commands: [] as string[], processes: [] as string[][], opens: [] as string[], closes: [] as string[] }
  const key = (path: string) => path.replace(/\\/g, '/')
  const bump = (path: string) => { versions[path] = (versions[path] ?? 0) + 1 }
  const clock = mock.clock(on, { now: NOW })
  mock.store(on, {})
  on('session.start', ($, e) => ({ cwd: e.cwd }))
  on('session.cwd', () => ({ value: CWD }))
  on('session.id', () => ({ value: 'session-1' }))
  on('session.model', () => ({ value: state.model ?? 'claude-opus-5-6' }))
  on('session.version', () => ({ value: { version: state.version ?? '2.1.355', base: state.version ?? '2.1.355' } as never }))
  on('session.usage', () => ({ value: { startedAt: 0, context: { tokens: 1000 } as never, rateLimits: [], cost: { usd: 0 } } }))
  on('fs.exists', ($, e) => ({ value: key(e.path) in disk || Object.keys(disk).some((p) => p.startsWith(key(e.path) + '/')) }))
  on('fs.read', ($, e) => (key(e.path) in disk ? { value: disk[key(e.path)] ?? '' } : { deny: 'ENOENT ' + e.path }))
  on('fs.stat', ($, e) => {
    const path = key(e.path)
    const answer = path in disk ? { value: { kind: 'file' as const, size: (disk[path] ?? '').length, mtimeMs: versions[path] ?? 0, isLink: false, version: versions[path] } as never } : { deny: 'ENOENT ' + e.path }
    return answer
  })
  on('fs.write', ($, e) => {
    const path = key(e.path)
    const wanted = (e as { ifVersion?: number }).ifVersion
    const other = path === TRACE ? state.other : undefined
    if (other !== undefined) {
      state.other = undefined
      disk[path] = other // the engine that compares versions finds it there; an older one is written over by it
      bump(path)
      if (wanted === undefined) return { value: undefined }
    }
    if (wanted !== undefined && wanted !== (path in disk ? versions[path] : 0)) return { value: { isSet: false, version: versions[path] ?? 0 } as never }
    disk[path] = e.text
    bump(path)
    return { value: (wanted === undefined ? undefined : { isSet: true, version: versions[path] }) as never }
  })
  on('fs.list', () => ({ value: [] }))
  on('command.list', () => ({ value: [...FORMS.map((f) => ({ name: 'relai:' + f.command, description: 'opis', source: 'plugin' as const })), ] }))
  on('command.run', ($, e) => { calls.commands.push(`${e.command} ${e.args ?? ''}`.trim()); return { text: 'ok' } })
  on('prompt.submit', ($, e) => {
    if (state.failSubmit) return { drop: 'sesja zajęta' }
    calls.prompts.push({ text: e.text, consent: (e as { consent?: unknown }).consent })
    return { text: e.text }
  })
  on('process.run', ($, e) => {
    calls.processes.push([...e.argv])
    const answer = (exitCode: number, stdout: string) => ({ value: { exitCode, stdout, stderr: exitCode ? 'fatal: not a git repository' : '', isStdoutTruncated: false, isStderrTruncated: false } as never })
    if (e.argv[0] !== 'git') return answer(0, '')
    if (!state.git) return answer(128, '')
    if (e.argv.includes('status')) return answer(0, state.git.records.join(Z) + Z)
    if (e.argv[1] === 'remote') return answer(0, state.git.remote ?? 'origin\n')
    return answer(0, state.git.unsent ?? '0\n')
  })
  on('env.get', ($, e) => ({ value: e.name === 'OS' ? 'Windows_NT' : undefined }))
  on('tool.list', () => ({ value: (state.tools ?? APP).map((name) => ({ name, description: '', mcp: true })) }))
  on('mcp.call', ($, e) => {
    calls.mcp.push({ tool: e.tool, args: (e.args ?? {}) as Record<string, unknown> })
    const text = e.tool === 'list_sessions' ? JSON.stringify(state.sessions ?? []) : e.tool === 'start_session' ? `Started session "E2" (session_id: ${NEW_ID}, name: e2).` : 'ok'
    return { value: { content: [{ type: 'text', text: state.fail === e.tool ? 'aplikacja odmówiła' : text }], isError: state.fail === e.tool } as never }
  })
  on('ui.panes', () => ({ value: calls.opens.filter((id) => !calls.closes.includes(id)).map((id) => ({ id, title: id })) as never }))
  on('ui.open', ($, e) => { calls.opens.push(e.id); return { value: { isPlaced: true as const } } })
  on('ui.close', ($, e) => { calls.closes.push(e.id); return { value: undefined as never } })
  on('agent.spawn', () => ({ model: 'claude-opus-5-6', agentId: 'agent-7' }))
  on('turn.step', async function* ($, e) {
    return { turnId: e.turnId, index: e.index, answer: 'ok', toolUses: steps.shift() ?? [], stopReason: 'end_turn', usage: null } as never
  })
  on('turn.complete', ($, e) => ({ text: e.answer }))
  on('ui.render', { component: 'AbovePrompt' }, ($, e) => { const { Box } = $.ui.resolve(e); return Box({ key: 'engine', children: [] }) })
  const steps: { name: string, input: Record<string, unknown> }[][] = []
  return { disk, calls, clock, state, steps, bump }
}
type World = ReturnType<typeof world>

const bar = (isWorking = false, bodyColumns = 140) => ({
  component: 'AbovePrompt' as const,
  props: { hasSurvey: false, isWorking, maxRows: 10, bodyColumns, scroll: { offset: 0, bodyRows: 9 }, view: {} },
})
const mount = ($: Engine, isWorking = false, bodyColumns = 140) => $.ui.mount({ plugin: 'relai-panel', surface: 'desktop', ...bar(isWorking, bodyColumns) })
type Ui = Awaited<ReturnType<typeof mount>>

async function start($: Engine, w: World) {
  await $.session.start({ cwd: CWD, surface: 'desktop', isInteractive: true })
  await w.clock.advance(10)
}
async function turn($: Engine, w: World, o: { reason?: string, tools?: { name: string, input: Record<string, unknown> }[], agentId?: string } = {}) {
  const turnId = `t-${Math.random()}`
  w.steps.push(o.tools ?? [])
  const s = $.turn.step({ turnId, index: 0, model: 'claude-opus-5-6', messageCount: 1, ...(o.agentId ? { agentId: o.agentId } : {}) } as never)
  for await (const _ of s) { /* drained */ }
  await $.turn.complete({ turnId, reason: o.reason ?? 'answer', answer: 'ok', durationMs: 1, isAborted: false, ...(o.agentId ? { agentId: o.agentId } : {}) } as never)
  await w.clock.advance(10)
}
const typed = ($: Engine, args: string) => $.command.run({ command: 'relai:relai-stage', args, origin: { kind: 'composer' } } as never)
const buttons = async (ui: Ui) => {
  const out: string[] = []
  for (const k of ['band-pick', 'band-start', 'band-open', 'band-show', 'band-commit', 'band-session']) {
    const b = await ui.find({ key: k })
    if (b) out.push(b.text)
  }
  return out
}
const words = async (ui: Ui) => wordsOf(await ui.find({ key: 'band-next-words' }))
const tools = (w: World) => w.calls.mcp.map((c) => c.tool).filter((t) => t !== 'list_sessions')


// ---------- the English project of the bar ----------
const EN_FILES: Record<string, string> = {
  ...ENGLISH,
  [STATUS_EN]: englishWith(['COMPLETED 2026-12-20', 'READY TO START', 'PENDING'])[STATUS_EN]!,
  [`${CWD}/docs/plany/PANEL_X/PROMPT_ETAP_2.md`]: '# PROMPT\n\nExecutor: **Opus 5.6** — `/effort high`\n',
  [`${CWD}/.claude/relai/MODELE-claude-code.md`]: MODELS,
}
const EN_RUNNING: Record<string, string> = { ...EN_FILES, [STATUS_EN]: englishWith(['COMPLETED 2026-12-20', 'IN PROGRESS', 'PENDING'])[STATUS_EN]! }
const POLISH_LETTERS = /[ąćęłńóśźż]/i
/** Everything the bar says that is in Polish letters. */
const polishOnBar = async (ui: Ui) => heardIn(await ui.drawn()).map((h) => h.text).filter((t) => POLISH_LETTERS.test(t))
const COMMIT_PROMPT = 'Commit and push. First check the scope: git status and git diff. The folder may hold changes from other sessions: commit only the files that belong to this work, list the rest and ask what to do with them. Write the commit message by the project’s rules. Finally, push the commits to the remote repository and report the result.'
const dirty = { records: ['# branch.oid abc', '# branch.head main', '# branch.upstream origin/main', '# branch.ab +0 -0', CHANGED] }

describe('presses of the bar in an English project', () => {
  test('a stage ready: the words and the button are English', async ($, on) => {
    const w = world(on, EN_FILES)
    await start($, w)
    const ui = await mount($)
    expect(await buttons(ui)).toEqual(['Open E2 beside'])
    expect(await words(ui)).toContain('Next: E2')
    expect(await polishOnBar(ui)).toEqual([])
    await ui.unmount()
  })

  test('without the app’s tools the button names a new session', async ($, on) => {
    const w = world(on, EN_FILES, { tools: [] })
    await start($, w)
    const ui = await mount($)
    expect(await buttons(ui)).toEqual(['Open E2 in a new session'])
    await ui.unmount()
  })

  test('a start that fails says so in English', async ($, on) => {
    const w = world(on, EN_FILES, { fail: 'start_session' })
    await start($, w)
    const ui = await mount($)
    await ui.press({ key: 'band-open' })
    expect(await words(ui)).toContain('Try again, or open a new session and type /relai-stage in it. E2 was not opened')
    await ui.unmount()
  })

  test('a stage that started meanwhile: nothing opened', async ($, on) => {
    const w = world(on, EN_FILES)
    await start($, w)
    const ui = await mount($)
    w.disk[STATUS_EN] = EN_RUNNING[STATUS_EN]!
    w.bump(STATUS_EN)
    await ui.press({ key: 'band-open' })
    expect(await words(ui)).toContain('No stage is ready to start now; nothing was opened')
    expect(tools(w)).toEqual([])
    await ui.unmount()
  })

  test('commit: the words, the button, the prompt and its line in the chat', async ($, on) => {
    const w = world(on, EN_RUNNING, { git: dirty })
    await start($, w)
    await turn($, w)
    const ui = await mount($)
    expect(await buttons(ui)).toEqual(['Commit and push'])
    expect(await words(ui)).toContain('1 uncommitted file in the folder')
    expect(await polishOnBar(ui)).toEqual([])
    await ui.press({ key: 'band-commit' })
    expect(w.calls.prompts.map((p) => p.text)).toEqual([COMMIT_PROMPT])
    await ui.unmount()
  })

  test('commit without a remote: "Commit" and no push', async ($, on) => {
    const w = world(on, EN_RUNNING, { git: { records: ['# branch.oid abc', '# branch.head main', CHANGED], remote: '' } })
    await start($, w)
    await turn($, w)
    const ui = await mount($)
    await ui.press({ key: 'band-commit' })
    expect(w.calls.prompts[0]?.text.startsWith('Make a commit. First check')).toBe(true)
    expect(w.calls.prompts[0]?.text).not.toContain('push')
    await ui.unmount()
  })

  test('a commit that cannot be sent', async ($, on) => {
    const w = world(on, EN_RUNNING, { git: dirty, failSubmit: true })
    await start($, w)
    await turn($, w)
    const ui = await mount($)
    await ui.press({ key: 'band-commit' })
    expect(await words(ui)).toContain('Type the request in the chat. “Commit and push” was not sent')
    await ui.unmount()
  })

  test('nothing left to save at the press', async ($, on) => {
    const w = world(on, EN_RUNNING, { git: dirty })
    await start($, w)
    await turn($, w)
    const ui = await mount($)
    w.state.git = { records: ['# branch.oid abc', '# branch.head main', '# branch.upstream origin/main', '# branch.ab +0 -0'] }
    await ui.press({ key: 'band-commit' })
    expect(await words(ui)).toContain('There is nothing left to commit; nothing was sent')
    await ui.unmount()
  })

  test('unsent commits are counted in English', async ($, on) => {
    const w = world(on, EN_RUNNING, { git: { records: ['# branch.oid abc', '# branch.head main', '# branch.upstream origin/main', '# branch.ab +2 -0'] } })
    await start($, w)
    await turn($, w)
    const ui = await mount($)
    expect(await words(ui)).toContain('2 unpushed commits in the folder')
    await ui.unmount()
  })

  test('consent: "Let’s start" reaches the chat', async ($, on) => {
    const w = world(on, EN_FILES)
    await start($, w)
    await typed($, 'PANEL_X E2')
    await turn($, w)
    const ui = await mount($)
    const offered = await buttons(ui)
    if (offered.includes('Let’s start')) {
      expect(await words(ui)).toContain('E2 is waiting for your consent')
      await ui.press({ key: 'band-start' })
      expect(w.calls.prompts.map((p) => p.text)).toEqual(['Let’s start'])
    } else throw new Error('no consent offered: ' + offered.join(', ') + ' | ' + await words(ui))
    await ui.unmount()
  })

  test('consent that cannot be sent', async ($, on) => {
    const w = world(on, EN_FILES, { failSubmit: true })
    await start($, w)
    await typed($, 'PANEL_X E2')
    await turn($, w)
    const ui = await mount($)
    await ui.press({ key: 'band-start' })
    expect(await words(ui)).toContain('Type “Let’s start” in the chat. The consent was not sent')
    await ui.unmount()
  })

  test('consent for a stage that has started meanwhile', async ($, on) => {
    const w = world(on, EN_FILES)
    await start($, w)
    await typed($, 'PANEL_X E2')
    await turn($, w)
    const ui = await mount($)
    w.disk[STATUS_EN] = EN_RUNNING[STATUS_EN]!
    w.bump(STATUS_EN)
    await ui.press({ key: 'band-start' })
    expect(await words(ui)).toContain('That stage is no longer waiting for consent; nothing was sent')
    await ui.unmount()
  })

  test('another session waiting, and opening it beside fails', async ($, on) => {
    const w = world(on, EN_RUNNING, { sessions: [{ sessionId: 'local_9', title: 'Bridge', state: 'needs_input', lastActivityAt: '2026-12-23T05:00:00Z' }], fail: 'open_session_in' })
    await start($, w)
    await turn($, w)
    const ui = await mount($)
    expect(await buttons(ui)).toEqual(['Open beside'])
    expect(await words(ui)).toContain('Another session is waiting for you: “Bridge”')
    await ui.press({ key: 'band-session' })
    const said = await words(ui)
    expect(said).toContain('You will find it in the session list on the left. The session was not opened alongside')
    await ui.unmount()
  })

  test('the narrow bar with a commit stays English', async ($, on) => {
    const w = world(on, EN_RUNNING, { git: dirty })
    await start($, w)
    await turn($, w)
    for (const columns of [31, 60]) {
      const ui = await mount($, false, columns)
      expect(await polishOnBar(ui)).toEqual([])
      await ui.unmount()
    }
  })
})

// ---------- states of the map and the bar the guard has no screen for ----------
const CARD_EN = '# Branch SIDE_ROAD\n\nStatus: **OPEN**\n\n- [x] Z1 first\n- [ ] Z2 second\n\n**Z1 · Gravel** and **Z2 · Sand**\n'
const CARD_PL = '# Odnoga BOCZNA\n\nStatus: **OTWARTA**\n\n- [x] Z1 pierwsza\n- [ ] Z2 druga\n\n**Z1 · Szuter** i **Z2 · Piasek**\n'
const branch = (card: string) => focusFile({ kind: 'branch', card })
const onCard = (files: Record<string, string>, card: string, text: string) => ({ ...files, ...branch(card), [`${CWD}/docs/fixy/${card}/ODNOGA.md`]: text })
const cyc = (names: string[]) => JSON.stringify([{ id: 't1', title: names[0], dependsOn: ['t2'] }, { id: 't2', title: names[1], dependsOn: ['t1'] }])
const dup = (names: string[]) => JSON.stringify([{ id: 't1', title: names[0] }, { id: 't1', title: names[1] }])
const noId = JSON.stringify([{ title: 'x' }])
const crewErrors = (files: Record<string, string>, names: string[]) => ({
  ...files,
  [`${CWD}/.claude/relai/work/CREW/2026-12-01_100000/zadania.json`]: cyc(names),
  [`${CWD}/.claude/relai/work/CREW/2026-12-02_100000/zadania.json`]: dup(names),
  [`${CWD}/.claude/relai/work/CREW/2026-12-03_100000/zadania.json`]: noId,
  [`${CWD}/.claude/relai/work/CREW/2026-12-04_100000/zadania.json`]: '[]',
})
const planStatus = (word: string, polish: string) => ({
  english: englishWith(['PENDING', 'PENDING', 'PENDING'], `**${word} 2026-12-20**`),
  polish: { ...POLISH, [`${CWD}/docs/plany/PANEL_X/STATUS.md`]: POLISH[`${CWD}/docs/plany/PANEL_X/STATUS.md`]!.replace(/\*\*W TOKU\*\*|\*\*ZAAKCEPTOWANY[^*]*\*\*/, `**${polish} 2026-12-20**`).replace(/W TOKU|ZREALIZOWANY[ 0-9-]*|GOTOWY DO STARTU/g, 'OCZEKUJE') },
})
const EMPTY_EN = { ...ENGLISH, [STATUS_EN]: '# STATUS — plan PANEL_X\n\nPlan: [PLAN.html](PLAN.html) · **AWAITING APPROVAL**\n\n| Stage | Name | Status |\n|---|---|---|\n' }
const EMPTY_PL = { ...POLISH, [`${CWD}/docs/plany/PANEL_X/STATUS.md`]: '# STATUS — plan PANEL_X\n\nPlan: [PLAN.html](PLAN.html) · **DO AKCEPTACJI**\n\n| Etap | Nazwa | Status |\n|---|---|---|\n' }
const sections = async (ui: Ui2) => {
  for (const key of ['fold-map:active', 'fold-map:crew', 'fold-map:packets', 'fold-map:outside']) if (await ui.find({ key })) await ui.press({ key })
}

const EXTRA: Screen[] = [
  { name: 'Map: a branch with packets', tab: 'map', english: onCard(ENGLISH, 'SIDE_ROAD', CARD_EN), polish: onCard(POLISH, 'BOCZNA', CARD_PL), reach: sections },
  { name: 'Map: a branch without packets or status', tab: 'map', english: onCard(ENGLISH, 'SIDE_ROAD', '# Branch\n'), polish: onCard(POLISH, 'BOCZNA', '# Odnoga\n') },
  { name: 'Map: a branch whose card is gone', tab: 'map', english: { ...ENGLISH, ...branch('GHOST') }, polish: { ...POLISH, ...branch('DUCH') } },
  { name: 'Map: crew runs that cannot be planned', tab: 'map', english: crewErrors(ENGLISH, ['Core work', 'Core checks']), polish: crewErrors(POLISH, ['Praca', 'Sprawdzenie']), reach: sections },
  { name: 'Map: a plan on hold', tab: 'map', ...planStatus('ON HOLD', 'WSTRZYMANY'), reach: sections },
  { name: 'Map: a plan awaiting approval', tab: 'map', ...planStatus('AWAITING APPROVAL', 'DO AKCEPTACJI'), reach: sections },
  { name: 'Map: a plan without stages', tab: 'map', english: EMPTY_EN, polish: EMPTY_PL, reach: sections },
  { name: 'Plan bar: a branch', tab: 'bar', english: onCard(ENGLISH, 'SIDE_ROAD', CARD_EN), polish: onCard(POLISH, 'BOCZNA', CARD_PL) },
  { name: 'Plan bar: a plan without stages', tab: 'bar', english: EMPTY_EN, polish: EMPTY_PL },
  { name: 'Plan bar: a plan on hold', tab: 'bar', ...planStatus('ON HOLD', 'WSTRZYMANY') },
  { name: 'Plan bar: outside the plan', tab: 'bar', english: { ...ENGLISH, ...focusFile({ kind: 'outside' }) }, polish: { ...POLISH, ...focusFile({ kind: 'outside' }) } },
  { name: 'Plan bar: outside the plan, narrow', tab: 'bar', columns: 31, english: { ...ENGLISH, ...focusFile({ kind: 'outside' }) }, polish: { ...POLISH, ...focusFile({ kind: 'outside' }) } },
]
// pricing.mjs's sentence is part B's: a list of the project's own takes its place in the map's foot
const PRICES = { [`${CWD}/.claude/relai/panel/cennik.json`]: JSON.stringify({ v: 1, versions: [{ date: '2026-12-23', source: 'API price list', from: Date.UTC(2026, 11, 23), models: { 'claude-opus-5-6': { input: 5, output: 25 } } }] }) }
for (const s of EXTRA) if (s.tab === 'map') { s.english = { ...s.english, ...PRICES }; s.polish = { ...s.polish, ...PRICES } }
const PAIRS = [BAR, CRAFT, FLOW_WORDS, HELP, MAP, SCENE_MAP, SIGNPOST]
describe('screens beyond the guard’s', () => guard(EXTRA, [], PAIRS))

describe('a card with a warning, and the second step of a card', () => {
  test('the bar and the band say it in English', async () => {
    const table = { Box: (p: never) => p, Text: (p: never) => p, Button: (p: never) => p, Svg: (p: never) => p }
    const warned = { title: 'CARD', facts: [{ label: 'x', value: 'y', tone: 'warn' }], state: 'first' } as never
    const second = { title: 'CARD', facts: [], state: 'second' } as never
    const waiting = (card: never) => ({ card, decide: () => undefined, see: () => undefined })
    setLanguage('en')
    try {
      expect(hintOf(warned)).toBe('the card has a warning — “Yes” is in the panel')
      expect(hintOf(second)).toBe('second step — nothing goes ahead without “Yes”')
      const work = { plan: { kind: 'none' }, mention: null } as never
      const drawn = JSON.stringify(band(table as never, true, 100, work, () => undefined, waiting(warned)))
      expect(drawn).toContain('"label":"View"')
      const bar = JSON.stringify(planBar(table as never, { columns: 160, work, waiting: waiting(warned), next: null, points: null, chosen: '', project: null, onStage: () => undefined, onPane: () => undefined }))
      expect(bar).toContain('View')
      expect(bar).not.toContain('Zobacz')
    } finally { setLanguage('pl') }
  })
})

// ---------- states behind a press or a long list ----------
const oldPlans = (count: number, dir: string, head: string, stage: string) => Object.fromEntries(Array.from({ length: count }, (_, i) => [`${CWD}/${dir}/OLD_${i}/STATUS.md`, `# STATUS — plan OLD_${i}\n\nPlan: [PLAN.html](PLAN.html) · **${head} 2026-09-${10 + i}**\n\n${stage}\n`]))
const OLD_EN = () => ({ ...ENGLISH, ...oldPlans(10, 'docs/archive/plans', 'COMPLETED', '| Stage | Name | Status |\n|---|---|---|\n| E1 | Stone | COMPLETED 2026-09-24 |') })
const heard = async (ui: Ui2) => heardIn(await ui.drawn()).map((h) => h.text)
const openMap = async ($: Parameters<typeof open>[0], columns = 100) => { const ui = await open($, columns); await ui.press({ key: 'tab-map' }); return ui }

describe('a count of one', () => {
  test('the bar says "0 of 1 check", the Polish one what it always said', () => {
    const table = { Box: (p: never) => p, Text: (p: never) => p, Button: (p: never) => p, Svg: (p: never) => p }
    const stage = { id: 'E1', name: 'Stone', status: 'W TOKU' }
    const work = { plan: { kind: 'ok', plan: 'PANEL_X', statusPath: 'x', planStatus: null, stage, stages: 1, closed: 0, list: [stage] }, unit: 'etapów', mention: null, focus: null, isAsking: false } as never
    const said = (total: number) => JSON.stringify(planBar(table as never, { columns: 160, work, waiting: null, next: null, points: { stage: 'E1', done: 0, total }, chosen: '', project: null, onStage: () => undefined, onPane: () => undefined }))
    expect(said(1)).toContain('"0 z 1 punktów"')
    setLanguage('en')
    try {
      expect(said(1)).toContain('"0 of 1 check"')
      expect(said(3)).toContain('"0 of 3 checks"')
    } finally { setLanguage('pl') }
  })

  test('the map says "0 of 1 packet done" and "1 of 2 packets done"', async ($, on) => {
    const host = tabsWorld(on, onCard(ENGLISH, 'SIDE_ROAD', '# Branch\n\nStatus: **OPEN**\n\n- [ ] Z1 first\n'))
    for (const [text, words] of [[null, '0 of 1 packet done'], [CARD_EN, '1 of 2 packets done']] as const) {
      if (text !== null) host.disk = onCard(ENGLISH, 'SIDE_ROAD', text)
      const ui = await openMap($)
      expect((await heard(ui)).join('\n')).toContain(words)
      await ui.unmount()
    }
  })
})

describe('states behind a press', () => {
  test('a long archive: "Show older" and "Show less"', async ($, on) => {
    tabsWorld(on, OLD_EN())
    const ui = await openMap($)
    await ui.press({ key: 'fold-map:archive' })
    expect((await heard(ui)).join('\n')).toContain('Show older: 2')
    await ui.press({ key: 'fold-map:archive-all' })
    expect((await heard(ui)).join('\n')).toContain('Show less')
  })

  test('the branches of the plan are counted in English, more than one too', async ($, on) => {
    tabsWorld(on, { ...ENGLISH, [STATUS_EN]: ENGLISH[STATUS_EN]! + '\n| OTHER_ROAD | Another way | E2 | OPEN |' })
    const ui = await openMap($)
    expect((await heard(ui)).join('\n')).toContain('2 branches, 2 open')
  })

  test('a phrase written two ways is joined by "or"', async ($, on) => {
    tabsWorld(on, { ...ENGLISH, [`${CWD}/docs/COMMANDS.md`]: SHEET_EN.replace('| “status check” |', '| “status check” / “how are we” |') })
    const ui = await open($)
    await ui.press({ key: 'tab-help' })
    await ui.press({ key: 'fold-help:effects' })
    expect((await heard(ui)).join('\n')).toContain('“status check” or “how are we”')
  })

  test('a closed plan with no stages: the bar says "done", in Polish "zrealizowany"', async () => {
    const table = { Box: (p: never) => p, Text: (p: never) => p, Button: (p: never) => p, Svg: (p: never) => p }
    const work = { plan: { kind: 'ok', plan: 'PANEL_X', statusPath: 'x', planStatus: 'ZREALIZOWANY', stage: null, stages: 0, closed: 0, list: [] }, unit: 'etapów', mention: null, focus: null, isAsking: false } as never
    const draw = () => JSON.stringify(planBar(table as never, { columns: 160, work, waiting: null, next: null, points: null, chosen: '', project: null, onStage: () => undefined, onPane: () => undefined }))
    const letters = (tree: string) => [...tree.matchAll(/"source":"((?:[^"\\]|\\.)*)"/g)].flatMap((m) => drawnWords(JSON.parse(`"${m[1]}"`))).map((d) => d.words).join(' ') + tree
    expect(letters(draw())).toContain('zrealizowany')
    setLanguage('en')
    try {
      const said = letters(draw())
      expect(said).toContain('done')
      expect(said).not.toContain('zrealizowany')
    } finally { setLanguage('pl') }
  })

  test('the drawn road says how many stages are done, in English', async () => {
    setLanguage('en')
    try {
      const stages = [{ id: 'E1', state: 'done' as const }, { id: 'E2', state: 'now' as const }]
      let body = ''
      for (const px of [400, 600, 750, 900]) {
        const scene = sceneMap({ px, stages: stages.length, closed: 1, branches: [], tiles: (n: number) => roadTiles(stages, 'E2', 'E2', n) })
        const svg = (scene as { svg?: string } | null)?.svg ?? ''
        body += [...drawnWords(svg.replaceAll("'", '"')).map((d) => d.words), ...trailWords(svg)].join(' ') + ' '
      }
      const said = body.split(' ')
      expect(said).toContain('done')
      expect(said.join(' ')).not.toContain('zamkni')
    } finally { setLanguage('pl') }
  })

  test('merging into a damaged file is refused in English', async ($, on) => {
    const RUN_FILE = `${CWD}/.claude/relai/work/CREW/2026-12-20_120000/zadania.json`
    const host = tabsWorld(on, { ...ENGLISH, [RUN_FILE]: JSON.stringify([{ id: 't1', title: 'Core work' }, { id: 't2', title: 'Core checks' }]) })
    const ui = await openMap($)
    await ui.press({ key: 'fold-map:crew' })
    await ui.press({ key: 'pick-2026-12-20_120000/t1' })
    await ui.press({ key: 'pick-2026-12-20_120000/t2' })
    host.disk[`${CWD}/.claude/relai/panel/scalenia.json`] = 'not json'
    await ui.press({ key: 'merge-2026-12-20_120000' })
    expect((await heard(ui)).join('\n')).toContain('the file is damaged')
  })
})
