// The pane's drawing: every setting as a button (the command is only a fallback). The chosen value
// of a group is a secondary button with a dot (docs/zasoby/PANEL_RELAI/DESIGN.md, section 7).
import type { View } from '../types'
import { THRESHOLDS, TIMEOUTS } from './settings'
import { textsFor } from './texts'

export type Action =
  | { kind: 'on', value: boolean }
  | { kind: 'auto', value: boolean }
  | { kind: 'mute', value: boolean }
  | { kind: 'threshold', value: number }
  | { kind: 'timeout', value: number }
  | { kind: 'back' }

type Choice = { key: string, label: string, isChosen: boolean, action: Action }

export function drawPane(ui: { Box: any, Text: any, Button: any }, v: View, act: (action: Action) => void) {
  const { Box, Text, Button } = ui
  const t = textsFor(v.lang).pane
  const button = (key: string, label: string, action: Action) => (
    <Box key={`${key}~b`} flexShrink={0}><Button key={key} label={label} variant="secondary" onPress={() => act(action)} /></Box>
  )
  const group = (key: string, title: string, choices: Choice[]) => (
    <Box key={key} flexDirection="column">
      <Text color="inactive">{title}</Text>
      <Box key={`${key}~r`} flexDirection="row" flexWrap="wrap" columnGap={1} rowGap={1}>
        {choices.map((c) => button(c.key, c.isChosen ? `● ${c.label}` : c.label, c.action))}
      </Box>
    </Box>
  )
  const isSession = v.level !== null
  return (
    <Box key="layout" flexDirection="column" paddingX={1} rowGap={1}>
      <Text color="text" bold>{t.title}</Text>
      <Box key="now" flexDirection="column" rowGap={1}>
        <Text color="text">{t.now(v.level ?? v.base, v.base, isSession)}</Text>
        {isSession && <Box key="back~r" flexDirection="row">{button('back', t.back, { kind: 'back' })}</Box>}
        <Text color="inactive">{v.status}</Text>
      </Box>
      {group('threshold', t.threshold, THRESHOLDS.map((n) => ({ key: `threshold-${n}`, label: t.chars(n), isChosen: v.threshold === n, action: { kind: 'threshold', value: n } })))}
      {group('timeout', t.timeout, TIMEOUTS.map((n) => ({ key: `timeout-${n}`, label: t.minutes(n), isChosen: v.timeoutMin === n, action: { kind: 'timeout', value: n } })))}
      {group('mode', t.mode, [
        { key: 'mode-card', label: t.card, isChosen: !v.auto, action: { kind: 'auto', value: false } },
        { key: 'mode-auto', label: t.auto, isChosen: v.auto, action: { kind: 'auto', value: true } },
      ])}
      {group('asking', t.asking, [
        { key: 'ask', label: t.ask, isChosen: !v.muted, action: { kind: 'mute', value: false } },
        { key: 'mute', label: t.mute, isChosen: v.muted, action: { kind: 'mute', value: true } },
      ])}
      {group('power', t.power, [
        { key: 'on', label: t.on, isChosen: v.on, action: { kind: 'on', value: true } },
        { key: 'off', label: t.off, isChosen: !v.on, action: { kind: 'on', value: false } },
      ])}
    </Box>
  )
}
