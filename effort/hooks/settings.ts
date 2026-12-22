// Settings kept between sessions in $.store, and the project's language. Pure logic.

export const THRESHOLDS = [300, 600, 1000] as const
export const TIMEOUTS = [1, 3, 5, 0] as const // minutes; 0 = the card waits without a limit
export const DEFAULT_THRESHOLD = 600
export const DEFAULT_TIMEOUT = 3

export type Lang = 'pl' | 'en'
export type Settings = { on: boolean, threshold: number, timeoutMin: number }

const pick = (value: unknown, list: readonly number[], fallback: number): number =>
  typeof value === 'number' && list.includes(value) ? value : fallback

/** Settings from the store; a value outside the closed lists (or an older record) gives the default. */
export function readSettings(raw: unknown): Settings {
  const s = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>
  return {
    on: s.on !== false,
    threshold: pick(s.threshold, THRESHOLDS, DEFAULT_THRESHOLD),
    timeoutMin: pick(s.timeoutMin, TIMEOUTS, DEFAULT_TIMEOUT),
  }
}

/** The "Język projektu" row of docs/USTAWIENIA.md, last one wins; anything but Polish is English. */
export function projectLang(settingsText: string | null): Lang {
  let lang: Lang = 'en'
  for (const line of String(settingsText || '').split(/\r?\n/)) {
    const cells = line.split('|').map((c) => c.trim())
    if (cells.length < 4 || cells[2] !== 'Język projektu') continue
    lang = String(cells[3]).toLowerCase().startsWith('polski') ? 'pl' : 'en'
  }
  return lang
}
