// relai-panel: what the running Claude Code can draw and take, by its version (USPRAWNIENIA_PANELU E4,
// R1). One table: a newer element goes in only through it, with a drawing for the versions before it —
// an older engine refuses the whole tree over one prop it does not know, and the pane is gone. The
// panel works from 2.1.295. A prop is refused only after the hook has returned, out of the mod's sight (2.1.295,
// Text `weight`), so for props this table is the only guard. The versions come from the types of each release and from trials
// (docs/plany/USPRAWNIENIA_PANELU/ROZPOZNANIE/D_proba_E3.md, section 5).
//
// Beside the table: a drawing inside a Button is asked of the surface itself (holdsDrawing in
// bar-draw.tsx, the same file in three mods), since VS Code and mobile show its label at any version.

const SINCE = {
  textLook: [2, 1, 299], // Text: size, weight, tabular
  clampedText: [2, 1, 326], // Text: maxLines
  consentedSubmit: [2, 1, 333], // $.prompt.submit: consent
  placedToast: [2, 1, 333], // $.ui.toast: place
  tileButton: [2, 1, 337], // Button holding a Box
  contextRows: [2, 1, 353], // $.session.usage: rows of the breakdown with `id`; tried on 2.1.353, absent on 2.1.295 (2026-12-24)
  hoverReveal: [2, 1, 353], // Box: hover with display and left; the oldest version it was tried on (trail-draw.test.tsx)
} as const

export type Can = Readonly<Record<keyof typeof SINCE, boolean>>

/** Whether `version` ("2.1.355", "2.1.355-dev") is `wanted` or newer; one that cannot be read is not. */
export function isAtLeast(version: string | null, wanted: readonly number[]): boolean {
  const m = /^(\d+)\.(\d+)\.(\d+)/.exec(version ?? '')
  if (!m) return false
  for (const [i, w] of wanted.entries()) {
    const n = Number(m[i + 1])
    if (n !== w) return n > w
  }
  return true
}

/** What this version can; an unknown one counts as the oldest. */
export const canOf = (version: string | null): Can =>
  Object.fromEntries(Object.entries(SINCE).map(([what, wanted]) => [what, isAtLeast(version, wanted)])) as Can

/** The second drawing: nothing newer than 2.1.295. */
export const OLDEST: Can = canOf(null)

// The engine refused an element its version should take: from then on the panel draws the older one.
// Module memory: a reload tries again.
let isRefused = false

/**
 * Draws for `version`; an element refused as it is made (a Button holding a Box on 2.1.295) throws here, and the
 * same thing is drawn once more without anything newer than the oldest version.
 */
export function drawnFor<T>(version: string | null, draw: (can: Can) => T): T {
  if (isRefused) return draw(OLDEST)
  try {
    return draw(canOf(version))
  } catch {
    const older = draw(OLDEST) // throws on its own when the version was not the reason
    isRefused = true
    return older
  }
}
