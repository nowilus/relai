// The pane's drawing: every setting as a button (the command is only a fallback), in the trail look since NOWY_WYGLAD E4
// (docs/zasoby/PANEL_RELAI/DESIGN.md, sections 4.1b and 7). One definition for every surface: trail-draw.tsx says each
// piece in words where nothing can be drawn. The heading of a group names the value chosen in it.
import type { Elements } from 'claude-code'
import type { View } from '../types'
import { MOD_ICONS } from './core/icons-mods.mjs'
import { PANEL_ICONS } from './core/icons-panel.mjs'
import type { PanelIcon } from './core/trail.mjs'
import { THRESHOLDS, TIMEOUTS } from './settings'
import { textsFor } from './texts'
import { trailDraw } from './trail-draw'
import type { TrailAct, TrailHow } from './trail-draw'
import { pick } from './trail-how'

export type Action =
  | { kind: 'on', value: boolean }
  | { kind: 'auto', value: boolean }
  | { kind: 'mute', value: boolean }
  | { kind: 'threshold', value: number }
  | { kind: 'timeout', value: number }
  | { kind: 'back' }

const NARROW = 400 // CSS px

type Choice = { key: string, label: string, isChosen: boolean, action: Action }
type Group = { key: string, title: string, icon: PanelIcon, sign: TrailAct['icon'], choices: Choice[] }

export function drawPane(el: Elements['desktop'] | Elements['terminal'] | Elements['vscode'], how: TrailHow, v: View, act: (action: Action) => void) {
  const { Box, Text } = el
  const k = trailDraw(el, how)
  const t = textsFor(v.lang).pane
  const isSession = v.level !== null
  const now = t.now(v.level ?? v.base, v.base, isSession)
  // A narrow card would cut the sentence about the level: there it stands below, in text
  const isBelow = how.isDrawn && how.px < NARROW
  const groups: Group[] = [
    { key: 'threshold', title: t.threshold, icon: PANEL_ICONS.search!, sign: 'list', choices: THRESHOLDS.map((n) => ({ key: `threshold-${n}`, label: t.chars(n), isChosen: v.threshold === n, action: { kind: 'threshold', value: n } })) },
    { key: 'timeout', title: t.timeout, icon: PANEL_ICONS.today!, sign: 'clock', choices: TIMEOUTS.map((n) => ({ key: `timeout-${n}`, label: t.minutes(n), isChosen: v.timeoutMin === n, action: { kind: 'timeout', value: n } })) },
    { key: 'mode', title: t.mode, icon: PANEL_ICONS.palette!, sign: 'push', choices: [
      { key: 'mode-card', label: t.card, isChosen: !v.auto, action: { kind: 'auto', value: false } },
      { key: 'mode-auto', label: t.auto, isChosen: v.auto, action: { kind: 'auto', value: true } },
    ] },
    { key: 'asking', title: t.asking, icon: PANEL_ICONS.question!, sign: 'eye', choices: [
      { key: 'ask', label: t.ask, isChosen: !v.muted, action: { kind: 'mute', value: false } },
      { key: 'mute', label: t.mute, isChosen: v.muted, action: { kind: 'mute', value: true } },
    ] },
    { key: 'power', title: t.power, icon: MOD_ICONS.effort!, sign: 'halt', choices: [
      { key: 'on', label: t.on, isChosen: v.on, action: { kind: 'on', value: true } },
      { key: 'off', label: t.off, isChosen: !v.on, action: { kind: 'on', value: false } },
    ] },
  ]
  return (
    <Box key="layout" flexDirection="column" paddingX={1} rowGap={1}>
      {k.card('now', {
        icon: MOD_ICONS.effort!, hue: v.on ? (isSession ? 'amber' : 'green') : 'stone', eyebrow: isBelow ? 'RelAI mod' : t.title, title: isBelow ? t.title : now, note: '', tone: 'm',
        acts: isSession ? [{ key: 'back', label: t.back, icon: 'again', role: 'calm', press: () => act({ kind: 'back' }) }] : [],
      })}
      {isBelow ? <Text key="level" color="text">{now}</Text> : null}
      {/* The status may name a file: text that wraps whole */}
      <Text key="status" color="inactive">{v.status}</Text>
      {groups.map((g) => (
        <Box key={g.key} flexDirection="column" rowGap={how.isDrawn ? 1 : 0}>
          {k.heading(`${g.key}~h`, { icon: g.icon, title: g.title, count: how.isDrawn ? g.choices.find((c) => c.isChosen)?.label ?? '' : '', isOpen: null })}
          {k.acts(`${g.key}~r`, g.choices.map((c) => pick(how, { key: c.key, label: c.label, isOn: c.isChosen, icon: g.sign, press: () => act(c.action) })))}
        </Box>
      ))}
    </Box>
  )
}
