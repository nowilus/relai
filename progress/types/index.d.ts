// relai-progress: the values its pane draws from, held by the host in $.state for the
// session, so a hot reload keeps the agents seen so far (the engine forgets a finished one).
// The shapes are core/panel/agents.mjs AgentRun, spelled out:
// the validator reads this contract on its own, without the imports of the module.

export type AgentStatus = 'running' | 'done' | 'stopped' | 'failed'

export type AgentRunState = {
  id: string
  type: string
  description: string
  model: string
  at: number
  status: AgentStatus
  endedAt: number | null
  steps: number
  context: number
  /** RelAI Agents (AGENTS_KRABY P3): the role, its name from the role's pool, the agent's colour,
   *  its tool calls and the newest of them; a list kept by 0.5.0 gets them at session start. */
  role: 'reviewer' | 'auditor' | 'developer' | 'manager' | 'architect' | 'analyst' | 'tester' | 'writer' | 'worker'
  name: string
  hue: number
  calls: number
  tools: ToolStepState[]
}

export type ToolStepState = {
  kind: 'command' | 'connector' | 'read' | 'write' | 'search' | 'web' | 'skill' | 'agent' | 'tool'
  label: string
  dim: string
  live: string
}

declare module 'claude-code' {
  interface PluginState {
    'relai-progress': {
      /** The session's subagents, oldest first, finished ones kept (MAX_AGENTS). */
      agents: AgentRunState[]
      /** The groups of the RelAI Agents pane folded away (AGENTS_KRABY P4). */
      foldedGroups: ('running' | 'done' | 'broken')[]
      /** The agents whose every step is shown in the pane. */
      openSteps: string[]
      /** The frame of an agent's card: drawn under it with the agent's shadow, or a Box frame (calibration). */
      cardFrame: 'draw' | 'box'
      /** The agents' bar above the prompt (E8): whether it is open, and the agent on its card ('' the first one). */
      isBarOpen: boolean
      barAgent: string
    }
  }
}
