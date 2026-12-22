// What the person answered on the card: one of the four labels, or their own words. Pure logic.
import { INTENT_SYSTEM } from './judge-prompt'
import { LEVELS, disarm, lastObject } from './judge'
import type { Level } from './judge'
import type { Texts } from './texts'

export type Scope = 'answer' | 'session'
export type Reply =
  | { kind: 'set', level: Level, scope: Scope }
  | { kind: 'keep' }
  | { kind: 'mute' }
  | { kind: 'unclear' }

const REPLY_LIMIT = 500

// Names of a level alone, compared without case, diacritics and punctuation. Everything else,
// inflected and misspelled wording included, is read by the helper model.
const NAMES: Record<string, Level> = {
  low: 'low', niski: 'low', niska: 'low', niskie: 'low',
  medium: 'medium', sredni: 'medium', srednia: 'medium', srednie: 'medium',
  high: 'high', wysoki: 'high', wysoka: 'high', wysokie: 'high',
  xhigh: 'xhigh', 'bardzo wysoki': 'xhigh', 'very high': 'xhigh',
  max: 'max', maks: 'max', maksymalny: 'max', maximum: 'max',
}

const plain = (s: string): string => s.toLowerCase().replace(/ł/g, 'l').normalize('NFD').replace(/\p{M}/gu, '')
  .replace(/[^a-z ]/g, ' ').replace(/\s+/g, ' ').trim()

/** A reply that is only the name of a level, else null. */
export function levelName(text: string): Level | null {
  const name = plain(text)
  return Object.hasOwn(NAMES, name) ? NAMES[name] ?? null : null
}

/** The reply behind one of the card's labels; null means the person typed their own words. */
export function labelReply(answer: string, t: Texts, proposed: Level): Reply | null {
  if (answer === t.options.answer) return { kind: 'set', level: proposed, scope: 'answer' }
  if (answer === t.options.session) return { kind: 'set', level: proposed, scope: 'session' }
  if (answer === t.options.keep) return { kind: 'keep' }
  if (answer === t.options.mute) return { kind: 'mute' }
  return null
}

export function intentRequest(text: string, current: string, proposed: Level, model: string) {
  return {
    model,
    system: INTENT_SYSTEM,
    prompt: `Current level: ${disarm(current)}\nProposed level: ${proposed}\n<reply>\n${disarm(text.slice(0, REPLY_LIMIT))}\n</reply>`,
    maxTokens: 300,
    effort: 'low' as const,
    timeoutMs: 20000,
  }
}

/** The helper's reading; anything outside the closed lists is "unclear", so the level stays. */
export function parseIntent(text: string): Reply {
  const o = lastObject(text)
  if (o?.action === 'keep') return { kind: 'keep' }
  if (o?.action === 'mute') return { kind: 'mute' }
  if (o?.action === 'set' && LEVELS.includes(o.level as Level)) {
    return { kind: 'set', level: o.level as Level, scope: o.scope === 'session' ? 'session' : 'answer' }
  }
  return { kind: 'unclear' }
}
