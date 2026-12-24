import { describe } from 'claude-code/testing'
import { ENGLISH_PLANLESS, POLISH_PLANLESS, guard } from './english-fixture'
import type { Screen } from './english-fixture'
import type { Ui } from './tabs-fixture'

// Part C of step 2 (USPRAWNIENIA_PANELU E7): Map, Help and the plan bar above the prompt.
// A screen the panel gains here is added to SCREENS; one that speaks English leaves NOT_YET, which ends empty.
// The pairs of the part's own files go into PAIRS: the guard learns from their Polish sides what is a Polish word.

const press = (...keys: string[]) => async (ui: Ui) => { for (const key of keys) await ui.press({ key }) }

const SCREENS: Screen[] = [
  { name: 'Map', tab: 'map' },
  { name: 'Map: no plan', tab: 'map', english: ENGLISH_PLANLESS, polish: POLISH_PLANLESS },
  { name: 'Map: the narrowest pane', tab: 'map', columns: 31 },
  { name: 'Help', tab: 'help' },
  { name: 'Help: the cheat sheet', tab: 'help', reach: press('fold-help:sheet') },
  { name: 'Help: the narrowest pane', tab: 'help', columns: 31 },
  { name: 'Plan bar', tab: 'bar' },
  { name: 'Plan bar: no plan', tab: 'bar', english: ENGLISH_PLANLESS, polish: POLISH_PLANLESS },
]

const NOT_YET: string[] = SCREENS.map((s) => s.name)
const PAIRS: Readonly<Record<string, string>>[] = []

describe('Map, Help and the plan bar', () => guard(SCREENS, NOT_YET, PAIRS))
