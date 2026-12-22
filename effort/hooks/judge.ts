import { JUDGE_SYSTEM, answerFormat } from './judge-prompt'
import type { Lang } from './settings'

export const LEVELS = ['low', 'medium', 'high', 'xhigh', 'max'] as const
export type Level = typeof LEVELS[number]
export type Verdict = { level: Level | 'keep', why: string }
export type HelperUsage = { model: string, in: number, out: number }
export type JudgeInput = { task: string, previous: string, current: string, model: string, lang: Lang, stage?: { id: string, recommended: Level | null } }

const TASK_LIMIT = 4000
// The longest stage prompt of this plan has 25 693 bytes (2026-12-22); a stage is judged once
const STAGE_LIMIT = 30000
const PREVIOUS_LIMIT = 600
const WHY_WORDS = 11

export function stageEffort(text: string): Level | null {
  const plain = text.replace(/[`*]/g, '')
  const recommended = /Zalecany\s+(?:>\s*)?poziom(?:\s+(?:>\s*)?\/effort\s*:|\s*:\s*\/effort)\s*(?:>\s*)?(low|medium|high|xhigh|max)\b/im.exec(plain)
  const metadata = /^Plan:[^\r\n]*Wykonawca:[^\r\n]*—\s*(?:\/)?effort\s+(low|medium|high|xhigh|max)\b/im.exec(plain)
  return (metadata?.[1] || recommended?.[1] || null) as Level | null
}

export function decision(level: string, current: string, auto: boolean, stage: string | null): 'keep' | 'auto' | 'card' {
  if (level === 'keep' || level === current || !LEVELS.includes(level as Level)) return 'keep'
  if (auto && stage) return 'keep'
  return auto ? 'auto' : 'card'
}

/** Last syntactically valid JSON object in a helper's reply, or null. */
export function lastObject(text: string): Record<string, unknown> | null {
  let last: unknown = null
  for (let start = 0; start < text.length; start++) {
    if (text[start] !== '{') continue
    let depth = 0, quoted = false, escaped = false
    for (let end = start; end < text.length; end++) {
      const c = text[end]
      if (quoted) {
        if (escaped) escaped = false
        else if (c === String.fromCharCode(92)) escaped = true
        else if (c === '"') quoted = false
      } else if (c === '"') quoted = true
      else if (c === '{') depth++
      else if (c === '}' && --depth === 0) {
        try { last = JSON.parse(text.slice(start, end + 1)); start = end } catch { /* seek another opening brace */ }
        break
      }
    }
  }
  return last && typeof last === 'object' ? last as Record<string, unknown> : null
}

/** A malformed or invalid verdict fails closed; a reason that is too long is only shortened. */
export function parseVerdict(text: string): { ok: true, verdict: Verdict } | { ok: false, why: string } {
  const last = lastObject(text)
  if (!last) return { ok: false, why: 'judge reply has no valid JSON object' }
  if (last.level !== 'keep' && !LEVELS.includes(last.level as Level)) return { ok: false, why: 'judge level outside the list' }
  if (typeof last.why !== 'string' || !last.why.trim()) return { ok: false, why: 'judge reason missing' }
  const words = last.why.trim().split(/\s+/)
  const why = words.length > WHY_WORDS ? `${words.slice(0, WHY_WORDS).join(' ')}…` : words.join(' ')
  return { ok: true, verdict: { level: last.level as Level | 'keep', why } }
}

const cut = (s: string, limit: number) => String(s || '').slice(0, limit)
export const disarm = (s: string): string => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

export function judgeRequest({ task, previous, current, model, lang, stage }: JudgeInput) {
  const subject = stage
    ? `Stage: ${disarm(stage.id)}. Recommended effort: ${stage.recommended ?? 'not given'}\n<stage_prompt>\n${disarm(cut(task, STAGE_LIMIT))}\n</stage_prompt>`
    : `<user_prompt>\n${disarm(cut(task, TASK_LIMIT))}\n</user_prompt>`
  return {
    model,
    system: `${JUDGE_SYSTEM}\n${answerFormat(lang === 'pl' ? 'Polish' : 'English')}`,
    prompt: `<task>\nCurrent effort: ${disarm(current)}\n<previous_answer>\n${disarm(cut(previous, PREVIOUS_LIMIT))}\n</previous_answer>\n${subject}\n</task>`,
    maxTokens: 300,
    effort: 'low' as const,
    timeoutMs: 20000,
  }
}

/** Full model id for pricing; never invent one when the local list lacks it. */
export function judgeModelId(list: string | null, alias: string): string {
  for (const line of String(list || '').split(/\r?\n/)) {
    if (!line.trim().startsWith('balanced:')) continue
    const fields = line.split('|').map((part) => part.trim())
    if (fields.includes(`alias: ${alias}`)) return fields.find((part) => part.startsWith('id: '))?.slice(4).trim() || alias
  }
  return alias
}

export function usageOf(model: string, usage: any): HelperUsage | null {
  if (!usage || typeof usage !== 'object') return null
  const n = (x: unknown) => typeof x === 'number' && Number.isFinite(x) && x >= 0 ? x : 0
  return { model, in: n(usage.input_tokens) + n(usage.cache_read_input_tokens) + n(usage.cache_creation_input_tokens), out: n(usage.output_tokens) }
}

/** Two calls of one decision (the judge, then the reader of a typed reply) as one ledger number. */
export function addUsage(a: HelperUsage | null, b: HelperUsage | null): HelperUsage | null {
  return a && b ? { model: a.model, in: a.in + b.in, out: a.out + b.out } : a ?? b
}

export function judgeModel(list: string | null): string {
  for (const line of String(list || '').split(/\r?\n/)) {
    const match = /^balanced:.*\|\s*alias:\s*([a-z]+)\s*(?:\||$)/.exec(line.trim())
    if (match?.[1]) return match[1]
  }
  return 'sonnet'
}
