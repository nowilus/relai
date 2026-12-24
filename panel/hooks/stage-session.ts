// relai-panel: a stage opened in a session of its own and what the plan bar presses through, moved
// out of register.tsx (USPRAWNIENIA_PANELU E4) without a change of behavior. No `$` here (P-023 pkt 10).

import { consentFile, consentOf, consentPath, isClosedStage, stageArgs, stageCard, stageModel, stageToStart, usedConsent, withConsent } from './core/decisions.mjs'
import type { Action } from './core/decisions.mjs'
import { promptLink } from './core/progress.mjs'
import { readNext } from './bar-acts'
import type { BarIo } from './bar-acts'
import { DETACH_TOOL, OPENED_PATH, OPEN_TOOL, SESSIONS_SERVER, WINDOW_SERVER, answerText, effortOf, hasTool, modelIdOf, openedFile, openedOf, sessionIdOf } from './beside'
import { basename, join } from './fmt'
import { focusPath, parseFocus, serializeFocus, statusPathOf } from './focus'
import type { Host } from './host'
import { HANDOFF_PATH, START_SERVER, START_TOOL, deepLink, handoffFile, handoffOf, hasStartSession, isClassifierRefusal, linkedStage, openArgv, platformOf, startSessionArgs, usedHandoff } from './launch'
import type { ChatMode, StartOptions, Started } from './launch'
import { readWork, relaiRoot } from './pane-io'
import { failure } from './pane-parts'
import { canOf } from './since'

// ---------- a stage in a new session (NOWA_SESJA) ----------
// The card's one step: the consent file and the focus handoff first (the new session's panel reads
// them), then the session itself — the app's start_session when the session offers it, else the
// deep link through the system's URL handler, no shell. The window of "Tak" keeps its conversation.

// What the last look at the tools found, for the Koszty tab's line; null before the first look
let launchVia: 'link' | 'app' | null = null
export const launchViaNow = () => launchVia

export async function offersStart(h: Host): Promise<boolean> {
  const tools = await h.tools().catch(() => [])
  launchVia = hasStartSession(tools.map((t) => t.name)) ? 'app' : 'link'
  return launchVia === 'app'
}

async function platform(h: Host) {
  const os = await h.os()
  if (os === 'Windows_NT') return platformOf(os, null)
  const r = await h.run(['uname', '-s'], { timeoutMs: 5_000 }).catch(() => null)
  return platformOf(os, r && r.exitCode === 0 ? r.stdout : null)
}

// name: the command as this session knows it (relai:relai-stage), so the new session's text is
// the one the form's preview shows
export async function openSession(h: Host, a: Extract<Action, { kind: 'newSession' }>, name: string): Promise<Started> {
  const at = await h.now()
  // A session the app opened for this stage in the last minutes: a second one would only double it (E8)
  const held = openedOf(await h.read(join(h.session().cwd, OPENED_PATH)), { now: at, cwd: h.session().cwd, topic: a.topic, stage: a.stage })
  if (held?.session) throw new Error(`${a.stage} jest już otwarty w nowej sesji, znajdziesz ją na liście po lewej`)
  const consent = join(h.session().cwd, consentPath(a.topic, a.stage))
  const file = consentFile({ card: a.card, topic: a.topic, stage: a.stage, cwd: h.session().cwd, at })
  await h.write(consent, file)
  await handFocus(h, a, at)
  try {
    const started = await launch(h, a, `/${name} ${a.args}`, { ...(await planOptions(h, a)), isConsented: true })
    // The bar of every window then says the stage is open already (E8), as after its own button
    await h.write(join(h.session().cwd, OPENED_PATH), openedFile({ topic: a.topic, stage: a.stage, cwd: h.session().cwd, at, by: a.card, session: started.session })).catch(() => undefined)
    await readNext(barIo(h)).catch(() => undefined)
    h.redraw()
    return started
  } catch (err) {
    // Nothing opened (or the app declined): the consent must not outlive the card (review)
    await h.write(consent, usedConsent(file, await h.now())).catch(() => undefined)
    await dropFocus(h)
    throw err
  }
}

type StageOf = { topic: string, stage: string, name: string }

// The focus is a label, not a condition of the start: a failed write never stops it. Both ids of
// this session — the live one and the module's, which lags after /clear (P-026 pkt 3) — are
// excluded from taking it
async function handFocus(h: Host, a: { topic: string, stage: string }, at: number) {
  const from = [...new Set([await h.sessionId(), h.session().id])]
  await h.write(join(h.session().cwd, HANDOFF_PATH), handoffFile({ focus: { kind: 'plan', plan: a.topic, stage: a.stage }, from, cwd: h.session().cwd, at })).catch(() => undefined)
}

async function dropFocus(h: Host) {
  const path = join(h.session().cwd, HANDOFF_PATH)
  const text = await h.read(path)
  if (text !== null) await h.write(path, usedHandoff(text, await h.now())).catch(() => undefined)
}

// The model and the effort of the stage, else this session's model (P-084, P-096): the app's default is another one
async function planOptions(h: Host, a: { topic: string, stage: string }): Promise<{ model: string | null, effort: string | null }> {
  const path = statusPathOf(a.topic)
  const statusMd = await h.read(join(h.session().cwd, path))
  const link = statusMd === null ? null : promptLink(statusMd, a.stage, path)
  const [promptText, modelsMd, session] = await Promise.all([
    link ? h.read(join(h.session().cwd, link)) : null,
    h.read(join(h.session().cwd, '.claude/relai/MODELE-claude-code.md')),
    h.model().catch(() => null),
  ])
  return { model: modelIdOf(stageModel(promptText, statusMd ?? ''), modelsMd, session), effort: effortOf(statusMd ?? '', promptText) }
}

// Beside this session (P-087), then on its own, so archiving this one never takes it along (P-084).
// Neither undoes a start that worked: not placed beside is said, not failed.
async function placeBeside(h: Host, session: string): Promise<boolean> {
  const isBeside = await h.call(WINDOW_SERVER, OPEN_TOOL, { session_id: session, target: 'split' })
    .then((r) => { answerText(r, 'aplikacja odmówiła'); return true }).catch(() => false)
  await h.call(SESSIONS_SERVER, DETACH_TOOL, { session_id: session }).catch(() => undefined)
  return isBeside
}

// "Otwórz obok" in the strip: the session the card opened, brought beside this one, which stays (P-087)
export async function showSession(h: Host, session: string): Promise<boolean> {
  try {
    answerText(await h.call(WINDOW_SERVER, OPEN_TOOL, { session_id: session, target: 'split' }), 'aplikacja odmówiła')
    await h.say('Nowa sesja stoi obok.', 'ok', { next: 'Ta sesja zostaje bez zmian.', session })
    return true
  } catch (err) {
    await h.say(failure('Znajdziesz ją na liście sesji po lewej.', 'Nie otwarto sesji obok', err), 'error', { session })
    return false
  }
}

async function launch(h: Host, a: StageOf, text: string, options: StartOptions): Promise<Started> {
  if (await offersStart(h)) {
    let r: Awaited<ReturnType<Host['call']>> | null = null
    try {
      r = await h.call(START_SERVER, START_TOOL, startSessionArgs(a.topic, a.stage, text, a.name, options))
    } catch (err) {
      // Auto mode: the classifier, not the person, refused the call — the link below still opens it
      if (!isClassifierRefusal(err instanceof Error ? err.message : String(err))) throw err
    }
    if (r !== null) {
      const session = sessionIdOf(answerText(r, 'aplikacja odmówiła startu sesji'))
      const canShow = hasTool((await h.tools().catch(() => [])).map((t) => t.name), WINDOW_SERVER, OPEN_TOOL)
      return { via: 'app', session, isBeside: session !== null && (await placeBeside(h, session)), canShow }
    }
  }
  const os = await platform(h)
  if (os === null) throw new Error('nie rozpoznano systemu, więc nie ma czym otworzyć linku')
  const r = await h.run(openArgv(os, deepLink(h.session().cwd, text)), { timeoutMs: 15_000 })
  if (r.exitCode !== 0) throw new Error(`otwarcie linku zakończyło się kodem ${r.exitCode}${r.stderr ? ': ' + r.stderr.slice(0, 120) : ''}`)
  return { via: 'link', session: null, isBeside: false }
}

// The file written only while nobody holds it: by its version where the engine compares it (two
// windows, one winner), else written and read back
async function claimFile(h: Host, rel: string, text: string, isHeld: (text: string | null) => boolean): Promise<boolean> {
  const path = join(h.session().cwd, rel)
  const stat = await h.stat(path).catch(() => null)
  if (isHeld(await h.read(path))) return false
  const version = stat === null ? 0 : (stat as { version?: number }).version
  // An engine before 2.1.333 leaves the condition out and answers nothing: then the text decides
  const r = version === undefined ? undefined : await h.writeIf(path, text, version) as { isSet: boolean } | undefined
  if (r !== undefined) return r.isSet
  if (version === undefined) await h.write(path, text)
  return (await h.read(path)) === text
}

export function barIo(h: Host): BarIo {
  return {
    io: h,
    sessionId: () => h.sessionId(),
    folder: async () => basename((await h.repo().catch(() => null))?.root ?? h.session().cwd),
    model: () => h.model().catch(() => null),
    tools: () => h.tools().then((l) => l.map((t) => t.name), () => []),
    call: (server, tool, args) => h.call(server, tool, args),
    submit: async (text, consent) => {
      const r = await h.submit({ text, asUser: true, ...(canOf(h.engine()).consentedSubmit ? { consent } : {}) })
      // Another plugin's hook may drop the words: that is an answer, not a rejection
      if (r && 'drop' in r && r.drop) throw new Error(String(r.drop))
    },
    write: (rel, text) => h.write(join(h.session().cwd, rel), text),
    claim: (rel, text, isHeld) => claimFile(h, rel, text, isHeld),
    openStage: async (r) => {
      await handFocus(h, r, await h.now())
      const name = (await h.paneData()).names['relai-stage'] ?? 'relai:relai-stage'
      try {
        return await launch(h, r, `/${name} ${r.topic} ${r.stage}`, { model: r.model, effort: r.effort, isConsented: false })
      } catch (err) {
        await dropFocus(h) // nothing opened: no later session may take the stage for its work
        throw err
      }
    },
    ask: () => h.stageAsk.read(),
    keepAsk: (ask) => h.stageAsk.update(() => ask),
    base: () => h.repoBase.read(),
    keepBase: (b) => h.repoBase.update(() => b),
    after: (ms, run) => { h.after(ms, run) },
    redraw: () => { h.redraw() },
    rereadWork: async () => { h.set(await readWork(h, true)) },
  }
}

// The command typed in the new session passes this session's hook (origin composer): a consent file
// for exactly this stage, in this folder, ten minutes old at most and never used, gives it the token
// the procedure reads (D-35 unchanged). The file is marked used before the command runs.
export async function fileConsent(h: Host, args: string): Promise<string | null> {
  const st = stageArgs(args)
  if (st === null) return null
  if (!h.session().isRelai) {
    const root = await relaiRoot(h, await h.cwd())
    if (root === null) return null
    h.set({ isRelai: true, cwd: root })
  }
  const path = join(h.session().cwd, consentPath(st.topic, st.stage))
  const text = await h.read(path)
  const now = await h.now()
  const c = consentOf(text, { now, cwd: h.session().cwd, topic: st.topic, stage: st.stage })
  if (!c.ok || text === null) return null
  await h.write(path, usedConsent(text, now))
  return c.card
}

// The person's Enter on the text the link typed: with a valid consent file the command goes as the
// panel's own send, which carries the token past every command.run hook (P-022 pkt 1), as the
// fresh chat's does; the prompt itself is dropped with a line saying so. Null: not such a prompt.
export async function stageFromLink(h: Host, text: string): Promise<string | null> {
  const args = linkedStage(text)
  if (args === null) return null
  const card = await fileConsent(h, args)
  if (card === null) return null
  const name = (await h.paneData()).names['relai-stage'] ?? 'relai:relai-stage'
  // After this hook answered: the dropped prompt leaves the session idle for the command
  h.after(1, () => {
    void h.command({ command: name, args: withConsent(args, card) })
      .catch((err) => h.say(failure('Wpisz /relai-stage w czacie — procedura zapyta o zgodę.', `Nie uruchomiono ${args}`, err), 'error'))
  })
  return `Start etapu ${args} z karty panelu (zgoda ${card}).`
}

// At session.start: the focus a card handed to the session it opened, taken once
export async function takeHandoff(h: Host) {
  const path = join(h.session().cwd, HANDOFF_PATH)
  const text = await h.read(path)
  const now = await h.now()
  const target = handoffOf(text, { now, cwd: h.session().cwd, session: h.session().id })
  if (target === null || text === null) return
  await h.write(path, usedHandoff(text, now))
  const own = join(h.session().cwd, focusPath(h.session().id))
  if (parseFocus(await h.read(own)) === null) await h.write(own, serializeFocus({ ...target, source: 'auto', at: now }))
}

// The stage card from the plan the form names, else the active one
// shown: the stage "Teraz" names, when its button asks. A session that ran a stage to its end still
// names it: then the card is for the plan's next ready one, as before 0.26
export async function prepareStage(h: Host, topic: string, asked: string, chat: ChatMode, shown = '') {
  const isActive = !topic
  const { plan } = h.session()
  const statusPath = topic ? `docs/plany/${topic}/STATUS.md` : plan.kind === 'ok' ? plan.statusPath : null
  if (statusPath === null) return h.offer({ kind: 'blocked', reason: 'brak aktywnego planu — wpisz TEMAT planu' })
  const statusMd = await h.read(join(h.session().cwd, statusPath))
  if (statusMd === null) return h.offer({ kind: 'blocked', reason: `nie można odczytać ${statusPath}` })
  const stage = asked || (shown && !isClosedStage(statusMd, shown) ? shown : '')
  const id = stageToStart(statusMd, stage || null)
  const link = id ? promptLink(statusMd, id, statusPath) : null
  const promptText = link ? await h.read(join(h.session().cwd, link)) : null
  const sessionModel = await h.model().catch(() => null)
  const modelsMd = await h.read(join(h.session().cwd, '.claude/relai/MODELE-claude-code.md'))
  const isNew = chat === 'new'
  const via = isNew && (await offersStart(h)) ? 'app' : 'link'
  return h.offer(stageCard({ id: await h.cardId(), statusMd, statusPath, promptText, stage: stage || null, sessionModel, modelsMd, isActive, isFresh: chat === 'fresh', isNew, via }))
}
