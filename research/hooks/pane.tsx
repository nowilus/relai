// relai-research: the pane in the trail look (NOWY_WYGLAD E4; docs/zasoby/PANEL_RELAI/DESIGN.md, 4.1b). One definition for
// every surface: trail-draw.tsx says each piece in words where nothing can be drawn. No `$` here (P-017).
import type { Elements } from 'claude-code'
import { MOD_ICONS } from './core/icons-mods.mjs'
import { trailDraw } from './trail-draw'
import type { TrailHow } from './trail-draw'

export type ResearchPane = { isOn: boolean, isAuto: boolean, status: string, onOn: () => void, onAuto: () => void }

export function drawPane(el: Elements['desktop'] | Elements['terminal'] | Elements['vscode'], how: TrailHow, p: ResearchPane) {
  const { Box, Text } = el
  const k = trailDraw(el, how)
  return (
    <Box key="layout" flexDirection="column" paddingX={1} rowGap={1}>
      {k.card('state', {
        icon: MOD_ICONS.research!, hue: p.isOn ? 'teal' : 'stone', eyebrow: 'RelAI Research',
        title: p.isAuto ? 'Auto WebSearch notes' : 'Manual research only', note: p.isOn ? 'The mod is on' : 'The mod is off', tone: 'm',
        acts: [
          { key: 'on', label: p.isOn ? 'Turn off' : 'Turn on', icon: p.isOn ? 'halt' : 'play', role: 'calm', press: p.onOn },
          { key: 'auto', label: p.isAuto ? 'Use manual' : 'Enable auto', icon: p.isAuto ? 'pin' : 'again', role: 'calm', press: p.onAuto },
        ],
      })}
      {/* The status may hold the path of the whole result: text that wraps and can be copied */}
      <Text key="status" color="text">{p.status}</Text>
      <Text key="usage" color="inactive">/relai-research [deep] question | model id | stats</Text>
    </Box>
  )
}
