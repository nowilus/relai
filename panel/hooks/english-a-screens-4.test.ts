import { describe } from 'claude-code/testing'
import { guardShare } from './english-fixture'
import { NOT_YET, PAIRS, SCREENS } from './english-a-fixture'

describe('Commands and cards', () => guardShare(SCREENS, NOT_YET, PAIRS, 3, 4))
