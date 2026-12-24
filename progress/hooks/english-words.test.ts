import { describe, expect, test } from 'claude-code/testing'
import type { RenderNode } from 'claude-code'
import { agentLine, agentObjects, agentsSummary } from './agents-bar'
import { describeTool } from './core/agents.mjs'
import type { AgentRun } from './core/agents.mjs'
import { TILE, agentTileSvg } from './core/agentfigure.mjs'
import { setLanguage } from './core/lang.mjs'
import { EN as MASCOTS } from './core/words-mascots.mjs'
import { drawnWords } from './drawn-fixture'
import { CALLS, SCREENS, heardIn, see, world } from './english-fixture'
import { groupWord, leadOf, moneyOf, statusWord } from './pane-agents'

// What the agents' pane and bar say in an English project, word for word (USPRAWNIENIA_PANELU E7). The guard
// (english.test.ts) finds a Polish word; an English word that says another state, or one form for one and for many,
// passes it, so the words that carry a meaning stand here.

const ROOT = 'C:/proj'
const agent = (over: Partial<AgentRun> = {}): AgentRun => ({
  id: 'one', type: 'Explore', description: 'Probe the cart', model: 'claude-opus-5-5', at: 0, status: 'running', endedAt: null,
  steps: 1, context: 151_150, role: 'analyst', name: 'Fox Finn', hue: 0, calls: 1, tools: [], ...over,
} as AgentRun)
/** The project's language is one for the process: set for the body, put back after it. */
function inEnglish<T>(body: () => T): T {
  setLanguage('en')
  try { return body() } finally { setLanguage(null) }
}

describe('the words of an agent in an English project', () => {
  test('every state by its own word, on the bar, on the card and over the group', () => {
    const said = inEnglish(() => (['running', 'done', 'stopped', 'failed'] as const).map((status) => [statusWord(status), agentLine(agent({ status })), leadOf(agent({ status }))]))
    expect(said).toEqual([
      ['● working', 'starting', 'Step 1 · starting'],
      ['✓ done', 'done · 1 step', 'Done · 1 step'],
      ['■ stopped', 'stopped · 1 step', 'Stopped · 1 step'],
      ['✗ error', 'error · 1 step', 'Failed before the end · 1 step'],
    ])
    expect(inEnglish(() => (['running', 'done', 'broken'] as const).map(groupWord))).toEqual(['Working', 'Done', 'Stopped'])
  })

  test('one and many', () => {
    expect(inEnglish(() => [0, 1, 2, 5, 22].map((calls) => leadOf(agent({ status: 'done', calls }))))).toEqual(['Done · 0 steps', 'Done · 1 step', 'Done · 2 steps', 'Done · 5 steps', 'Done · 22 steps'])
    const list = [agent(), agent(), agent({ status: 'done' }), agent({ status: 'stopped' }), agent({ status: 'failed' })]
    expect(inEnglish(() => agentsSummary(list))).toBe('2 working · 1 done · 2 stopped')
  })

  test('the figures of the open bar: each value under its own label, the full words in its title', () => {
    const objects = inEnglish(() => agentObjects(agent({ calls: 3 }), 65_000, { usd: 0.42, isPartial: true }))
    expect(objects.map((o) => [o.label, o.value, o.title])).toEqual([
      ['time', '1 min', 'Working for 1 min 05 s'],
      ['steps', '3', '3 steps: one for each tool call'],
      ['context', '151K', 'Context: 151K of the model’s 200K-token window'],
      ['cost', '$0.42', '$0.42 at API list prices, some steps without a price'],
      ['model', 'Opus 5.5', 'Model: Opus 5.5'],
    ])
    const ended = inEnglish(() => agentObjects(agent({ status: 'done', endedAt: 65_000 }), 90_000, null))
    expect([ended[0]!.title, ended[3]!.value, ended[3]!.title]).toEqual(['Worked for 1 min 05 s', 'none', 'Cost: not measured'])
  })

  test('every English name fits under its figure', () => {
    const names = Object.entries(MASCOTS).filter(([polish]) => /^[A-ZŁŚŻ]\S+ [A-ZŁŚŻ]\S+$/.test(polish)).map(([, name]) => name.split(' ')[1]!)
    expect(names.length).toBeGreaterThanOrEqual(45)
    const captions = names.map((caption) => drawnWords(agentTileSvg('worker', 0, { status: 'running', caption, isChosen: false })).at(-1)?.words)
    expect(captions).toEqual(names)
    // Positive control: a name wider than the tile is cut
    expect(drawnWords(agentTileSvg('worker', 0, { status: 'running', caption: 'W'.repeat(TILE.width), isChosen: false })).at(-1)?.words).toMatch(/…$/)
  })

  test('a cost: measured, partial, without a price, not measured', () => {
    const said = inEnglish(() => [{ usd: 0.42, isPartial: false, records: 1 }, { usd: 0.42, isPartial: true, records: 1 }, { usd: null, isPartial: true, records: 1 }, null].map((c) => moneyOf(agent(), c)))
    expect(said).toEqual(['$0.42', '$0.42 (partial sum)', 'no price for claude-opus-5-5', 'not measured'])
  })

  test('what each tool call says, live', () => {
    expect(inEnglish(() => CALLS.map(([tool, args]) => describeTool(tool, args, ROOT).live))).toEqual([
      'Reading STATE.md', 'Reading a file', 'Reading a.ipynb', 'Writing out.txt', 'Editing cart.ts', 'Editing a.ipynb',
      'Searching for “total”', 'Searching the files', 'Running: Run the tests', 'Running: command',
      'Searching the web: release notes', 'Searching the web', 'Opening example.com', 'Opening page',
      'Using the skill docs', 'Starting a subagent: Check the cart', 'Starting a subagent', 'Sending a message', 'Updating the task list',
      'Loading tools', 'Connector shop · list items', 'Using Frobnicate',
    ])
  })
})

test('the cost tile of the pane keeps the figure alone and says "partial sum" under it', async ($, on) => {
  const screen = SCREENS.find((s) => s.name === 'pane, agents in every state')!
  const seen = await see($, world(on), screen, 'desktop', 'en')
  const words = heardIn((JSON.parse(seen.tree) as [RenderNode])[0]).map((h) => h.text)
  // 2.1.295 draws no tile: it writes the label and the figure with the note as two lines of text
  if (words.includes('$0.01 (partial sum)')) expect(words).toContain('Agent cost')
  else expect(words).toContain('Agent cost: $0.01. partial sum')
})
