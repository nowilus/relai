// The drawn words and buttons of the RelAI bars above the prompt (USPRAWNIENIA_PANELU E8, Aneks C): letters as outlines
// and a round sign with bare words. A surface without `Svg`, or a letter the face lacks (another session's title),
// gets the surface's own text and button instead.
//
// One file, three copies byte for byte (AUDYT_MODOW Z6; core/panel/tests/mods-parity.test.js): relai-panel,
// relai-progress, relai-cache-keeper. As bar-card.tsx it imports no core file, whose folder differs from plugin to
// plugin: the caller passes what it drew with. No `$` here (P-023 pkt 10).

import type { Elements, RenderChildren } from 'claude-code'

type AnyTable = Elements[keyof Elements]
type Drawing = { svg: string, width: number, height: number }

/** What words mean: a value, a label, at work, done, broken. */
export type Tone = 't' | 'm' | 'run' | 'ok' | 'bad' | 'here'
export type Words = readonly { words: string, tone: Tone }[]

/** The core's drawing functions (drawntext.mjs, drawnbutton.mjs) and the theme's keys, passed by the caller. */
export type BarArt<Icon extends string> = {
  wordsSvg: (parts: Words, px: number, maxPx?: number) => Drawing
  isDrawable: (words: string) => boolean
  drawnButton: (o: { label: string, icon: Icon, role: 'main' | 'calm' | 'stop' }) => Drawing
  key: { text: string, muted: string, running: string, done: string, failed: string }
}

export type BarButton<Icon extends string> = {
  key: string
  label: string
  icon: Icon
  role: 'main' | 'calm' | 'stop'
  /** What the button says to a reader that cannot see it, when its label alone is too short. */
  title?: string
  hotkey?: string
  onPress: () => unknown
}

/** CSS px of a column of the app, and a wide letter's share of its size. */
const PX_PER_COLUMN = 7.5
const WIDEST = 0.72

let canHold: boolean | null = null
/**
 * Whether a Button may hold a drawing. An older app (2.1.295 did) refuses such an element as it is made and would leave
 * the person without the whole bar; asked once, by making one.
 */
export function holdsDrawing(el: AnyTable): boolean {
  if (!('Svg' in el)) return false
  if (canHold === null) {
    const { Button, Svg } = el
    try {
      canHold = Boolean(<Button key="probe" plain label="probe" onPress={() => undefined}><Svg source='<svg xmlns="http://www.w3.org/2000/svg" width="1" height="1"/>' alt="probe" width={1} height={1} /></Button>)
    } catch { canHold = false }
  }
  return canHold
}

export function barDraw<Icon extends string>(el: AnyTable, isGui: boolean, art: BarArt<Icon>) {
  const { Box, Text, Button } = el
  const Svg = isGui && 'Svg' in el ? el.Svg : null
  const color: Readonly<Record<Tone, string>> = { t: art.key.text, m: art.key.muted, run: art.key.running, ok: art.key.done, bad: art.key.failed, here: art.key.running }

  /** Words side by side; the last part gives way to `maxPx`. */
  const say = (key: string, parts: Words, px: number, maxPx?: number): RenderChildren => {
    if (Svg && parts.every((x) => art.isDrawable(x.words))) {
      const drawn = art.wordsSvg(parts, px, maxPx)
      return <Box key={key} flexShrink={0}><Svg source={drawn.svg} alt={parts.map((x) => x.words).join(' ')} width={drawn.width} height={drawn.height} /></Box>
    }
    // Beside drawings nothing gives way by itself, so words the face lacks get the width they may take at most
    const about = parts.reduce((sum, x) => sum + x.words.length + 1, 0) * px * WIDEST
    const width = Svg && maxPx !== undefined ? { width: Math.max(1, Math.floor(Math.min(maxPx, about) / PX_PER_COLUMN)) } : {}
    return (
      <Box key={key} flexDirection="row" flexShrink={1} columnGap={1} overflow="hidden" {...width}>
        {parts.map((x, i) => <Text key={`w-${i}`} bold={x.tone !== 'm'} color={color[x.tone]} wrap="truncate">{x.words}</Text>)}
      </Box>
    )
  }

  const button = (b: BarButton<Icon>): RenderChildren => {
    const hotkey = b.hotkey ? { hotkey: b.hotkey } : {}
    if (!Svg || !holdsDrawing(el)) return <Button key={b.key} label={b.label} variant="primary" {...hotkey} onPress={b.onPress} />
    const drawn = art.drawnButton(b)
    return <Button key={b.key} plain label={b.title ?? b.label} {...hotkey} onPress={b.onPress}><Svg source={drawn.svg} alt={b.label} width={drawn.width} height={drawn.height} /></Button>
  }

  return { say, button, Svg }
}
