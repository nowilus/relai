/** What the pane shows, and what a reload of the mod gives back to the same session. */
export type View = {
  /** The session the values belong to; another session starts from its own. */
  session: string
  lang: 'pl' | 'en'
  on: boolean
  auto: boolean
  muted: boolean
  /** The level kept for the whole session, or null. */
  level: 'low' | 'medium' | 'high' | 'xhigh' | 'max' | null
  /** The level the person set with /effort, as turn.step carries it; 'unknown' before the first answer. */
  base: string
  threshold: number
  timeoutMin: number
  status: string
}

declare module 'claude-code' {
  interface PluginState {
    'relai-effort': {
      view: Shaped<View>
    }
  }
}
