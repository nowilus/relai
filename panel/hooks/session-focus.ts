// relai-panel: the session's focus and the session /clear replaced, moved out of register.tsx
// (USPRAWNIENIA_PANELU E4) without a change of behavior. No `$` here (P-023 pkt 10).

import { focusPath, isSameWork, parseFocus, serializeFocus } from './focus'
import type { Focus, FocusTarget } from './focus'
import { join } from './fmt'
import type { Host } from './host'
import { bump } from './memo'
import { readWork } from './pane-io'

// ---------- the session's focus (Z12, Aneks A) ----------
// One file a session (focus.ts, FOCUS_DIR), written and read here.
// A prompt that names a stage prompt or a thread card sets it (source "auto"); "Zmień" in "Teraz"
// sets it by hand, and a hand-set focus is never overwritten by a prompt.

// The focus of a session /clear replaced, handed to the session that follows (P-020 pkt 4: the id
// changes, no session.start); module memory: a reload between the two loses it, the next prompt
// that names a file sets it again
let carried: { from: string, focus: Focus } | null = null
export const carry = (what: typeof carried): void => { carried = what }

async function writeFocus(h: Host, f: Focus) {
  const id = await syncSession(h)
  await h.write(join(h.session().cwd, focusPath(id)), serializeFocus(f))
  h.set(await readWork(h, true))
  bump('now', 'map')
  h.redraw()
}

// The session the engine runs now: after /clear the id changes with no session.start, and its first
// turn may come from the plugin's own send, which raises no prompt.submit here (P-022 pkt 1), so
// every turn asks. A new id takes the focus /clear handed over (once, and only to the session that
// followed the one it came from; a hand-set choice stays hand-set), and its files are read anew.
export async function syncSession(h: Host): Promise<string> {
  const id = await h.sessionId()
  if (id === h.session().id) return id
  h.set({ id })
  const handed = carried && carried.from !== id ? carried.focus : null
  carried = null
  if (handed && parseFocus(await h.read(join(h.session().cwd, focusPath(id)))) === null) {
    await h.write(join(h.session().cwd, focusPath(id)), serializeFocus({ ...handed, at: await h.now() }))
  }
  h.set(await readWork(h, true))
  bump()
  h.redraw()
  return id
}

export async function followFocus(h: Host, target: FocusTarget | null) {
  const id = await syncSession(h)
  if (target === null) return
  const current = parseFocus(await h.read(join(h.session().cwd, focusPath(id))))
  if (current?.source === 'manual' || isSameWork(current, target)) return
  return writeFocus(h, { ...target, source: 'auto', at: await h.now() })
}

export async function chooseFocus(h: Host, target: FocusTarget | 'outside') {
  const at = await h.now()
  return writeFocus(h, target === 'outside' ? { kind: 'outside', source: 'manual', at } : { ...target, source: 'manual', at })
}
