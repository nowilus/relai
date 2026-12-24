import { describe } from 'claude-code/testing'
import { ENGLISH_PLANLESS, POLISH_PLANLESS, guard } from './english-fixture'
import type { Screen } from './english-fixture'
import type { Ui } from './tabs-fixture'
import { pressCommand } from './commands-fixture'

// Part A of step 2 (USPRAWNIENIA_PANELU E7): Commands, the forms, the cards and the line about what was sent.
// A screen the panel gains here is added to SCREENS; one that speaks English leaves NOT_YET, which ends empty.
// The pairs of the part's own files go into PAIRS: the guard learns from their Polish sides what is a Polish word.

const press = (...keys: string[]) => async (ui: Ui) => { for (const key of keys) await ui.press({ key }) }

const SCREENS: Screen[] = [
  { name: 'Commands', tab: 'commands' },
  { name: 'Commands: the narrowest pane', tab: 'commands', columns: 31 },
  { name: 'Commands: a form', tab: 'commands', reach: (ui) => pressCommand(ui, 'relai-branch') },
  { name: 'Card: the start of a stage', tab: 'now', reach: press('now-start') },
  { name: 'Card: the stage sent', tab: 'now', reach: press('now-start', 'confirm-yes') },
  { name: 'Card: the stage refused', tab: 'now', reach: press('now-start', 'confirm-no') },
  { name: 'Card: a new plan', tab: 'now', english: ENGLISH_PLANLESS, polish: POLISH_PLANLESS, reach: press('plan-go') },
]

const NOT_YET: string[] = SCREENS.map((s) => s.name)
const PAIRS: Readonly<Record<string, string>>[] = []

describe('Commands and cards', () => guard(SCREENS, NOT_YET, PAIRS))
