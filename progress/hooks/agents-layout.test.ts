import { describe, expect, test } from 'claude-code/testing'
import type { AgentRun } from './core/agents.mjs'
import { agentsSummary, barOrder } from './agents-bar'
import { CONTROLS, PADDING, openLayout, sectionsWidth } from './agents-layout'

// USPRAWNIENIA_PANELU E8, Aneks C: the open bar at any width and with any number of agents
const COUNTS = [0, 1, 2, 3, 5, 9, 20, 100, 250]
const TITLE = 13 // the widest: "250 przerwanych" in 12 px
const size = (count: number) => ({ count, title: TITLE })
const sizes = (running: number, done: number, broken: number) => ({ running: size(running), done: size(done), broken: size(broken) })
/** Every mix of agents the bar meets. */
function* mixes() {
  for (const running of COUNTS) for (const done of COUNTS) for (const broken of [0, 1, 4, 30]) if (running || done || broken) yield [running, done, broken] as const
}

describe('the layout of the open agents bar', () => {
  test('one line of figures at any width: the words beside it with the buttons, or under it', () => {
    const bad: string[] = []
    const seen = new Set<boolean>()
    for (let columns = 40; columns <= 260; columns += 3) for (const [running, done, broken] of mixes()) {
      const all = sizes(running, done, broken)
      const l = openLayout(columns, all)
      const at = `${columns} columns, ${running}/${done}/${broken}`
      const used = l.isUnder ? sectionsWidth(l.room, all, l.isCut) : sectionsWidth(l.room, all, false) + l.words + CONTROLS + 2 * l.gap
      if (used > columns - PADDING) bad.push(`${at}: ${used} cells`)
      // Nobody is lost: a section with agents has a tile for them, and never more tiles than agents
      for (const [have, room] of [[running, l.room.running], [done, l.room.done], [broken, l.room.broken]] as const) {
        if ((have > 0) !== (room > 0) || room > have) bad.push(`${at}: ${room} tiles for ${have}`)
      }
      if (l.isCut && (columns >= 60 || !l.isUnder)) bad.push(`${at}: titles cut`)
      seen.add(l.isUnder)
    }
    expect(bad.slice(0, 5)).toEqual([])
    expect(seen.size).toBe(2)
  })

  test('a narrower window only takes: once the words stand under the figures they stay there', () => {
    const bad: string[] = []
    for (const [running, done, broken] of mixes()) {
      for (let columns = 260; columns > 40; columns -= 1) {
        const [wide, narrow] = [openLayout(columns, sizes(running, done, broken)), openLayout(columns - 1, sizes(running, done, broken))]
        if (wide.isUnder && !narrow.isUnder) bad.push(`${running}/${done}/${broken}: beside again at ${columns - 1}`)
      }
    }
    expect(bad.slice(0, 5)).toEqual([])
  })

  test('a swarm shows no more figures than a glance takes', () => {
    for (const columns of [42, 92, 140, 240]) {
      const { room } = openLayout(columns, sizes(100, 100, 100))
      expect(room.running + room.done + room.broken).toBeLessThanOrEqual(12)
    }
  })
})

describe('the words of the agents bar', () => {
  const agent = (id: string, status: AgentRun['status']) => ({ id, status }) as AgentRun
  test('the summary speaks Polish numbers', () => {
    const many = (n: number, status: AgentRun['status']) => Array.from({ length: n }, (_, i) => agent(`${status}${i}`, status))
    expect(agentsSummary(many(1, 'running'))).toBe('1 pracuje')
    expect(agentsSummary(many(3, 'running'))).toBe('3 pracują')
    expect(agentsSummary(many(12, 'running'))).toBe('12 pracuje')
    expect(agentsSummary([...many(22, 'running'), ...many(5, 'done')])).toBe('22 pracują · 5 skończyło')
    expect(agentsSummary([...many(1, 'done'), ...many(1, 'failed'), ...many(2, 'stopped')])).toBe('1 skończył · 3 przerwani')
  })
  test('those at work first, the newest first in each half', () => {
    const list = [agent('a', 'done'), agent('b', 'running'), agent('c', 'failed'), agent('d', 'running')]
    expect(barOrder(list).map((a) => a.id)).toEqual(['d', 'b', 'c', 'a'])
  })
})
