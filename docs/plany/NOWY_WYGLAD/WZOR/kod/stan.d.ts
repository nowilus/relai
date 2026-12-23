// relai-wzor-sceny: the values the trial pane keeps for the session

export type SceneTab = 'now' | 'costs' | 'docs' | 'commands'
export type SceneStrip = { kind: 'idle' | 'stage' | 'plan' | 'done' | 'command', name?: string }
/** The look on trial: which of five, bright or calm colours, larger icons; the switch itself open; the icons in place of a tab. */
export type SceneTweak = { look: string, isBright: boolean, isBig: boolean, isOpen: boolean, isIcons: boolean }
export type SceneAgent = { id: string, role: string, hue: number }

declare module 'claude-code' {
  interface PluginState {
    'relai-wzor-sceny': {
      tab: SceneTab
      strip: SceneStrip
      tweak: SceneTweak
      /** Columns the pane is held to for measuring; 0: its own width. */
      held: number
      /** The heaviest data in place of the project's. */
      isWorst: boolean
      /** Another project's root to draw; '' for the session's own. */
      root: string
      /** A turn of the main loop is under way. */
      isWorking: boolean
      agents: SceneAgent[]
      turnPaths: { turn: string, paths: string[] }
      /** The open document, "<group>|<path>"; '' for none. */
      doc: string
      /** The groups of documents unfolded. */
      open: string[]
      /** Moves on when the project may have changed. */
      epoch: number
    }
  }
}
