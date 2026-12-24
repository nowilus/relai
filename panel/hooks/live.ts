// relai-panel: who works in this session now, for the scene of "Teraz" (USPRAWNIENIA_PANELU E5): the main turn and the
// subagents with a turn under way. Kept in $.state by register.tsx, so the pane alone is drawn again when it moves.
// Pure, and the same object comes back when nothing changed: no drawing for nothing.

import { pickHue, roleOf } from './core/mascots.mjs'

/** `at`: when it was last seen at work. */
export type LiveAgent = { id: string, role: string, hue: number, at: number }
export type Live = { isWorking: boolean, agents: LiveAgent[] }
export const AT_REST: Live = { isWorking: false, agents: [] }

export const working = (was: Live, is: boolean): Live => (was.isWorking === is ? was : { ...was, isWorking: is })

const SEEN_EVERY = 5 * 60_000 // a step writes the time anew only after this long
const GONE_AFTER = 20 * 60_000 // twice the longest a tool may run: an agent stopped from outside says no goodbye

/** An agent starts or is seen at a step. Its type is known at the start alone, and a step may come first. */
export function joined(was: Live, id: string, at: number, a?: { type?: string, description?: string }): Live {
  const known = was.agents.find((x) => x.id === id)
  if (!known) return { ...was, agents: [...was.agents, { id, role: roleOf(a ?? {}), hue: pickHue(was.agents.map((x) => x.hue), was.agents.length), at }] }
  if (!a && at - known.at < SEEN_EVERY) return was
  const next: LiveAgent = { ...known, at, role: a ? roleOf(a) : known.role }
  return { ...was, agents: was.agents.map((x) => (x.id === id ? next : x)) }
}

/** Without the agents not seen for so long that they cannot be at work any more. */
export const awake = (was: Live, now: number): Live =>
  (was.agents.some((x) => now - x.at > GONE_AFTER) ? { ...was, agents: was.agents.filter((x) => now - x.at <= GONE_AFTER) } : was)

export const left = (was: Live, id: string): Live =>
  (was.agents.some((x) => x.id === id) ? { ...was, agents: was.agents.filter((x) => x.id !== id) } : was)
