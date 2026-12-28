import { describe } from 'claude-code/testing'
import { guardShare } from './english-fixture'
import { NOT_YET, PAIRS, SCREENS } from './english-c-fixture'

describe('Map, Help and the plan bar', () => guardShare(SCREENS, NOT_YET, PAIRS, 1, 2))
