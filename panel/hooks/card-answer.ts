// relai-panel: the answer to a confirmation card (E5, E6), moved out of register.tsx in Z6
// (AUDYT_MODOW) without a change of behavior. No `$` here (P-023 pkt 10): every effect — the card in
// $.state, the sent line, a step, the one network read — is a closure register.tsx made (actsOf).
// R4: nothing that changes state leaves the pane before "tak" on a card. The core builds the card
// and answers what may run (stepsToRun: nothing unless confirmed); the mod only draws and runs it.
//
// USPRAWNIENIA_PANELU E1: one card, one answer. A press carries the card it was drawn with, so the
// answer first takes that card out of $.state in one update (`claim`); a second press — on the same
// button, or on the bar beside the pane — finds it gone and does nothing. A stage card is then held
// to STATUS.md and CLAUDE.md as they are now, and a crew's list to its file, before anything runs.

import { PRICING_PAGE, pricingSecond } from './core/pricing.mjs'
import { answer, cardTitle, crewWriteBlock, isSameCard, runOfTasks, staleStage, stageRef, stepsToRun } from './core/decisions.mjs'
import type { Action, Card } from './core/decisions.mjs'
import { pl, translator } from './core/lang.mjs'
import { parseActivePlan } from './core/plan-state.mjs'
import { EN as CRAFT_WORDS } from './core/words-craft.mjs'
import { EN as WORDS } from './core/words-pane-acts.mjs'
import { join } from './fmt'
import { openedSaid } from './launch'
import type { Started } from './launch'
import { bump } from './memo'
import { failure } from './pane-parts'
import type { Said } from './pane-parts'
import type { SaidMore } from './host'
import { CREW_DIR, localDay, readRel } from './pane-io'
import type { PaneIo } from './pane-io'
import { pricingState } from './tab-data'

const tr = translator(CRAFT_WORDS, WORDS)

export type Acts = {
  io: PaneIo
  // One update of the card waiting in $.state: the change is given the card kept there now
  changeCard: (change: (kept: Card | null) => Card | null) => Promise<unknown>
  say: (text: string, kind: Said['kind'], more?: SaidMore) => Promise<void>
  work: (text: string) => Promise<void> // "Pracuję nad tym" until something is said
  sayAnswered: () => Promise<void> // the drawn card is an old picture: draw again and say so
  mutePricing: (card: Card) => Promise<void> // the models that card named, and no other
  fetchPricingPage: () => Promise<{ ok: boolean, status: number, text: string } | { error: string }>
  runStep: (a: Action, names: Record<string, string | null>) => Promise<unknown>
  dropDraft: (run: string) => Promise<unknown> // the crew draft its card has answered
  rereadWork: () => Promise<unknown> // the plan and the stage as the files have them now
}

// Puts `next` in place of the drawn card, only while that very card still waits; false: another
// press has answered it. The change may run again on a newer value, so it answers from each run anew.
async function claim(acts: Acts, drawn: Card, next: Card | null): Promise<boolean> {
  let isMine = false
  await acts.changeCard((kept) => {
    isMine = isSameCard(kept, drawn)
    return isMine ? next : kept
  })
  return isMine
}

// A person's press on a card. Losing the claim means the screen still shows a card that no longer
// waits (UP3): the press is never mute, it draws again and says so.
async function claimPress(acts: Acts, drawn: Card, next: Card | null): Promise<boolean> {
  if (await claim(acts, drawn, next)) return true
  await acts.sayAnswered()
  return false
}

// The cards whose page this module is reading now. The card itself outlives the module ($.state), the
// read does not: after a reload a card in its second step without a result waits for nobody.
let reading: readonly string[] = []

const isInterrupted = (card: Card): boolean =>
  card.state === 'second' && typeof card.fetch === 'string' && card.actions.length === 0 && !reading.includes(card.id)

// The card as it is drawn: one whose read was cut off asks to read again instead of saying "reading"
export function asDrawn(card: Card): Card {
  if (!isInterrupted(card) || !card.second) return card
  return { ...card, second: { ...card.second, question: tr`Odczyt strony cennika przerwano. Przeczytać ją jeszcze raz?` } }
}

/** What follows a send: the answer comes where the words went. */
export const IN_CHAT = pl('Odpowiedź Claude pojawi się w czacie tej sesji.')

const TODO_PRICING = pl('Spróbuj później przyciskiem w sekcji Cennik.')

// The read after the first "Tak", once at a time for a card; whatever stops it takes the card away
// and says why, so no card is left "reading" (USPRAWNIENIA_PANELU E2)
async function readPricing(acts: Acts, card: Card) {
  reading = [...reading, card.id]
  try {
    await turnToSecond(acts, card)
  } catch (err) {
    if (await claim(acts, card, null)) await acts.say(failure(tr(TODO_PRICING), tr`Nie zaktualizowano cennika`, err), 'error')
  } finally {
    reading = reading.filter((id) => id !== card.id)
  }
}

// What the read brought: the card's second step, or the reason in words and no card. A "Nie"
// pressed while the page was read has taken the card: then nothing is said and none returns
async function turnToSecond(acts: Acts, card: Card) {
  // The card names the page; the panel reads only its own constant, whatever a card would say
  const response = card.fetch === PRICING_PAGE ? await acts.fetchPricingPage() : { error: tr`karta wskazuje inną stronę` }
  const { prices, unpriced, measured } = await pricingState(acts.io)
  const now = await acts.io.now()
  const r = pricingSecond(card, response, { versions: prices.saved, unpriced, measured, now, today: localDay(now) })
  if (r.kind !== 'blocked') {
    await claim(acts, card, r.card)
    return
  }
  if (await claim(acts, card, null)) await acts.say(failure(tr(TODO_PRICING), tr`Nie zaktualizowano cennika: ${r.reason}`), 'error')
}

// Why the confirmed card must not run after all, in words for the sent line; '' when it may. Read
// just before the first step: the files may have moved while the card waited.
async function refusal(acts: Acts, card: Card): Promise<string> {
  const ref = stageRef(card)
  if (ref) {
    const [claudeMd, statusMd] = await Promise.all([readRel(acts.io, 'CLAUDE.md'), readRel(acts.io, ref.statusPath)])
    const stale = staleStage(ref, statusMd, claudeMd === null ? { kind: 'unknown' } : parseActivePlan(claudeMd))
    // Else the next card would be made from the same old plan, and refused again
    if (stale) await acts.rereadWork()
    return stale ? failure(tr`Przygotuj kartę od nowa.`, tr`Karta nieaktualna, nic nie wysłano: ${stale}.`) : ''
  }
  for (const a of card.actions) {
    const run = a.kind === 'write' ? runOfTasks(a.path) : null
    if (a.kind !== 'write' || run === null) continue
    const manifest = `${CREW_DIR}/${run}/manifest.json`
    // A manifest that is there but cannot be read has started the run all the same: its time says so
    const [text, stamp, tasksText] = await Promise.all([readRel(acts.io, manifest), acts.io.stamp([join(acts.io.session().cwd, manifest)]), readRel(acts.io, a.path)])
    const isStarted = text !== null || stamp !== '-'
    const why = crewWriteBlock({ isStarted, tasksText, expected: a.expected })
    if (!why) continue
    if (isStarted) await acts.dropDraft(run)
    return failure(isStarted ? tr`Składu działającej załogi nie zmienisz z panelu.` : tr`Porzuć zmiany i otwórz edycję ponownie.`, tr`Nie zapisano składu ${run}: ${why}.`)
  }
  return ''
}

const isCraft = (card: Card): boolean => card.actions.some((a) => a.kind === 'craft')

// What the strip says while the steps run
function workWords(card: Card): string {
  const started = card.actions.find((a) => a.kind === 'newSession')
  if (started?.kind === 'newSession') return tr`Otwieram nową sesję z etapem ${started.stage}…`
  if (isCraft(card)) return tr`Przełączam słownik rzemiosła…`
  return card.actions.every((a) => a.kind === 'write') ? tr`Zapisuję plik…` : tr`Wysyłam do czatu: ${cardTitle(card.title)}…`
}

// The steps in order, stopped at the first that fails, saying which; the last words when all ran
async function runSteps(acts: Acts, card: Card, names: Record<string, string | null>) {
  let opened: Said | null = null // the words of a step that says its own: the new session's (NOWA_SESJA), the craft vocabulary's
  for (const a of stepsToRun(card)) {
    try {
      const r = await acts.runStep(a, names)
      if (a.kind === 'newSession') opened = openedSaid(`/${names[a.command] ?? a.command} ${a.args}`, r as Started)
      if (a.kind === 'craft') opened = r as Said
      const run = a.kind === 'write' ? runOfTasks(a.path) : null
      if (run !== null) await acts.dropDraft(run) // the editor closes: its file is written
    } catch (err) {
      await acts.say(failure(a.kind === 'newSession' ? tr`Skopiuj prompt i otwórz nową sesję ręcznie albo wybierz sesję „świeża”.` : tr`Sprawdź stan projektu i przygotuj kartę ponownie.`,
        tr`Nie wysłano (${cardTitle(card.title)}, krok ${a.kind})`, err), 'error')
      return
    }
  }
  const writes = card.actions.filter((a) => a.kind === 'write')
  if (writes.length) bump() // a saved price list, a crew's tasks: the tabs read them again
  if (opened) return acts.say(opened.text, opened.kind, opened)
  if (writes.length === card.actions.length) return acts.say(tr`Zapisano: ${writes.map((a) => a.path).join(', ')}`, 'ok', { next: tr`Zakładki panelu liczą już z tego pliku.` })
  return acts.say(tr`Wysłano do czatu: ${cardTitle(card.title)}`, 'ok', { next: tr(IN_CHAT) })
}

// The answer to the card: "nie" sends nothing; "tak" moves to the second step or runs the steps.
// Whatever it does, it does for the one press that took the card.
export async function answerCard(acts: Acts, card: Card, said: 'tak' | 'nie', names: Record<string, string | null>) {
  const next = answer(card, said)
  // A card kept in $.state from before E6 has no `fetch` at all: it reads nothing, as it did then
  const isRead = typeof card.fetch === 'string'
  if (next.state === 'cancelled') {
    if (!await claimPress(acts, card, null)) return
    try {
      if (isRead) await acts.mutePricing(card)
    } catch (err) {
      await acts.say(failure(tr`Przypomnienie zostaje.`, tr`Anulowano: ${cardTitle(card.title)} — cennik nietknięty, wyciszenia nie zapisano`, err), 'error')
      return
    }
    const what = isCraft(card) ? tr`nic nie zmieniono` : !isRead ? tr`nic nie wysłano` : card.asks?.models.length ? tr`cennik nietknięty, przypomnienie wyciszone do zmiany daty cennika` : tr`cennik nietknięty`
    await acts.say(tr`Anulowano: ${cardTitle(card.title)} — ${what}`, 'info')
    return
  }
  if (next.state !== 'confirmed') {
    // A card that reads a page: the first "Tak" shows "reading", then the step the read produced
    const isMine = await claimPress(acts, card, next)
    if (isMine && isRead && card.state === 'open') await readPricing(acts, next)
    return
  }
  // The second step of a card whose page is still being read: nothing to confirm yet; one whose read
  // was cut off reads again
  if (card.actions.length === 0) {
    if (isInterrupted(card)) await readPricing(acts, card)
    return
  }
  if (!await claimPress(acts, card, null)) return
  await acts.work(workWords(card))
  const why = await refusal(acts, card)
  if (why) {
    await acts.say(why, 'error')
    return
  }
  await runSteps(acts, next, names)
}
