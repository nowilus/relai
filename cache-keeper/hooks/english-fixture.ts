import { mock, type TestBody } from 'claude-code/testing'
import type { On, TurnStepResult } from 'claude-code'
import { mockCacheConfig } from './config-fixture'
import { drawnWords } from './drawn-fixture'

// Test-only: the cache bar, its cards, commands and prompts in a project of either language (USPRAWNIENIA_PANELU E7).
// One screen is one state of the mod; `heard` is every word a person can meet on it: drawn, read, heard from a screen
// reader, shown under the pointer, said on a card, in a toast or by a command, and sent to the chat. Cards are answered
// by the place of an option, never by its words, so one script walks both languages.

export type Engine = Parameters<TestBody>[0]
export type Lang = 'pl' | 'en'
export type Surface = 'desktop' | 'terminal' | 'vscode'
export const SURFACES: readonly Surface[] = ['desktop', 'terminal', 'vscode']

const NOW = Date.UTC(2026, 9, 11, 12)
const USUAL = { fills: false, clearFails: false, writeFails: false, compactAt: 0, ping: 'ok', whileAsked: null } as const
const MIN = 60_000
const ROOT = 'C:/proj'
export const RESUME_FILE = `${ROOT}/.claude/relai/wznowienie/proj.md`

// As many bytes in both languages: an estimated start layer counts them
export const SETTINGS: Record<Lang, Record<string, string>> = {
  pl: { [`${ROOT}/docs/USTAWIENIA.md`]: '# USTAWIENIA\n\nWersja RelAI: 3.13.1\n\n| Data | Czego dotyczy | Decyzja |\n|---|---|---|\n' },
  en: { [`${ROOT}/docs/SETTINGS.md`]: '# SETTINGS\n\nRelAI version: 3.13.1\n\n| Date | Concerns | Decision |\n|---|---|---|\n\n\n\n\n\n' },
}

// The clock only goes on, so the second language of a test starts later than the first: its limits reset as long after
let startedAt = NOW
type Limit = { kind: string, percentUsed: number, resetsAt?: string }
export const five = (percentUsed: number, resetIn = 60 * MIN): Limit => ({ kind: 'five_hour', percentUsed, resetsAt: new Date(startedAt + resetIn).toISOString() })
export const week = (percentUsed: number, resetIn = 3 * 24 * 60 * MIN): Limit => ({ kind: 'seven_day', percentUsed, resetsAt: new Date(startedAt + resetIn).toISOString() })

/** How a card is answered: the place of an option, words typed by hand, or dismissed. */
export type Answer = number | string | null

export type World = {
  disk: Record<string, string>, said: { where: string, text: string }[], sent: string[], answers: Answer[],
  limits: Limit[], cost: number | null, tokens: number, window: number, git: string, kept: Map<string, unknown>,
  cacheRead: number, output: number, turns: number, compact: 'ok' | 'skip', submitFails: boolean,
  clock: { advance: (ms: number) => Promise<void> }, run: number, no: number,
  // What the app may do besides: put words into the composer, refuse /clear or a write, compact by itself at a size,
  // answer a ping or not; and what happens while a card waits for its answer
  fills: boolean, clearFails: boolean, writeFails: boolean, compactAt: number, ping: 'ok' | 'none' | 'missed', whileAsked: (() => Promise<unknown>) | null,
  /** From here on a limit resets counted from this moment. */
  startRun: () => void,
}

export function world(on: On): World {
  const w = {
    disk: {}, said: [], sent: [], answers: [], limits: [], cost: 1.5, tokens: 183_010, window: 200_000, git: '',
    kept: new Map<string, unknown>(), cacheRead: 180_000, output: 2_000, turns: 5, compact: 'ok', submitFails: false, run: 0, no: 0, ...USUAL,
  } as unknown as World
  const say = (where: string, ...texts: unknown[]) => { for (const t of texts) if (typeof t === 'string' && t.trim()) w.said.push({ where, text: t }) }
  mockCacheConfig(on, undefined, [], { described: (text) => say('command description', text) })
  const clock = mock.clock(on, { now: NOW })
  let now = NOW
  w.clock = { advance: (ms) => { now += ms; return clock.advance(ms) } }
  w.startRun = () => { startedAt = now }
  startedAt = NOW
  on('store.get', ($, e) => ({ value: w.kept.get(e.key) as never }))
  on('store.set', ($, e) => { w.kept.set(e.key, e.value); return { value: undefined } })
  on('store.delete', ($, e) => { w.kept.delete(e.key); return { value: undefined } })
  mock.env(on, {})
  const key = (p: string) => p.replace(/\\/g, '/')
  on('fs.exists', ($, e) => ({ value: key(e.path) in w.disk }))
  on('fs.read', ($, e) => (key(e.path) in w.disk ? { value: w.disk[key(e.path)] ?? '' } : { deny: 'ENOENT ' + e.path }))
  on('fs.write', ($, e) => { if (w.writeFails) return { deny: 'EBUSY ' + e.path }; w.disk[key(e.path)] = e.text; return { value: undefined } })
  on('session.start', ($, e) => ({ cwd: e.cwd }))
  on('session.end', ($, e) => ({ sessionId: e.sessionId }))
  on('session.cwd', () => ({ value: ROOT }))
  on('session.id', () => ({ value: `s${w.run}` }))
  on('session.model', () => ({ value: 'claude-opus-5-5' }))
  on('session.turns', () => ({ value: w.turns }))
  on('session.usage', () => ({ value: { startedAt: NOW, context: { tokens: w.tokens, window: w.window, ...(w.compactAt ? { breakdown: { isAutoCompactEnabled: true, autoCompactThreshold: w.compactAt } } : {}) } as never, rateLimits: w.limits as never, ...(w.cost === null ? {} : { cost: { usd: w.cost } }) } }))
  on('session.compact', () => (w.compact === 'skip' ? { skip: 'vetoed' } : { messages: [{ role: 'user', text: 'summary', toolUses: [] }] }) as never)
  on('session.measure', ($, e) => ({ changed: e.changed }))
  on('turn.start', ($, e) => ({ turnId: e.turnId }))
  on('turn.complete', ($, e) => ({ text: e.answer }))
  on('ui.toast', ($, e) => { say('toast', e.text); return { value: undefined } as never })
  on('ui.status', () => ({ value: undefined }) as never)
  on('command.run', () => { if (w.clearFails) throw new Error('closed'); return { text: '' } })
  on('prompt.submit', ($, e) => {
    if (w.submitFails) throw new Error('closed')
    w.sent.push(e.text)
    return { text: e.text }
  })
  on('prompt.fill', () => ({ isFilled: w.fills }) as never)
  on('process.run', () => ({ value: { exitCode: 0, stdout: w.git, stderr: '' } }) as never)
  on('model.fork', () => ({ value: { isAnswered: w.ping !== 'none', usage: { input_tokens: 10, output_tokens: 1, cache_read_input_tokens: w.ping === 'missed' ? 0 : 183_000, cache_creation_input_tokens: w.ping === 'missed' ? 183_000 : 0 } } }) as never)
  on('tool.call', async ($, e) => {
    const questions = (e as unknown as { questions: { question: string, header?: string, options?: (string | { label: string })[] }[] }).questions
    const q = questions[0]!
    const options = (q.options ?? []).map((o) => (typeof o === 'string' ? o : o.label))
    say('card', q.question, q.header, ...options)
    const a = w.answers.shift() ?? null
    await w.whileAsked?.()
    if (a === null) throw new Error('dismissed')
    return { result: { questions, answers: { [q.question]: typeof a === 'number' ? options[a] ?? '' : a } } } as never
  })
  on('ui.render', { component: 'AbovePrompt' }, ($, e) => {
    const { Box, Text } = $.ui.resolve(e)
    return Box({ key: 'engine', children: [Text({ children: ['engine'] })] })
  })
  on('turn.step', async function* ($, e) {
    const result: TurnStepResult = {
      turnId: e.turnId, index: e.index, answer: '', toolUses: [], stopReason: 'end_turn',
      usage: { input_tokens: 10, output_tokens: w.output, cache_read_input_tokens: w.cacheRead, cache_creation_input_tokens: 3_000, model: 'claude-opus-5-5' },
    }
    return result
  })
  return w
}

export const start = ($: Engine) => $.session.start({ cwd: ROOT, surface: 'desktop', isInteractive: true })

/** A main turn that ends with `answer`, and the moment the limit card would follow it. */
export async function turn($: Engine, w: World, answer = 'ok', reason = 'answer') {
  w.no += 1
  const id = `t${w.no}`
  const s = $.turn.step({ turnId: id, index: 0, model: 'claude-opus-5-5', messageCount: 1 })
  for await (const _chunk of s) { /* the chunks are the engine's */ }
  await s.result
  await $.turn.complete({ answer, durationMs: 5000, isAborted: false, turnId: id, reason } as never)
  await w.clock.advance(500)
}

export async function run($: Engine, w: World, command: string, args = '') {
  const r = await $.command.run({ command, args } as never) as { text?: string }
  w.said.push({ where: `/${command} ${args}`, text: String(r.text ?? '') })
  await w.clock.advance(100)
}

export async function send($: Engine, w: World, text: string) {
  const r = await $.prompt.submit({ text, asUser: true, origin: { kind: 'composer' } } as never) as { drop?: string }
  if (r?.drop) w.said.push({ where: 'drop', text: r.drop })
  await w.clock.advance(200)
}

export const BAND = (surface: Surface, columns: number) => ({
  plugin: 'relai-cache-keeper', surface, component: 'AbovePrompt',
  props: { hasSurvey: false, isWorking: false, maxRows: 10, bodyColumns: columns, scroll: { offset: 0, bodyRows: 9 }, view: {} },
}) as never

/** A press on the bar of the desktop, the same key on every surface. */
export async function press($: Engine, w: World, key: string) {
  const ui = await $.ui.mount(BAND('desktop', 140))
  await ui.press({ key })
  await w.clock.advance(300)
  await ui.unmount()
}

export type Heard = { where: string, text: string }
const tooltips = (svg: string) => [...svg.matchAll(/<title>([^<]*)<\/title>/g)].map((m) => m[1] ?? '')
/** Every word the person can meet in a tree: read, heard from a reader of the screen, or shown under the pointer. */
export function heardIn(tree: unknown): Heard[] {
  const out: Heard[] = []
  const add = (where: string, ...texts: unknown[]) => { for (const t of texts) if (typeof t === 'string' && t.trim()) out.push({ where, text: t }) }
  const walk = (node: unknown): void => {
    if (typeof node === 'string') { add('text', node); return }
    if (!node || typeof node !== 'object') return
    const n = node as { type?: string, key?: unknown, props?: Record<string, unknown>, children?: unknown[] }
    const p = n.props ?? {}
    const at = `${n.type} ${String(n.key ?? p.key ?? '')}`.trim()
    add(at, p.label, p.placeholder, p.alt, p.title, p.description)
    if (n.type === 'Svg') {
      const svg = String(p.source ?? '')
      add(`${at} (letters)`, ...drawnWords(svg).map((d) => d.words))
      add(`${at} (tooltip)`, ...tooltips(svg))
    }
    for (const k of n.children ?? []) walk(k)
  }
  walk(tree)
  return out
}

// An hour, with its day in the manner of either language: the second language of a test runs later, so its hours differ
const HOUR = /(?:(?:\d{1,2}\.\d{2}|\d{4}-\d{2}-\d{2}) )?\d{2}:\d{2}/g
const FIGURE = /\d+(?:\.\d+)*/g
// The source of a price list is a Polish sentence with a date of its own, so an English project does not hear it
const PRICE_LINE = /^(?:Cennik|Prices): .*$/gm
/** Without the alt of a drawing that only repeats its letters: a line broken elsewhere would put the repeats in another order. */
const heardOnce = (heard: readonly Heard[]): Heard[] => heard.filter((h, i) => {
  if (h.where !== 'Svg') return true
  const after = heard.slice(i + 1)
  const end = after.findIndex((x) => x.where !== 'Svg (letters)')
  return after.slice(0, end < 0 ? after.length : end).map((x) => x.text).join(' ') !== h.text
})
/** Every figure of a screen in the order it is met; the words of the two languages differ, the figures must not. */
export const figuresOf = (heard: readonly Heard[]): string[] =>
  heardOnce(heard).filter((h) => h.where !== 'command description').map((h) => h.text).join(' ').replace(PRICE_LINE, '').replace(HOUR, '').replace(/(\d),(\d)/g, '$1.$2').match(FIGURE) ?? []

export type Screen = { name: string, build: ($: Engine, w: World) => Promise<unknown>, columns?: number, noBar?: boolean }

const usual = async ($: Engine, w: World) => {
  w.limits = [five(40), week(20)]
  await start($)
  await turn($, w)
}

// A conversation that a fresh session would pay off for: a small start layer, a big context, a measured limit pace
const payingOff = async ($: Engine, w: World) => {
  w.kept.set(`start:${ROOT}`, { tokens: 8_000, date: '2026-10-10' })
  w.cacheRead = 900_000
  w.tokens = 903_000
  w.window = 1_000_000
  w.output = 200
  w.limits = [five(10), week(5)]
  await start($)
  await turn($, w)
  w.limits = [five(14), week(5)]
  await turn($, w)
}

const overLimit = async ($: Engine, w: World, answers: Answer[], limits: Limit[] = [five(91), week(99)]) => {
  w.limits = limits
  w.git = ' M a.ts\n'
  w.answers = answers
  await start($)
  await turn($, w)
  await w.clock.advance(500)
}

// The first card of a session asks for the threshold (dismissed), then the limit card: its second option saves the work
const saving = async ($: Engine, w: World) => {
  await overLimit($, w, [null, 1])
}
const saved = async ($: Engine, w: World) => {
  await overLimit($, w, [null, 1], [five(91)])
  w.disk[RESUME_FILE] = '# Resume'
  await turn($, w, 'done\n\nZAPIS GOTOWY')
}

const handedOff = async ($: Engine, w: World) => {
  await usual($, w)
  await run($, w, 'relai-cache-keeper-handoff')
  await turn($, w, 'PRZEKAZANIE GOTOWE\nHANDOFF READY')
}
/** The chat is taken while a card waits: a turn starts before the answer. */
const taken = ($: Engine) => async () => { await $.turn.start({ turnId: 'other' } as never) }

export const SCREENS: readonly Screen[] = [
  { name: 'calm', build: usual },
  { name: 'calm, the event dismissed', build: async ($, w) => { await usual($, w); await press($, w, 'stay') } },
  { name: 'calm, narrow', build: usual, columns: 31 },
  { name: 'nothing known', build: async ($, w) => { w.cost = null; w.window = 0; w.tokens = 0; w.cacheRead = 0; await start($); await turn($, w) } },
  { name: 'limits past their thresholds', build: async ($, w) => { w.limits = [five(96), week(99)]; await start($); await turn($, w) } },
  { name: 'auto-compact is next', build: async ($, w) => { w.tokens = 199_000; w.limits = [five(40, -1), week(20)]; await start($); await turn($, w) } },
  { name: 'cooling', build: async ($, w) => { await usual($, w); await w.clock.advance(52 * MIN) } },
  { name: 'last minute', build: async ($, w) => { await usual($, w); await w.clock.advance(59.6 * MIN) } },
  { name: 'cold', build: async ($, w) => { await usual($, w); await w.clock.advance(70 * MIN); await run($, w, 'relai-cache-keeper') } },
  { name: 'kept warm', build: async ($, w) => { await usual($, w); await press($, w, 'stay'); await run($, w, 'relai-cache-keeper-keepwarm', '2'); await w.clock.advance(53 * MIN); await run($, w, 'relai-cache-keeper') } },
  { name: 'keep-warm off', build: async ($, w) => { await usual($, w); await press($, w, 'stay'); await run($, w, 'relai-cache-keeper-keepwarm', '2'); await press($, w, 'stop'); await run($, w, 'relai-cache-keeper-keepwarm', '1'); await run($, w, 'relai-cache-keeper-keepwarm', 'off') } },
  { name: 'keep-warm stopped by the limit', build: async ($, w) => { await usual($, w); await run($, w, 'relai-cache-keeper-keepwarm', '2'); w.limits = [five(95)]; await w.clock.advance(53 * MIN) } },
  { name: 'keep-warm with nothing to keep, then too late', build: async ($, w) => { await start($); await run($, w, 'relai-cache-keeper-keepwarm'); await turn($, w); await w.clock.advance(61 * MIN); await run($, w, 'relai-cache-keeper-keepwarm') } },
  { name: 'a new session pays off', build: async ($, w) => { await payingOff($, w); await run($, w, 'relai-cache-keeper') } },
  { name: 'a new session pays off, narrow', build: payingOff, columns: 31 },
  { name: 'a new session pays off, no pace', build: async ($, w) => { w.kept.set(`start:${ROOT}`, { tokens: 8_000, date: '2026-10-10' }); w.cacheRead = 900_000; w.tokens = 903_000; w.window = 1_000_000; w.output = 200; await start($); await turn($, w); await run($, w, 'relai-cache-keeper') } },
  { name: 'a new session not worth it', build: async ($, w) => { await usual($, w); await run($, w, 'relai-cache-keeper', 'zwrot 1'); await w.clock.advance(70 * MIN); await run($, w, 'relai-cache-keeper') } },
  { name: 'a small conversation, estimated start', build: async ($, w) => { w.disk[`${ROOT}/CLAUDE.md`] = 'x'.repeat(400_000); w.cacheRead = 40_000; w.tokens = 43_000; await start($); await turn($, w); await run($, w, 'relai-cache-keeper') } },
  { name: 'hand-off running', build: async ($, w) => { await usual($, w); await run($, w, 'relai-cache-keeper-handoff'); await run($, w, 'relai-cache-keeper-handoff'); } },
  { name: 'hand-off ready', build: async ($, w) => { await usual($, w); await run($, w, 'relai-cache-keeper-handoff'); await turn($, w, 'PRZEKAZANIE GOTOWE\nHANDOFF READY'); await run($, w, 'relai-cache-keeper-handoff') } },
  { name: 'hand-off continued', build: async ($, w) => { await usual($, w); await run($, w, 'relai-cache-keeper-handoff'); w.answers = [0]; await turn($, w, 'PRZEKAZANIE GOTOWE\nHANDOFF READY') } },
  { name: 'hand-off not confirmed', build: async ($, w) => { await usual($, w); await run($, w, 'relai-cache-keeper-handoff'); await turn($, w, 'no marker'); await run($, w, 'relai-cache-keeper-handoff', 'dalej') } },
  { name: 'hand-off not sent', build: async ($, w) => { await usual($, w); w.submitFails = true; await run($, w, 'relai-cache-keeper-handoff') } },
  { name: 'no request yet', build: async ($, w) => { await start($); await run($, w, 'relai-cache-keeper'); await run($, w, 'relai-cache-keeper-keepwarm', 'off') } },
  { name: 'the cleared chat that could not be sent to', build: async ($, w) => { await usual($, w); await run($, w, 'relai-cache-keeper-handoff'); await turn($, w, 'PRZEKAZANIE GOTOWE\nHANDOFF READY'); w.submitFails = true; await run($, w, 'relai-cache-keeper-handoff', 'dalej') } },
  { name: 'the first limit card', build: async ($, w) => { await overLimit($, w, [null, null]) } },
  { name: 'the first limit card, one window', build: async ($, w) => { await overLimit($, w, [0, 0, 0], [five(91)]) } },
  { name: 'work on', build: async ($, w) => { await overLimit($, w, [null, 0]) } },
  { name: 'not asked again', build: async ($, w) => { await overLimit($, w, [null, 2]) } },
  { name: 'saving', build: saving },
  { name: 'saved, waiting', build: saved },
  { name: 'saved, waiting for the week', build: async ($, w) => { await saving($, w); w.disk[RESUME_FILE] = '# Resume'; await turn($, w, 'ZAPIS GOTOWY') } },
  { name: 'saved, the reset passed', build: async ($, w) => { await saved($, w); await w.clock.advance(61 * MIN) } },
  { name: 'the save cut short', build: async ($, w) => { await saving($, w); await turn($, w, 'no marker') } },
  { name: 'a hand-off asked while a save runs', build: async ($, w) => { await saving($, w); await run($, w, 'relai-cache-keeper-handoff') } },
  { name: 'resume declined, then resumed', build: async ($, w) => { await saved($, w); await w.clock.advance(61 * MIN); w.answers = [1]; await press($, w, 'resume'); w.answers = [0]; await press($, w, 'resume') } },
  { name: 'resume cut off', build: async ($, w) => { await saved($, w); await w.clock.advance(61 * MIN); w.answers = [0]; await press($, w, 'resume'); await turn($, w, '', 'aborted') } },
  { name: 'save discarded', build: async ($, w) => { await saved($, w); await w.clock.advance(61 * MIN); w.answers = [1]; await press($, w, 'discard'); w.answers = [0]; await press($, w, 'discard') } },
  { name: 'thresholds by command', noBar: true, build: async ($, w) => {
    await usual($, w)
    w.answers = [0, 0]
    await run($, w, 'relai-cache-keeper', 'limit-warn')
    w.answers = [1]
    await run($, w, 'relai-cache-keeper', 'limit-warn-week 97')
    w.answers = ['abc']
    await run($, w, 'relai-cache-keeper', 'limit-warn')
    w.answers = [2]
    await run($, w, 'relai-cache-keeper', 'limit-warn 80')
    w.answers = [1]
    await run($, w, 'relai-cache-keeper', 'limit-warn 70')
    await run($, w, 'relai-cache-keeper', 'limit-warn zz')
    await run($, w, 'relai-cache-keeper')
    await run($, w, 'relai-cache-keeper', 'limit-warn 99')
    w.answers = [0]
    await run($, w, 'relai-cache-keeper', 'limit-warn-week 99')
    w.answers = [0]
    await run($, w, 'relai-cache-keeper', 'limit-warn 99')
    await run($, w, 'relai-cache-keeper')
  } },
  { name: 'settings by command', noBar: true, build: async ($, w) => {
    await usual($, w)
    for (const args of ['ttl x', 'straznik x', 'alerty x', 'prog x', 'progi x', 'godziny 99', 'limit 0', 'zwrot 0', 'nothing 1', 'ttl 5', 'straznik off', 'alerty off', 'ttl auto', 'straznik on', 'alerty on']) await run($, w, 'relai-cache-keeper', args)
  } },
  { name: 'cooling toast', noBar: true, build: async ($, w) => { await usual($, w); await w.clock.advance(51 * MIN); await w.clock.advance(5 * MIN) } },
  { name: 'cold send, cancelled', noBar: true, build: async ($, w) => { await usual($, w); await w.clock.advance(70 * MIN); w.answers = [3]; await send($, w, 'go on'); await send($, w, 'go on') } },
  { name: 'cold send, fresh chat', noBar: true, build: async ($, w) => { await usual($, w); await w.clock.advance(70 * MIN); w.answers = [2]; await send($, w, 'go on') } },
  { name: 'cold send, compacted', noBar: true, build: async ($, w) => { await usual($, w); await w.clock.advance(70 * MIN); w.answers = [1]; await send($, w, 'go on') } },
  { name: 'cold send, compacted but not sent', noBar: true, build: async ($, w) => { await usual($, w); await w.clock.advance(70 * MIN); w.answers = [1]; w.submitFails = true; await send($, w, 'go on') } },
  { name: 'cold send, compacted, the message in the composer', noBar: true, build: async ($, w) => { await usual($, w); await w.clock.advance(70 * MIN); w.answers = [1]; w.submitFails = true; w.fills = true; await send($, w, 'go on') } },
  { name: 'auto-compact with room left', build: async ($, w) => { w.compactAt = 187_000; w.tokens = 120_000; w.limits = [five(40), week(20)]; await start($); await turn($, w) } },
  { name: 'resets tomorrow and unknown', build: async ($, w) => { w.limits = [{ kind: 'five_hour', percentUsed: 40 }, week(20, 24 * 60 * MIN)]; await start($); await turn($, w) } },
  { name: 'the cleared chat, the prompt in the composer', build: async ($, w) => { await handedOff($, w); w.submitFails = true; w.fills = true; await run($, w, 'relai-cache-keeper-handoff', 'continue') } },
  { name: 'the chat that could not be cleared', build: async ($, w) => { await handedOff($, w); w.clearFails = true; await run($, w, 'relai-cache-keeper-handoff', 'continue').catch(() => undefined) } },
  { name: 'a hand-off continued while Claude works', build: async ($, w) => { await handedOff($, w); await taken($)(); await run($, w, 'relai-cache-keeper-handoff', 'continue') } },
  { name: 'keep-warm, its time ran out', build: async ($, w) => { await usual($, w); await run($, w, 'relai-cache-keeper-keepwarm', '1'); await w.clock.advance(61 * MIN) } },
  { name: 'keep-warm, a ping with no answer', build: async ($, w) => { await usual($, w); w.ping = 'none'; await run($, w, 'relai-cache-keeper-keepwarm', '2'); await w.clock.advance(53 * MIN) } },
  { name: 'keep-warm, a ping that missed', build: async ($, w) => { await usual($, w); w.ping = 'missed'; await run($, w, 'relai-cache-keeper-keepwarm', '2'); await w.clock.advance(53 * MIN) } },
  { name: 'the limit card with few turns left', build: async ($, w) => { w.limits = [five(70)]; w.git = ' M a.ts\n'; await start($); await turn($, w); w.limits = [five(91)]; w.answers = [null, null]; await turn($, w) } },
  { name: 'the limit card, reset unknown, then saved', build: async ($, w) => { await overLimit($, w, [null, 1], [{ kind: 'five_hour', percentUsed: 91 }]); w.disk[RESUME_FILE] = '# Resume'; await turn($, w, 'ZAPIS GOTOWY') } },
  { name: 'the save that could not be asked for', build: async ($, w) => { w.submitFails = true; await saving($, w) } },
  { name: 'work on, the session file refused', build: async ($, w) => { w.writeFails = true; await overLimit($, w, [null, 0]) } },
  { name: 'a threshold not written, then no table to write it in', noBar: true, build: async ($, w) => {
    await usual($, w)
    w.writeFails = true
    w.answers = [1]
    await run($, w, 'relai-cache-keeper', 'limit-warn 80')
    w.writeFails = false
    w.disk = Object.fromEntries(Object.entries(w.disk).map(([path, text]) => [path, text.split('\n').filter((l) => !l.startsWith('|')).join('\n')]))
    w.answers = [1]
    await run($, w, 'relai-cache-keeper', 'limit-warn 80')
  } },
  { name: 'a threshold asked for while a card waits', noBar: true, build: async ($, w) => {
    await usual($, w)
    w.answers = [null]
    w.whileAsked = async () => { w.whileAsked = null; await run($, w, 'relai-cache-keeper', 'limit-warn-week 97') }
    await run($, w, 'relai-cache-keeper', 'limit-warn')
  } },
  { name: 'resume and discard, the chat taken meanwhile', build: async ($, w) => {
    await saved($, w)
    await w.clock.advance(61 * MIN)
    w.whileAsked = taken($)
    w.answers = [0]
    await press($, w, 'resume')
    await turn($, w)
    w.answers = [0]
    await press($, w, 'discard')
  } },
  { name: 'the request to delete refused', build: async ($, w) => { await saved($, w); await w.clock.advance(61 * MIN); w.submitFails = true; w.answers = [0]; await press($, w, 'discard') } },
  { name: 'a price list of the wrong shape', noBar: true, build: async ($, w) => { w.disk[`${ROOT}/.claude/relai/panel/cennik.json`] = '{"v":1,"versions":[{}]}'; await usual($, w); await run($, w, 'relai-cache-keeper') } },
  { name: 'cold send, compaction vetoed', noBar: true, build: async ($, w) => { w.compact = 'skip'; await usual($, w); await w.clock.advance(70 * MIN); w.answers = [1]; await send($, w, 'go on') } },
]

export type Seen = { heard: Heard[], tree: string }

/** One screen on one surface in a project of one language; its cards, toasts, replies and prompts come with it. */
export async function see($: Engine, w: World, s: Screen, surface: Surface, lang: Lang): Promise<Seen> {
  w.run += 1
  // What the screen before left behind goes: the conversation is cleared, the store and the disk are new
  if (w.run > 1) await $.session.end({ sessionId: `s${w.run - 1}`, reason: 'clear' } as never).catch(() => undefined)
  Object.assign(w, { said: [], sent: [], answers: [], limits: [], cost: 1.5, tokens: 183_010, window: 200_000, git: '', cacheRead: 180_000, output: 2_000, turns: 5, compact: 'ok', submitFails: false, ...USUAL })
  w.kept.clear()
  w.disk = { ...SETTINGS[lang] }
  w.startRun()
  await s.build($, w)
  let tree: unknown = null
  if (!s.noBar) {
    const ui = await $.ui.mount(BAND(surface, s.columns ?? 140))
    tree = await ui.drawn()
    await ui.unmount()
  }
  const heard = [...heardIn(tree), ...w.said, ...w.sent.map((text) => ({ where: 'sent', text }))]
  return { heard, tree: JSON.stringify([tree, w.said, w.sent]).replace(/"(handle|id)":\d+/g, '"$1":0') }
}
