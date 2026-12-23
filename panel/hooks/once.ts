// relai-panel: a press that sends runs once (USPRAWNIENIA_PANELU E4, put off from E1). A double click
// comes as two presses a moment apart, the second often after the first has already sent, so the
// control holds for a while after its press. Module memory: a reload starts it over.

const held = new Set<string>()

/** Runs `send` unless `key` still holds; free again after `ms`, or at once when nothing was sent. */
export function once(key: string, ms: number, after: (ms: number, run: () => void) => void, send: () => Promise<boolean>): void {
  if (held.has(key)) return
  held.add(key)
  const free = () => { held.delete(key) }
  void send().then((isSent) => { if (isSent) after(ms, free); else free() }, free)
}
