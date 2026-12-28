// relai-panel: what the pane's presses do — a send, a merge, the price list, the clean list, a crew's
// tasks — moved out of register.tsx (USPRAWNIENIA_PANELU E4) without a
// change of behavior. No `$` here (P-023 pkt 10).

import { pl, translator } from './core/lang.mjs'
import { isReadOnlyPhrase } from './core/phrases.mjs'
import { MUTED_FILE, parseMuted, pricingCard, serializeMuted } from './core/pricing.mjs'
import { MERGE_FILE, mergeBlock, parseMerges, serializeMerges } from './core/flow.mjs'
import type { Merges } from './core/flow.mjs'
import { CLEAN_ARGV, cleanChoices, crewCard, crewDraft, crewTasksPath, phraseCard, runOfTasks, setTask } from './core/decisions.mjs'
import type { Action, Card } from './core/decisions.mjs'
import { CRAFT_STATUS, CRAFT_TOOL, craftArgv, craftCard, craftFailed, craftSaid, craftState } from './core/craft.mjs'
import type { CraftSaid, CraftState } from './core/craft.mjs'
import { EN as WORDS } from './core/words-pane-acts.mjs'
import { noteStage } from './bar-acts'
import { IN_CHAT } from './card-answer'
import { UNREADABLE, onDisk } from './files'
import { join } from './fmt'
import type { Host } from './host'
import { bump } from './memo'
import { CREW_DIR } from './pane-io'
import { QUIET, failure } from './pane-parts'
import { barIo, openSession } from './stage-session'
import { pricingState } from './tab-data'

const tr = translator(WORDS)

// The panel's own file; the files of a crew run are never written (decision of 2026-10-09)
// A broken one, or one that will not open, is left as it is (C1-23), and so is one that no longer
// holds the merges the map was drawn from: `next` was made of those, so writing it would drop what
// came since (another window, a file mended by hand, one that would not open at the drawing). The
// map is drawn anew instead. A file that already holds `next` is the same press made twice.
export async function saveMerges(h: Host, drawn: Merges, next: Merges) {
  const file = await onDisk(h, join(h.session().cwd, MERGE_FILE))
  const text = file.kind === 'text' ? file.text : null
  const why = file.kind === 'unreadable' ? tr(UNREADABLE) : mergeBlock(text)
  if (why) throw new Error(why)
  const kept = serializeMerges(parseMerges(text))
  const isMoved = kept !== serializeMerges(drawn) && kept !== serializeMerges(next)
  if (!isMoved) await h.write(join(h.session().cwd, MERGE_FILE), serializeMerges(next))
  bump('map', 'costs')
  h.redraw()
  if (isMoved) throw new Error(tr`plik zmienił się od narysowania Mapy, więc panel go nie nadpisuje. Mapa jest już odświeżona, naciśnij jeszcze raz`)
}

export async function preparePricing(h: Host) {
  await h.work(tr`Sprawdzam, których modeli brakuje w cenniku…`)
  const { prices, unpriced } = await pricingState(h)
  return h.offer(pricingCard(await h.cardId(), { unpriced, date: prices.date, warning: prices.warning }))
}

// The models the card named, at the list's date it named: one met while the card waited was not asked
// about. A card kept from before it carried them names none
export async function mutePricing(h: Host, card: Card) {
  if (!card.asks?.models.length) return
  const path = join(h.session().cwd, MUTED_FILE)
  const file = await onDisk(h, path)
  if (file.kind === 'unreadable') throw new Error(tr(UNREADABLE))
  await h.write(path, serializeMuted(parseMuted(file.kind === 'text' ? file.text : null), card.asks.models, card.asks.date))
  bump('costs')
  h.redraw()
}

/** True once it went out; what failed is said. */
export async function sendCommand(h: Host, name: string, args: string, text: string): Promise<boolean> {
  try {
    if (name.endsWith('relai-stage')) await noteStage(barIo(h), args)
    await h.command({ command: name, args })
    bump('limits') // the cache keeper's own command moves the thresholds its form shows
    await h.say(tr`Wysłano do czatu: ${text}`, 'ok', { next: tr(IN_CHAT) })
    return true
  } catch (err) {
    await h.say(failure(tr`Spróbuj ponownie albo wpisz komendę w czacie.`, tr`Nie wysłano ${text}`, err), 'error')
    return false
  }
}

async function sendPhrase(h: Host, text: string): Promise<boolean> {
  try {
    await h.submit({ text, asUser: true })
    await h.say(tr`Wysłano do czatu: ${text}`, 'ok', { next: tr(IN_CHAT) })
    return true
  } catch (err) {
    await h.say(failure(tr`Spróbuj ponownie albo napisz frazę w czacie.`, tr`Nie wysłano „${text}”`, err), 'error')
    return false
  }
}

// A phrase pressed: one that only reads goes at once, any other through a card (B3 nr 13). True: sent
export async function pressPhrase(h: Host, phrase: string, text: string, effect: string): Promise<boolean> {
  if (isReadOnlyPhrase(phrase)) return sendPhrase(h, text)
  await h.offer(phraseCard(await h.cardId(), text, effect))
  return false
}

const PLAN_EFFECT = pl('Claude dopyta o szczegóły i napisze plan w docs/plany. Niczego nie zbuduje, dopóki planu nie zaakceptujesz.')

// Compared with the card's title (register.tsx): Polish in the card, said by cardTitle() where it is shown
export const PLAN_CARD = pl('Nowy plan')

/** "Przygotuj plan…" (U10): the person's words, as text in one line, wait on a card; nothing in them is run. */
export async function preparePlan(h: Host, about: string) {
  const words = about.replace(/\s+/g, ' ').trim()
  // The phrase the project's cheat sheet and the planning skill know
  const r = phraseCard(await h.cardId(), words ? tr`Przygotuj plan: ${words}` : tr`Przygotuj plan`, tr(PLAN_EFFECT))
  await h.offer(r.kind === 'card' ? { ...r, card: { ...r.card, title: PLAN_CARD } } : r)
}

// One step of a confirmed card; a command goes by the name the session knows it under
export async function runStep(h: Host, a: Action, names: Record<string, string | null>) {
  if (a.kind === 'clear') return h.command({ command: 'clear' })
  if (a.kind === 'command') {
    if (a.command === 'relai-stage') await noteStage(barIo(h), a.args)
    return h.command({ command: names[a.command] ?? a.command, args: a.args })
  }
  if (a.kind === 'write') return h.write(join(h.session().cwd, a.path), a.text)
  if (a.kind === 'craft') return switchCraft(h, a.isOn)
  if (a.kind === 'newSession') return openSession(h, a, names[a.command] ?? a.command)
  return h.submit({ text: a.text, asUser: true })
}

// ---------- the craft vocabulary (SLOWNIK_RZEMIOSLA E3): the project's own tool, by its closed argv ----------

const hasCraftTool = (h: Host): Promise<boolean> => h.exists(join(h.session().cwd, CRAFT_TOOL))
const reasonOf = (err: unknown): string => (err instanceof Error ? err.message : String(err))

/** Under the drawing's own budget (10 s): a tool that hangs is said in the section, the tab stays. */
export async function readCraft(h: Host): Promise<CraftState> {
  try {
    if (!await hasCraftTool(h)) return { kind: 'missing' }
    return craftState(await h.run(CRAFT_STATUS, { cwd: h.session().cwd, timeoutMs: 8_000 }))
  } catch (err) {
    return { kind: 'failed', reason: reasonOf(err) }
  }
}

export async function prepareCraft(h: Host, isOn: boolean) {
  await h.offer({ kind: 'card', card: craftCard(await h.cardId(), isOn) })
}

// Whatever it did, the section reads the state again: a failed write may have saved the row already
async function switchCraft(h: Host, isOn: boolean): Promise<CraftSaid> {
  try {
    return craftSaid(isOn, await h.run(craftArgv(isOn), { cwd: h.session().cwd, timeoutMs: 30_000 }))
  } catch (err) {
    return craftFailed(isOn, reasonOf(err))
  } finally {
    bump('craft', 'docs')
  }
}

const CLEAN_TODO = pl('Spróbuj „Wczytaj ponownie” albo wpisz /relai-clean w czacie.')

// The clean report through the one fixed argv (CLEAN_ARGV); nothing from a form enters it
export async function loadClean(h: Host) {
  await h.work(tr`Wczytuję listę rzeczy do sprzątania…`)
  try {
    const r = await h.run([...CLEAN_ARGV], { cwd: h.session().cwd, timeoutMs: 120_000 })
    const list = cleanChoices(r.exitCode === 0 ? r.stdout : null)
    await h.cleanList.update(() => list)
    if (list.error) await h.say(failure(tr(CLEAN_TODO), tr`Nie wczytano listy: ${list.error}${r.stderr ? ' — ' + r.stderr.slice(0, 120) : ''}`), 'error')
    else await h.say(list.groups.length ? tr`Lista wczytana: ${tr.count(list.groups.length, 'grupa', 'grupy', 'grup')} do wyboru` : tr`Lista wczytana: nie ma czego sprzątać`, 'ok', list.groups.length ? { next: tr`Zaznacz grupy w formularzu sprzątania i naciśnij „Przygotuj sprzątanie”.` } : {})
  } catch (err) {
    // The list kept from before would read as today's: the failure takes its place (C1-10)
    await h.cleanList.update(() => ({ groups: [], kept: [], error: err instanceof Error ? err.message : String(err) }))
    await h.say(failure(tr(CLEAN_TODO), tr`Nie wczytano listy`, err), 'error')
  }
}

// A crew run's draft: editable only while the run has no manifest.json (E5, 1c)
export async function editCrew(h: Host, run: string) {
  const dir = join(h.session().cwd, `${CREW_DIR}/${run}`)
  const draft = crewDraft(run, await h.read(join(h.session().cwd, crewTasksPath(run))), await h.read(join(dir, 'manifest.json')))
  if (!draft.isEditable) return h.say(failure(tr`Skład zmienisz tylko przed startem przebiegu i z poprawnym zadania.json.`, tr`Skład przebiegu ${run} bez edycji: ${draft.reason}`), 'error')
  await h.unsay()
  return h.drafts.update((m) => ({ ...m, [run]: draft }))
}

// The card holds the crew as it was approved: once the draft moves on, or goes, that card would write
// what the person no longer sees. It leaves, and the editor's button makes a new one
async function dropCrewCard(h: Host, run: string): Promise<boolean> {
  let isDropped = false
  await h.confirm.update((kept) => {
    isDropped = kept !== null && kept.actions.some((a) => a.kind === 'write' && runOfTasks(a.path) === run)
    return isDropped ? null : kept
  })
  return isDropped
}

export async function abandonCrew(h: Host, run: string) {
  await dropCrewCard(h, run)
  await dropDraft(h, run)
}

// The draft as it stands at the press: the last letter may not be drawn yet
export async function confirmCrew(h: Host, run: string) {
  const draft = (await h.drafts.read())[run]
  if (draft) await h.offer(crewCard(await h.cardId(), draft))
}

export const dropDraft = (h: Host, run: string) => h.drafts.update((m) => Object.fromEntries(Object.entries(m).filter(([k]) => k !== run)))

// One field of one task, on the draft as it stands now: letters typed faster than the pane draws
// never bring an older draft back (C1-15). A value outside its list stays out, with the reason said
export async function editTask(h: Host, run: string, id: string, key: 'role' | 'runtime' | 'model', value: string) {
  let error = ''
  await h.drafts.update((m) => {
    const draft = m[run]
    if (!draft) return m
    const r = setTask(draft, id, key, value)
    error = r.error
    return r.error ? m : { ...m, [run]: r.draft }
  })
  if (error) await h.say(failure(key === 'model' ? tr`Wpisz nazwę modelu bez spacji albo zostaw puste.` : tr`Wybierz inną wartość z listy.`, tr`Nie zmieniono ${id}: ${error}`), 'error')
  else if (await dropCrewCard(h, run)) await h.say(tr`Skład się zmienił, więc karta zniknęła. Zatwierdź go ponownie.`, 'info')
  // The next letters leave that sentence standing; only an error they have mended goes
  else await h.sent.update((s) => (s.kind === 'error' ? QUIET : s))
}
