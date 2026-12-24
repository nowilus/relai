// relai-panel: the one next step under the plan bar (USPRAWNIENIA_PANELU E8, Aneks B): what the
// session's state asks the person to do, as a row of words and buttons, or nothing at all.
//
// Pure: register.tsx reads the state and holds `$`, band.tsx draws the row. The order is the plan's:
// a confirmation card (drawn by band.tsx), the work not chosen, "Zaczynamy", the stage ready to
// open with the unsaved changes beside it, another session waiting. While Claude works only the
// card and the choice of work stay, as before E8.

import { translator, pl } from './core/lang.mjs'
import { EN } from './core/words-bar.mjs'
import type { RepoState } from './repo-state'
import { commitLabel, repoWords } from './repo-state'

export type ActionKey = 'pick' | 'start' | 'open' | 'show' | 'commit' | 'session'

/** The plan's next stage, waiting for its start, and what a session for it is given. */
export type Ready = {
  topic: string
  stage: string
  name: string
  isOther: boolean // of another plan than the bar draws: its name then stands in the words
  model: string | null // the id the app takes; null leaves the app's default
  effort: string | null
  warn: string // what to know of the new session's model: this one is too weak, or the plan names none; '' when fine
  isBeside: boolean // the app opens and places sessions; false: the link opens the window
}

/** A session opened for that stage in the last minutes; `session` null when only the link was opened. */
export type Opened = { stage: string, session: string | null }

export type BarSaid = { text: string, kind: 'ok' | 'error' | 'busy' }

export type NextInput = {
  isCard: boolean
  isAsking: boolean // the session's work is not chosen
  isWorking: boolean
  said: BarSaid | null // what the last press of this row came to
  consent: { stage: string } | null // a start card in this chat waits for "Zaczynamy"
  ready: Ready | null
  opened: Opened | null
  repo: RepoState | null
  waiting: { title: string } | null // another session that waits for the person
}

export type Step = { kind: 'pick' | 'next', words: string, tone: 'info' | 'ok' | 'error', actions: { key: ActionKey, label: string }[] }

const tr = translator(EN)
export const ASKING = pl('ta sesja: praca nie wybrana')
const TITLE_MAX = 60

const cut = (text: string) => (text.length > TITLE_MAX ? `${text.slice(0, TITLE_MAX - 1)}…` : text)

type CalmStep = Omit<Step, 'kind' | 'tone'>

// The stage's own button: open it, or show the session already opened for it
function stageAction(x: NextInput): Step['actions'] {
  if (x.opened) return x.opened.session ? [{ key: 'show', label: tr`Pokaż` }] : []
  if (!x.ready) return []
  return [{ key: 'open', label: x.ready.isBeside ? tr`Otwórz ${x.ready.stage} obok` : tr`Otwórz ${x.ready.stage} w nowej sesji` }]
}

function stageWords(x: NextInput): string {
  const plan = x.ready?.isOther ? x.ready.topic : ''
  if (x.opened) return `${plan ? `${plan}: ` : ''}${tr`${x.opened.stage} jest już otwarty`}`
  if (!x.ready) return ''
  const next = plan ? tr`Następny w ${plan}: ${x.ready.stage}` : tr`Następny: ${x.ready.stage}`
  return x.ready.warn ? `${next}. ${x.ready.warn}` : next
}

function calmStep(x: NextInput): CalmStep | null {
  if (x.consent) return { words: tr`${x.consent.stage} czeka na Twoją zgodę`, actions: [{ key: 'start', label: tr`Zaczynamy` }] }
  const commit = x.repo ? commitLabel(x.repo) : null
  const commits: Step['actions'] = commit ? [{ key: 'commit', label: commit }] : []
  const changes = commit && x.repo ? repoWords(x.repo) : ''
  const stage = stageWords(x)
  if (stage || commits.length) return { words: [stage, changes].filter(Boolean).join(' · '), actions: [...stageAction(x), ...commits] }
  if (x.waiting) return { words: tr`Inna sesja czeka na Ciebie: „${cut(x.waiting.title)}”`, actions: [{ key: 'session', label: tr`Otwórz obok` }] }
  return null
}

/** The row under the plan bar, or null for none. A press being carried out shows no button to press again. */
export function nextStep(x: NextInput): Step | null {
  if (x.isCard) return null
  const tone = x.said?.kind === 'error' ? 'error' as const : x.said?.kind === 'ok' ? 'ok' as const : 'info' as const
  if (x.isAsking) {
    const beside = x.isWorking || x.said?.kind === 'busy' ? [] : stageAction(x)
    return { kind: 'pick', words: x.said && !x.isWorking ? x.said.text : tr(ASKING), tone, actions: [{ key: 'pick', label: tr`Wybierz pracę…` }, ...beside] }
  }
  if (x.isWorking) return null
  if (x.said?.kind === 'busy') return { kind: 'next', words: x.said.text, tone, actions: [] }
  const step = calmStep(x)
  if (!x.said) return step ? { kind: 'next', tone, ...step } : null
  return { kind: 'next', words: x.said.text, tone, actions: step?.actions ?? [] }
}
