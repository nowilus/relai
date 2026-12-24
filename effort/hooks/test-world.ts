// The engine beneath the mod, for its tests: files, the judge, the card and the clock.
import { mock } from 'claude-code/testing'
import type { On } from 'claude-code'

export const CWD = 'C:/proj'
export const HOME = 'C:/Users/T'
export const settingsOf = (...rows: string[]): string =>
  ['Wersja RelAI: 3.8.0', '| Data | Czego dotyczy | Decyzja |', '|---|---|---|', '| 2026-11-11 | Mody oszczędzania | zgoda |', ...rows, ''].join('\n')
export const POLISH = '| 2026-08-07 | Język projektu | Polski (dokumentacja PL, kod EN) |'
export const HUMAN = { kind: 'composer' }

/** A task of exactly n characters. */
export const task = (n: number, word = 'Count files '): string => word.repeat(Math.ceil(n / word.length)).slice(0, n - 1).trimEnd().padEnd(n, '.')
export const LONG = task(600)

type Judge = { isAnswered: boolean, text: string, reason?: string, usage?: unknown }
export type WorldOptions = { twin?: boolean, consent?: boolean, home?: string, exitCode?: number, homeThrows?: boolean, settings?: string, store?: Record<string, unknown> }

export function world(on: On, options: WorldOptions = {}) {
  const settings = options.settings ?? settingsOf()
  const disk: Record<string, string> = {
    [`${CWD}/docs/USTAWIENIA.md`]: options.consent === false ? settings.replace('zgoda', 'brak zgody') : settings,
    [`${HOME}/.claude/settings.json`]: JSON.stringify({ enabledPlugins: { 'effort-optimizer@token-saving-mods': !!options.twin } }),
  }
  const w = {
    disk,
    store: { ...options.store } as Record<string, unknown>,
    calls: 0, cards: 0, steps: [] as string[], session: 'test',
    // The judge's answer, and the reading of a typed reply (its system prompt says "A card asked")
    answer: { isAnswered: true, text: '{"level":"low","why":"simple"}' } as Judge,
    intent: { isAnswered: true, text: '{"action":"unclear","level":"none","scope":"answer"}' } as Judge,
    intents: 0,
    // What the person does with the card: a label or own words, null = closes it
    reply: 'Switch for this answer' as string | null,
    questions: [] as any[],
    reads: [] as string[], writes: [] as string[], toasts: [] as string[], statuses: [] as (string | undefined)[], requests: [] as any[],
    duringJudge: null as null | (() => Promise<void>), duringCard: null as null | (() => Promise<void>),
    clock: mock.clock(on, { now: 1_000_000 }),
    records: (): any[] => Object.entries(disk).filter(([p]) => p.includes('/rejestr/')).flatMap(([, text]) => text.trim().split('\n').map((line) => JSON.parse(line))),
  }
  const key = (p: string) => p.replace(/\\/g, '/')
  on('store.get', ($, e) => ({ value: w.store[e.key] }) as never)
  on('store.set', ($, e) => { w.store[e.key] = e.value; return { value: undefined } })
  on('session.start', ($, e) => ({ cwd: e.cwd }))
  on('session.id', () => ({ value: w.session }))
  on('fs.read', ($, e) => { w.reads.push(key(e.path)); return (key(e.path) in disk ? { value: disk[key(e.path)] ?? '' } : { deny: 'ENOENT' }) as never })
  on('fs.write', ($, e) => { w.writes.push(key(e.path)); disk[key(e.path)] = e.text; return { value: undefined } })
  on('fs.exists', ($, e) => ({ value: key(e.path) in disk }))
  on('process.run', () => options.homeThrows ? { deny: 'home failed' } : { value: { exitCode: options.exitCode ?? 0, stdout: options.home ?? HOME, stderr: '' } } as never)
  on('command.register', () => ({ value: undefined }) as never)
  on('prompt.submit', ($, e) => ({ text: (e as any).text }) as never)
  on('model.complete', async ($, e) => {
    if (String((e as any).system).startsWith('A card asked')) { w.intents++; w.requests.push(e); return { value: w.intent } as never }
    w.calls++; w.requests.push(e); await w.duringJudge?.(); return { value: w.answer } as never
  })
  on('tool.call', async ($, e) => {
    w.cards++
    const questions = (e as any).questions
    w.questions.push(questions[0])
    await w.duringCard?.()
    if (w.reply === null) return { deny: 'dismissed' } as never
    return { result: { questions, answers: { [questions[0].question]: w.reply } } } as never
  })
  on('ui.log', () => ({ value: undefined }) as never)
  on('ui.toast', ($, e) => { w.toasts.push(String((e as any).text)); return { value: undefined } as never })
  on('ui.status', ($, e) => { w.statuses.push((e as any).text); return { value: undefined } as never })
  on('command.run', ($, e) => ({ text: `ran ${e.command}` }) as never)
  on('turn.complete', ($, e) => ({ text: (e as any).answer || '' }) as never)
  on('turn.step', async function* ($, e) { w.steps.push(String((e as any).effort)); return { turnId: (e as any).turnId, index: (e as any).index, answer: '', toolUses: [], stopReason: 'end_turn' } as never })
  return w
}

export const start = ($: any) => $.session.start({ cwd: CWD } as never)
export const say = ($: any, text: string, extra: object = {}) => $.prompt.submit({ text, origin: HUMAN, ...extra } as never)
export const run = ($: any, command: string, args = '', origin: object = HUMAN) => $.command.run({ command, args, origin } as never)

export async function step($: any, { agentId, turnId = 't', effort = 'high' }: { agentId?: string, turnId?: string, effort?: string } = {}) {
  const g = $.turn.step({ turnId, index: 0, model: 'opus', effort, messageCount: 1, ...(agentId ? { agentId } : {}) } as never)
  if (g && typeof g.next === 'function') { let v = await g.next(); while (!v.done) v = await g.next() } else await g
}
export const finish = ($: any, turnId = 't') => $.turn.complete({ turnId, answer: 'Done' } as never)

export const mountPane = ($: any, columns = 80, surface: 'desktop' | 'vscode' | 'terminal' = 'desktop') => $.ui.mount({ plugin: 'relai-effort', component: 'Pane', requestId: 'relai-effort', props: { title: 'RelAI Effort', isFocused: false, bodyColumns: columns, placement: 'dock', scroll: { offset: 0, bodyRows: 40 }, view: {} }, surface, viewport: { columns, rows: 40 } } as never)
