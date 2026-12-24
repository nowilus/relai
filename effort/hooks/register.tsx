import { atom, read, update } from 'claude-code'
import type { Register } from 'claude-code'
import type { View } from '../types'
import { consentRow, hasMarker, isHumanOrigin, isTwinActive, readConsent, settingsCandidates, withConsentRow } from './core/savings-gates.mjs'
import { scanText } from './core/secret-scan.mjs'
import { createLedgerQueue } from './ledger'
import { addUsage, decision, judgeModel, judgeModelId, judgeRequest, parseVerdict, usageOf } from './judge'
import type { HelperUsage, Level } from './judge'
import { drawPane } from './pane'
import type { Action } from './pane'
import { intentRequest, labelReply, levelName, parseIntent } from './reply'
import type { Reply, Scope } from './reply'
import { THRESHOLDS, TIMEOUTS, projectLang, readSettings } from './settings'
import type { Lang, Settings } from './settings'
import { findStagePrompt, isStageCommand, parseStageArgs } from './stage'
import type { StageArgs, StagePrompt } from './stage'
import { textsFor } from './texts'
import { howOf, withinBudget } from './trail-how'

const MOD = 'relai-effort'
const MINUTE = 60_000
const TIMED_OUT = 'relai-effort: timed out'
const EMPTY: View = { session: '', lang: 'en', on: true, auto: false, muted: false, level: null, base: 'unknown', threshold: 600, timeoutMin: 3, status: '' }
const viewState = atom({ plugin: 'relai-effort', key: 'view' } as const, EMPTY, { shape: 'view-1' })

// What one check did, for the ledger: without it nobody can tell how often the card shows (Aneks H, point 1)
type Trace = { proposed: string | null, card: boolean, answer: string | null, detail: string, helper: HelperUsage | null }

let engine: string | null = null // the running Claude Code, for what the trail look may use (trail-how.ts)
let cwd = '', claudeDir = '', root = '', session = 'unknown', previous = '', base = 'unknown', judge = 'sonnet', judgeId = 'sonnet'
let settings: Settings = readSettings(null)
let lang: Lang = 'en', auto = false, muted = false, status = '', consent: 'yes' | 'no' | null = null, twin = false, toldTwin = false
let answerLevel: { level: Level, serial: number, turnId: string | null } | null = null, sequence = 0
let sessionLevel: { level: Level, base: string } | null = null
let pendingStage: StageArgs | null = null, isStageProtected = false
let openCard: { question: string, ms: number, isTimedOut: boolean } | null = null
let queue: ReturnType<typeof createLedgerQueue> | null = null

const t = () => textsFor(lang)
const current = (): string => sessionLevel?.level ?? base
function invalidate() { answerLevel = null; sequence++ }
const live = (serial: number) => settings.on && serial === sequence

async function sync($: any) {
  const next: View = { session, lang, on: settings.on, auto, muted, level: sessionLevel?.level ?? null, base, threshold: settings.threshold, timeoutMin: settings.timeoutMin, status: status || t().none }
  if (JSON.stringify(next) !== JSON.stringify(await read($, viewState))) await update($, viewState, () => next)
}
async function say($: any, text: string) { status = text; await sync($) }

// Footer line: the per-turn override never changes the session /effort shown by the app, so the
// mod names it itself. A status line outlives a reload (P-040 point 6): the first call clears it.
let footerShown: string | undefined | null = null
function footer($: any, text: string | undefined) {
  if (text === footerShown) return
  footerShown = text
  $.ui.status(text)
}

async function readOr($: any, path: string): Promise<string | null> {
  try { return await $.fs.read(path) } catch { return null }
}
async function fail($: any, reason: string) {
  await say($, t().failed(reason))
  if (claudeDir) try { await $.fs.write(`${claudeDir}/relai/oszczednosci/effort/ostatni-blad.txt`, `${new Date().toISOString()} ${reason}\n`) } catch { $.ui.log(`relai-effort: ${reason}`) }
}
async function load($: any) {
  root = ''
  consent = null
  settings = readSettings(await $.store.get('settings'))
  let text: string | null = null
  for (const c of settingsCandidates(cwd)) {
    text = await readOr($, c.file)
    if (text !== null && hasMarker(text)) { root = c.root; consent = readConsent(text); break }
  }
  lang = root ? projectLang(text) : 'en'
  if (consent === 'no') return say($, t().projectNo)
  if (!claudeDir) return say($, t().noHome)
  const files = [`${claudeDir}/settings.json`, ...(root ? [`${root}/.claude/settings.json`, `${root}/.claude/settings.local.json`] : [])]
  const texts: (string | null)[] = []
  for (const file of files) texts.push(await readOr($, file))
  twin = isTwinActive(MOD, texts, await readOr($, `${claudeDir}/mods/switches.json`))
  const list = root ? await readOr($, `${root}/.claude/relai/MODELE-claude-code.md`) : null
  judge = judgeModel(list)
  judgeId = judgeModelId(list, judge)
  if (twin) {
    await say($, t().twin)
    if (!toldTwin) { toldTwin = true; $.ui.toast(`relai-effort ${t().twin}`) }
  }
  await sync($)
}
async function askConsent($: any) {
  const c = t().consent
  const answer = await $.ui.ask(c.question, { header: 'RelAI', options: [c.yes, c.no] })
  if (answer !== c.yes && answer !== c.no) return
  const file = `${root}/docs/USTAWIENIA.md`
  const text = await readOr($, file)
  if (text === null) return
  consent = readConsent(text)
  if (consent === null) {
    await $.fs.write(file, withConsentRow(text, consentRow(new Date().toISOString().slice(0, 10), answer === c.yes)))
    consent = answer === c.yes ? 'yes' : 'no'
  }
}
async function record($: any, serial: number, from: string, to: string, stage: StagePrompt | null, length: number, trace: Trace) {
  if (!claudeDir) return
  const ts = new Date().toISOString()
  if (!queue) queue = createLedgerQueue({ read: (p: string) => $.fs.read(p), write: (p: string, text: string) => $.fs.write(p, text) }, claudeDir, session)
  const { helper, detail, ...shown } = trace
  try {
    await queue.push({ ts, session, mod: MOD, tool_use_id: `effort-${Date.parse(ts)}-${serial}`, part: '0', tool: 'prompt', action: 'effort', from, to, detail, source: stage ? 'stage' : 'prompt', ...(stage ? { stage: `${stage.topic} ${stage.stage}` } : {}), length, ...shown, measured: !!helper, ...(helper ? { helper } : {}) })
  } catch { $.ui.log('relai-effort: ledger write failed') }
}

function setLevel(level: Level, scope: Scope, serial: number) {
  if (scope === 'answer') { answerLevel = { level, serial, turnId: null }; return }
  answerLevel = null
  // The level the person set anyway needs no override
  sessionLevel = level === base ? null : { level, base }
}

/** The card. Null: dismissed or out of time; the trace says which. */
async function ask($: any, question: string, trace: Trace): Promise<string | null> {
  const mine = { question, ms: settings.timeoutMin * MINUTE, isTimedOut: false }
  trace.card = true
  openCard = mine
  try {
    const answer = await $.ui.ask(question, { header: 'Effort', options: Object.values(t().options) })
    trace.answer = mine.isTimedOut ? 'timeout' : 'text'
    return mine.isTimedOut ? null : String(answer)
  } catch { trace.answer = 'dismissed'; return null } finally { if (openCard === mine) openCard = null }
}

/** The person's own words on the card: a bare level name here, everything else by the helper model. */
async function readReply($: any, text: string, proposed: Level, trace: Trace): Promise<Reply | null> {
  const name = levelName(text)
  if (name) return { kind: 'set', level: name, scope: 'answer' }
  if (scanText(text)) { await say($, t().secret); return null }
  const result: any = await $.model.complete(intentRequest(text, current(), proposed, judge)).catch((err: unknown) => ({ isAnswered: false, reason: String(err) }))
  trace.helper = addUsage(trace.helper, usageOf(judgeId, result?.usage))
  if (!result?.isAnswered) { await fail($, `reply not read: ${String(result?.reason || result?.status || 'no answer')}`); return null }
  return parseIntent(String(result.text || ''))
}

/** Applies a reply; the words after a typed reply tell the person how it was understood. */
async function apply($: any, reply: Reply, serial: number): Promise<string> {
  if (reply.kind === 'set') { setLevel(reply.level, reply.scope, serial); return t().done(reply.level, reply.scope === 'session') }
  if (reply.kind === 'mute') { muted = true; return t().muted }
  return reply.kind === 'keep' ? t().kept : t().unclear
}

async function propose($: any, serial: number, level: Level, why: string, stage: StagePrompt | null, trace: Trace) {
  const answer = await ask($, t().ask({ level, current: current(), why, stage: stage?.stage ?? null, recommended: stage?.recommended ?? null, timeoutMin: settings.timeoutMin }), trace)
  if (!live(serial)) { trace.detail = 'Decision invalidated'; return }
  if (answer === null) { if (trace.answer === 'timeout') await say($, t().timedOut(settings.timeoutMin)); return }
  const pressed = labelReply(answer, t(), level)
  if (pressed) {
    trace.answer = pressed.kind === 'set' ? pressed.scope : pressed.kind
    await apply($, pressed, serial)
    return
  }
  const typed = await readReply($, answer, level, trace)
  if (!live(serial)) { trace.detail = 'Decision invalidated'; return }
  trace.answer = typed ? `text:${typed.kind}${typed.kind === 'set' ? `:${typed.level}:${typed.scope}` : ''}` : 'text:failed'
  $.ui.toast(typed ? await apply($, typed, serial) : t().replyFailed)
}

/** One check of a long prompt or of a stage: judge, card, level. Never throws. */
async function check($: any, serial: number, task: string, stage: StagePrompt | null) {
  if (auto && (isStageProtected || stage?.recommended)) return say($, t().protectedStage)
  if (scanText(`${task}\n${previous}`)) return say($, t().secret)
  const from = current(), baseBefore = base
  const trace: Trace = { proposed: null, card: false, answer: null, detail: 'Judge or card failed', helper: null }
  try {
    const result: any = await $.model.complete(judgeRequest({ task, previous, current: from, model: judge, lang, ...(stage ? { stage: { id: stage.stage, recommended: stage.recommended } } : {}) }))
    trace.helper = usageOf(judgeId, result?.usage)
    if (!live(serial)) { trace.detail = 'Decision invalidated'; return }
    if (!result?.isAnswered) { trace.detail = `Judge failed: ${String(result?.reason || result?.status || 'no answer')}`; return await fail($, trace.detail) }
    const verdict = parseVerdict(String(result.text || ''))
    if (!verdict.ok) { trace.detail = verdict.why; return await fail($, verdict.why) }
    const { level, why } = verdict.verdict
    trace.proposed = level
    trace.detail = why
    const action = decision(level, from, auto, null)
    if (action === 'auto') { setLevel(level as Level, 'answer', serial); trace.answer = 'auto' }
    if (action === 'card') await propose($, serial, level as Level, why, stage, trace)
    if (live(serial) && trace.answer !== 'timeout') await say($, t().verdict(from, answerLevel?.level ?? current(), why))
  } catch (err) {
    trace.detail = `Judge or card failed: ${String(err)}`
    if (live(serial)) await fail($, trace.detail)
  } finally {
    await record($, serial, baseBefore, live(serial) ? answerLevel?.level ?? current() : from, stage, task.length, trace)
  }
}

/** The gates before a check; `args` is the stage whose start this message confirms. */
async function consider($: any, serial: number, task: string, args: StageArgs | null) {
  try {
    settings = readSettings(await $.store.get('settings'))
    if (!settings.on) return
    if (!args && (task.length < settings.threshold || (muted && !auto))) return
    await load($)
    if (twin || !claudeDir || !root || consent === 'no') return
    const stage = args ? await findStagePrompt(args, root, (path) => readOr($, path)) : null
    if (args) isStageProtected = !!stage?.recommended
    // A stage that cannot be told for certain is not judged; the message itself still may be
    if (!stage && task.length < settings.threshold) return
    if (muted && !auto) return
    if (consent === null) await askConsent($)
    if (consent !== 'yes' || serial !== sequence) return
    await check($, serial, stage ? stage.text : task, stage)
  } catch (err) { if (live(serial)) await fail($, `Check failed: ${String(err)}`) }
}

async function act($: any, action: Action) {
  // The module's values change before the first wait: a card may be open while the button is pressed
  if (action.kind === 'on') { settings = { ...settings, on: action.value }; if (!action.value) { invalidate(); sessionLevel = null; footer($, undefined) } }
  if (action.kind === 'threshold') settings = { ...settings, threshold: action.value }
  if (action.kind === 'timeout') settings = { ...settings, timeoutMin: action.value }
  if (action.kind === 'auto') auto = action.value
  if (action.kind === 'mute') muted = action.value
  if (action.kind === 'back') { invalidate(); sessionLevel = null }
  if (action.kind === 'on' || action.kind === 'threshold' || action.kind === 'timeout') await $.store.set('settings', settings)
  await sync($)
}

/** The words of /relai-effort; the pane has a button for each. */
function actionOf(arg: string): Action | null {
  if (arg === 'on' || arg === 'off') return { kind: 'on', value: arg === 'on' }
  if (arg === 'auto' || arg === 'ask') return { kind: 'auto', value: arg === 'auto' }
  if (arg === 'mute' || arg === 'unmute') return { kind: 'mute', value: arg === 'mute' }
  if (arg === 'back') return { kind: 'back' }
  const m = /^(threshold|timeout) (\d+)$/.exec(arg)
  const value = Number(m?.[2])
  if (m?.[1] === 'threshold' && (THRESHOLDS as readonly number[]).includes(value)) return { kind: 'threshold', value }
  if (m?.[1] === 'timeout' && (TIMEOUTS as readonly number[]).includes(value)) return { kind: 'timeout', value }
  return null
}

function forget(id: string) {
  session = id
  previous = ''; pendingStage = null; isStageProtected = false; openCard = null; status = ''; queue = null; toldTwin = false
  auto = false; muted = false; sessionLevel = null
  invalidate()
}
/** /clear gives a new session id without a session.start (P-022, P-026): what held for the old one ends. */
async function followSession($: any) {
  const id = await $.session.id().catch(() => session)
  if (id !== session) { forget(id); await sync($) }
}

async function findClaudeDir($: any): Promise<string> {
  const windows = /^[A-Za-z]:\//.test(cwd)
  try {
    const r = await $.process.run(windows ? ['cmd.exe', '/d', '/c', 'echo %USERPROFILE%'] : ['/bin/sh', '-c', 'printf %s "$HOME"'], { timeoutMs: 5000 })
    const home = String(r.stdout || '').trim().replace(/\\/g, '/').replace(/\/+$/, '')
    if (r.exitCode === 0 && !/[\r\n]/.test(home) && !home.includes(String.fromCharCode(0)) && (windows ? /^[A-Za-z]:\//.test(home) : home.startsWith('/'))) return `${home}/.claude`
  } catch { /* Unknown twin state: load reports why the mod must remain passive. */ }
  return ''
}

export const register: Register = (on) => {
  on('session.start', async ($, e, next) => {
    cwd = String(e.cwd || '').replace(/\\/g, '/')
    claudeDir = await findClaudeDir($)
    forget(await $.session.id().catch(() => 'unknown'))
    base = 'unknown'
    engine = await $.session.version().then((v) => v.base ?? v.version, () => null)
    // $.state outlives a reload of the mod and a compaction; its values count only for the same session
    const kept = await read($, viewState)
    if (kept.session === session) {
      auto = kept.auto
      muted = kept.muted
      sessionLevel = kept.level ? { level: kept.level, base: kept.base } : null
    }
    await load($)
    // Word for word what the panel's form shows (core/panel/commands.mjs, mod-forms.test.js)
    await $.command.register({ name: MOD, description: 'RelAI Effort: stats; on|off; ask|auto; mute|unmute; back; threshold 300|600|1000; timeout 1|3|5|0; pane' })
    return next(e)
  })
  on('prompt.submit', async ($, e, next) => {
    const x: any = e
    // A running turn already has its level (turnId); a command is not a task to judge
    if (x.agentId || x.isMeta || x.command || x.turnId || !isHumanOrigin(x.origin)) return next(e)
    const task = String(x.text || '').trim()
    if (!task || /^[/\uFF0F]/.test(task)) return next(e)
    await followSession($)
    const serial = ++sequence
    answerLevel = null
    const args = pendingStage
    pendingStage = null
    await consider($, serial, task, args)
    return next(e)
  })
  // The mod's own card, answered here once its time is up: the engine then takes the dialog off the
  // screen (probe E15: "Tool permission request aborted"). A race around $.ui.ask leaves it there.
  on('tool.call', { tool: 'AskUserQuestion' }, async ($, e, next) => {
    const questions: any = (e as any).questions
    const card = openCard
    if (!card || !card.ms || questions?.[0]?.question !== card.question) return next(e)
    const answered = next(e)
    answered.catch(() => undefined)
    let timer: { cancel: () => void } | null = null
    const timeout = new Promise<typeof TIMED_OUT>((resolve) => { timer = $.clock.after(card.ms, () => resolve(TIMED_OUT)) })
    try {
      const first = await Promise.race([answered, timeout])
      if (first !== TIMED_OUT) return first
      card.isTimedOut = true
      return { result: { questions, answers: { [card.question]: TIMED_OUT } } } as any
    } finally { (timer as { cancel: () => void } | null)?.cancel() }
  })
  on('turn.step', async function* ($, e, next) {
    const x: any = e
    if (x.agentId) return yield* next(e)
    const input = String(x.effort || base)
    // P-063: input is the base setting, not the preceding override's effective value. Another base
    // means the person changed /effort, which ends every level of the mod.
    if (base !== 'unknown' && input !== base) invalidate()
    if (sessionLevel && sessionLevel.base !== 'unknown' && input !== sessionLevel.base) sessionLevel = null
    base = input
    if (sessionLevel) sessionLevel = { ...sessionLevel, base }
    if (answerLevel && (answerLevel.serial !== sequence || (answerLevel.turnId !== null && answerLevel.turnId !== x.turnId))) invalidate()
    if (answerLevel) answerLevel = { ...answerLevel, turnId: x.turnId }
    const level = settings.on ? answerLevel?.level ?? sessionLevel?.level : undefined
    await sync($)
    // Aneks B: a level equal to the base effort is no override, so no footer claims one.
    if (!level || level === base) { footer($, undefined); return yield* next(e) }
    footer($, t().footer(level, base, !answerLevel))
    return yield* next({ ...e, effort: level })
  })
  on('turn.complete', async ($, e, next) => {
    const x: any = e
    if (!x.agentId) {
      previous = String(x.answer || '').slice(0, 600)
      if (!answerLevel || answerLevel.turnId === null || answerLevel.turnId === x.turnId) invalidate()
    }
    return next(e)
  })
  on('command.run', async ($, e, next) => {
    const x: any = e
    if (x.agentId) return next(e)
    await followSession($)
    invalidate()
    const args = isStageCommand(x.command) ? parseStageArgs(String(x.args || '')) : null
    const isPanel = x.origin?.kind === 'plugin' && x.origin?.name === 'relai-panel'
    if (isHumanOrigin(x.origin) || isPanel) {
      // The person set the level themselves; the same value would not show in turn.step
      if (x.command === 'effort' && String(x.args || '').trim()) { sessionLevel = null; await sync($) }
      if (args) pendingStage = args
    }
    // A start agreed on the panel's card has no "Zaczynamy" to wait for
    if (pendingStage && pendingStage === args && args.hasConsent) { pendingStage = null; await consider($, sequence, '', args) }
    return next(e)
  })
  on('command.run', { command: MOD }, async ($, e) => {
    const arg = String(e.args || '').trim().toLowerCase()
    const action = actionOf(arg)
    if (action) await act($, action)
    if (arg === 'pane') await $.ui.open({ id: MOD, title: 'RelAI Effort' })
    const v = await read($, viewState), p = t().pane
    // The app puts the mod's name before this text itself
    return { text: [`${p.power}: ${v.on ? p.on : p.off}`, v.auto ? p.auto : p.card, v.muted ? p.mute : '', p.now(v.level ?? v.base, v.base, v.level !== null), v.status].filter(Boolean).join('; ') }
  })
  on('ui.render', { component: 'Pane', requestId: MOD }, async ($, e) => {
    const view = await read($, viewState)
    const el = $.ui.resolve(e)
    const how = howOf(el, { surface: e.surface, columns: e.props.bodyColumns, version: engine, aside: 2 })
    return withinBudget(how, (x) => drawPane(el, x, view, (action) => { void act($, action) }))
  })
}
