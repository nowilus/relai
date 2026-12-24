import { describe, expect, test } from 'claude-code/testing'
import type { NextInput, Ready } from './next-step'
import { ASKING, nextStep } from './next-step'
import { commitLabel, commitPrompt, parseGitStatus, repoState, repoWords } from './repo-state'
import { OPENED_TTL_MS, askedOf, effortOf, modelIdOf, modelWords, openedFile, openedOf, overFile, readyStage, sessionIdOf, waitingSession, weakWords } from './beside'
import { isAtLeast } from './since'
import { startSessionArgs } from './launch'

// The next step's pure half (USPRAWNIENIA_PANELU E8): which row the state asks for, and what git, the
// plan and the app's tools say. The row drawn and pressed is in next-row.test.ts.

const READY: Ready = { topic: 'PANEL_X', stage: 'E2', name: 'Decyzje', isOther: false, model: 'claude-opus-5-6', effort: 'high', warn: '', isBeside: true }
const REPO = { files: 3, unsent: 1, hasRemote: true }
const CALM: NextInput = { isCard: false, isAsking: false, isWorking: false, said: null, consent: null, ready: null, opened: null, repo: null, waiting: null }
const ALL: NextInput = { ...CALM, consent: { stage: 'E2' }, ready: READY, repo: REPO, waiting: { title: 'Inna' } }
const labels = (x: NextInput) => nextStep(x)?.actions.map((a) => a.label) ?? null

describe('the order of the next step', () => {
  test('a card, then "Zaczynamy", then the stage with the changes beside it, then another session, then nothing', () => {
    expect(nextStep({ ...ALL, isCard: true })).toBeNull() // the card's own row stands there
    expect(labels(ALL)).toEqual(['Zaczynamy'])
    expect(labels({ ...ALL, consent: null })).toEqual(['Otwórz E2 obok', 'Commit i push'])
    expect(labels({ ...ALL, consent: null, repo: null })).toEqual(['Otwórz E2 obok'])
    // The stage of another plan than the one drawn says whose it is
    expect(nextStep({ ...CALM, ready: { ...READY, isOther: true } })?.words).toBe('Następny w PANEL_X: E2')
    expect(nextStep({ ...CALM, ready: { ...READY, isOther: true }, opened: { stage: 'E2', session: null } })?.words).toBe('PANEL_X: E2 jest już otwarty')
    expect(labels({ ...ALL, consent: null, ready: null })).toEqual(['Commit i push'])
    expect(labels({ ...ALL, consent: null, ready: null, repo: null })).toEqual(['Otwórz obok'])
    expect(nextStep(CALM)).toBeNull()
  })

  test('the work not chosen: "Wybierz pracę…" first, the stage right after it; no commit there', () => {
    const step = nextStep({ ...ALL, isAsking: true })
    expect(step?.kind).toBe('pick')
    expect(step?.words).toBe(ASKING)
    expect(labels({ ...ALL, isAsking: true })).toEqual(['Wybierz pracę…', 'Otwórz E2 obok'])
    expect(labels({ ...CALM, isAsking: true })).toEqual(['Wybierz pracę…'])
  })

  test('while Claude works there is no next step; the choice of work alone stays, as before', () => {
    expect(nextStep({ ...ALL, isWorking: true })).toBeNull()
    expect(nextStep(ALL)).not.toBeNull() // positive control: the same state at rest
    expect(labels({ ...ALL, isAsking: true, isWorking: true })).toEqual(['Wybierz pracę…'])
  })

  test('what a press came to stands in the same row, its buttons beside it; one at work has none', () => {
    const failed = nextStep({ ...CALM, ready: READY, said: { text: 'Nie otwarto E2', kind: 'error' } })
    expect(failed).toEqual({ kind: 'next', words: 'Nie otwarto E2', tone: 'error', actions: [{ key: 'open', label: 'Otwórz E2 obok' }] })
    expect(labels({ ...CALM, ready: READY, said: { text: 'Otwieram E2…', kind: 'busy' } })).toEqual([])
  })

  test('a stage opened already: said, with "Pokaż" when its session is known', () => {
    const step = nextStep({ ...CALM, ready: READY, opened: { stage: 'E2', session: 'local_1' } })
    expect(step?.words).toBe('E2 jest już otwarty')
    expect(step?.actions).toEqual([{ key: 'show', label: 'Pokaż' }])
    expect(labels({ ...CALM, ready: READY, opened: { stage: 'E2', session: null } })).toEqual([])
  })

  test('a session too weak for the plan says so before the press; without the app’s tools the label promises no split', () => {
    expect(nextStep({ ...CALM, ready: { ...READY, warn: 'Ta sesja działa na Sonnet 5.6' } })?.words).toContain('Ta sesja działa na Sonnet 5.6')
    expect(labels({ ...CALM, ready: { ...READY, isBeside: false } })).toEqual(['Otwórz E2 w nowej sesji'])
  })

  test('a long title of another session is cut, never the row pushed wide', () => {
    expect((nextStep({ ...CALM, waiting: { title: 'x'.repeat(200) } })?.words ?? '').length).toBeLessThan(100)
  })
})

const Z = String.fromCharCode(0)
const git = (...records: string[]) => records.join(Z) + Z
const CHANGED = '1 .M N... 100644 100644 100644 aaa bbb docs/a b.md'

describe('what git says', () => {
  test('changed, renamed and new files, and the commits ahead of the branch it follows', () => {
    const s = parseGitStatus(git('# branch.oid abc', '# branch.head main', '# branch.upstream origin/main', '# branch.ab +2 -1',
      CHANGED, '2 R. N... 100644 100644 100644 aaa bbb R100 nowa.md', '? stara nazwa.md', '? .claude/launch.json', 'u UU N... 1 2 3 4 a b c konflikt.md'))
    // The rename's old name is a record of its own and starts like a new file: it is not one
    expect(s).toEqual({ changed: 3, untracked: ['.claude/launch.json'], ahead: 2, isBorn: true, branch: 'main' })
  })

  test('a branch that follows none, and a folder before its first commit', () => {
    expect(parseGitStatus(git('# branch.oid abc', '# branch.head x')).ahead).toBeNull()
    expect(parseGitStatus(git('# branch.oid (initial)', '# branch.head main')).isBorn).toBe(false)
  })

  test('the branch by its whole name; a commit without one has none', () => {
    expect(parseGitStatus(git('# branch.oid abc', '# branch.head fix/okno na (detached)-x')).branch).toBe('fix/okno na (detached)-x')
    expect(parseGitStatus(git('# branch.oid abc', '# branch.head (detached)')).branch).toBeNull()
  })

  test('a file outside git from before the session holds no button; one made since does', () => {
    const at = (untracked: string[], base: string[]) => repoState({ changed: 0, untracked, ahead: 0, isBorn: true, branch: 'main' }, { base, hasRemote: true, unsent: 0 })
    expect(commitLabel(at(['.claude/launch.json'], ['.claude/launch.json']))).toBeNull()
    expect(commitLabel(at(['.claude/launch.json', 'nowy.md'], ['.claude/launch.json']))).toBe('Commit i push')
    expect(at(['.claude/launch.json', 'nowy.md'], ['.claude/launch.json']).files).toBe(1)
  })

  test('unsent commits alone keep the button; without a remote it is "Commit" and nothing is unsent', () => {
    expect(commitLabel({ files: 0, unsent: 2, hasRemote: true })).toBe('Commit i push')
    const local = repoState({ changed: 1, untracked: [], ahead: null, isBorn: true }, { base: [], hasRemote: false, unsent: 7 })
    expect([commitLabel(local), local.unsent]).toEqual(['Commit', 0])
    expect(commitPrompt(local)).not.toContain('push')
    expect(commitPrompt(REPO)).toContain('push') // positive control
  })

  test('the words count in Polish and say "w folderze"; the prompt asks for the scope first', () => {
    expect(repoWords({ files: 1, unsent: 0, hasRemote: true })).toBe('1 niezapisany plik w folderze')
    expect(repoWords({ files: 3, unsent: 5, hasRemote: true })).toBe('3 niezapisane pliki, 5 niewysłanych commitów w folderze')
    expect(commitPrompt(REPO).indexOf('sprawdź zakres')).toBeLessThan(commitPrompt(REPO).indexOf('zdalnego repozytorium'))
  })
})

const status = (e1: string, e2: string, head = '**ZAAKCEPTOWANY 2026-10-08** · Model wykonawczy etapów: **Opus 5.6 w Claude Code** (klasa `strong`)') => [
  '# STATUS — plan PANEL_X', '', `Plan: [PLAN.html](PLAN.html) · Status planu: ${head}`, '',
  '| Etap | Nazwa | Status | Prompt | Uwagi |', '|---|---|---|---|---|',
  `| E1 | Szkielet | ${e1} | — | |`, `| E2 | Decyzje | ${e2} | [P](PROMPT_ETAP_2.md) | |`, '| E3 | Mapa | OCZEKUJE | — | |',
].join('\n')
const MODELS = [
  'list-date: 2026-12-21', '',
  'strong: Opus 5.6 | alias: opus | id: claude-opus-5-6 | family: claude',
  'strong: Fable 5.2 | alias: fable | id: claude-fable-5-2 | family: claude',
  'balanced: Sonnet 5.6 | alias: sonnet | id: claude-sonnet-5-6 | family: claude',
].join('\n')
const READY_MD = status('ZREALIZOWANY 2026-10-08', 'GOTOWY DO STARTU')

describe('the stage, the model and the effort', () => {
  test('a stage waits only when none is in progress and the plan is accepted and not paused', () => {
    expect(readyStage(READY_MD)).toEqual({ id: 'E2', name: 'Decyzje' })
    expect(readyStage(status('W TOKU', 'GOTOWY DO STARTU'))).toBeNull()
    expect(readyStage(status('ZREALIZOWANY', 'GOTOWY DO STARTU', '**DO AKCEPTACJI**'))).toBeNull()
    expect(readyStage(status('ZREALIZOWANY', 'GOTOWY DO STARTU', '**ZAAKCEPTOWANY 2026-10-08**, **WSTRZYMANY 2026-10-27**'))).toBeNull()
    expect(readyStage(READY_MD, 'E3')).toBeNull()
  })

  test('the model’s id by the project’s list, the effort from the stage prompt before the plan’s line', () => {
    expect(modelIdOf('Opus 5.6', MODELS, 'claude-fable-5-2')).toBe('claude-opus-5-6')
    expect(modelIdOf('Sonnet 5.6', MODELS, 'claude-opus-5-6')).toBe('claude-sonnet-5-6') // a stage meant for the cheaper one
    expect(effortOf(READY_MD, '> Wykonawca: **Opus 5.6** — `/effort xhigh`. Zalecany `/effort`: `high`')).toBe('xhigh')
    expect(effortOf(READY_MD.replace('(klasa', 'na effort medium (klasa'), null)).toBe('medium')
    expect(effortOf(READY_MD, null)).toBeNull()
  })

  test('no model named, or one the list lacks: this session’s own, since the app would take its subagent model', () => {
    for (const required of [null, 'Opus 5.5']) {
      expect(modelIdOf(required, MODELS, 'claude-opus-5-6')).toBe('claude-opus-5-6')
      expect(modelIdOf(required, MODELS, 'claude-opus-5-6[1m]')).toBe('claude-opus-5-6')
      expect(modelIdOf(required, MODELS, 'Opus 5.6')).toBe('claude-opus-5-6') // the name /model shows
      expect(modelIdOf(required, null, 'claude-opus-5-6')).toBe('claude-opus-5-6')
      expect(modelIdOf(required, MODELS, null)).toBeNull()
      expect(modelIdOf(required, MODELS, 'nieznany')).toBeNull() // no id to pass: never a guess
    }
  })

  test('a project’s old list never sends the new session back to an older model', () => {
    const OLD = 'list-date: 2026-09-03\n\nstrong: Opus 5 | alias: opus | id: claude-opus-5\nbalanced: Sonnet 5 | alias: sonnet | id: claude-sonnet-5'
    expect(modelIdOf('Opus 5', OLD, 'claude-fable-5-2')).toBe('claude-opus-5') // positive control: the list is read
    for (const required of [null, 'Opus', 'Opus 5.6']) expect(modelIdOf(required, OLD, 'claude-opus-5-6')).toBe('claude-opus-5-6')
    expect(modelWords(null, 'claude-opus-5-6', OLD)).toContain('na claude-opus-5-6')
  })

  test('a model above this session’s is one the app ignores: its own goes instead, and the row says so', () => {
    const WITH_FABLE = `${MODELS}\nstrong: Fable 5.2 | alias: fable | id: claude-fable-5-2`
    expect(modelIdOf('Fable 5.2', WITH_FABLE, 'claude-opus-5-6')).toBe('claude-opus-5-6')
    expect(modelWords('Fable 5.2', 'claude-opus-5-6', WITH_FABLE)).toBe('Z tej sesji aplikacja nie otworzy Fable 5.2, więc nowa sesja ruszy jak ta: na Opus 5.6')
    expect(modelIdOf('Opus 5.6', MODELS, 'claude-sonnet-5-6')).toBe('claude-sonnet-5-6')
  })

  test('this session on the very model the plan asks for: nothing to say, whatever the list holds', () => {
    expect(modelWords('Opus 5.5', 'claude-opus-5-5', MODELS)).toBe('')
    expect(modelWords('Opus 5.6', 'claude-opus-5-6', null)).toBe('')
    expect(modelWords('Sonnet 5.6', 'claude-opus-5-6', null)).toBe('Projekt nie ma listy modeli, więc nowa sesja ruszy jak ta: na claude-opus-5-6')
  })

  test('the row says whose model the new session takes when the plan names none', () => {
    expect(modelWords(null, 'claude-opus-5-6', MODELS)).toBe('Plan nie wskazuje modelu etapu, więc nowa sesja ruszy jak ta: na Opus 5.6')
    expect(modelWords('Opus 5.5', 'claude-opus-5-6', MODELS)).toBe('Na liście modeli nie ma Opus 5.5, więc nowa sesja ruszy jak ta: na Opus 5.6')
    expect(modelWords('Opus 5.6', 'claude-opus-5-6', MODELS)).toBe('')
    expect(modelWords(null, null, MODELS)).toBe('Plan nie wskazuje modelu etapu, więc nowa sesja ruszy na domyślnym modelu aplikacji')
    expect(modelWords('Opus 5.6', 'claude-sonnet-5-6', MODELS)).toContain('ruszy najwyżej na nim')
  })

  test('only a weaker class is warned of', () => {
    expect(weakWords('Opus 5.6', 'claude-sonnet-5-6', MODELS)).toBe('Ta sesja działa na Sonnet 5.6, więc nowa ruszy najwyżej na nim, a plan wymaga Opus 5.6')
    for (const m of ['claude-opus-5-6', 'claude-opus-5-5', 'claude-fable-5-2', 'nieznany', null]) expect(weakWords('Opus 5.6', m, MODELS)).toBe('')
  })

  test('what /relai-stage names: both, one, or neither; the token never counts', () => {
    expect(askedOf('PANEL_X E2 --zgoda-panelu karta-abc-1')).toEqual({ topic: 'PANEL_X', stage: 'E2' })
    expect(askedOf('E5')).toEqual({ topic: '', stage: 'E5' })
    expect(askedOf('')).toEqual({ topic: '', stage: '' })
  })

  test('the session’s brief: the plan’s model and effort, and without a card it says there is no consent', () => {
    const beside = startSessionArgs('PANEL_X', 'E2', '/relai-stage PANEL_X E2', 'Decyzje', { model: 'claude-opus-5-6', effort: 'high', isConsented: false })
    expect([beside.model, beside.effort]).toEqual(['claude-opus-5-6', 'high'])
    expect(String(beside.background)).toContain('To nie jest zgoda na start etapu')
    expect(String(beside.background).length).toBeGreaterThanOrEqual(80)
    const carded = startSessionArgs('PANEL_X', 'E2', '/relai-stage PANEL_X E2', '', { isConsented: true })
    expect('model' in carded || 'effort' in carded).toBe(false) // nothing known: the keys are left out, never undefined
    expect(String(carded.background)).toContain('Zgoda z karty')
  })
})

describe('the trace of an opened stage and the app’s answers', () => {
  const NOW = 1_000_000_000
  const trace = { topic: 'PANEL_X', stage: 'E2', cwd: 'C:/proj', at: NOW, by: 's1', session: 'local_1' }
  const w = { now: NOW + 1, cwd: 'C:\\proj', topic: 'PANEL_X', stage: 'E2' }
  test('it counts for ten minutes, for that stage, in that folder, until its start is given up', () => {
    expect(openedOf(openedFile(trace), w)?.session).toBe('local_1')
    expect(openedOf(openedFile(trace), { ...w, now: NOW + OPENED_TTL_MS + 1 })).toBeNull()
    expect(openedOf(openedFile(trace), { ...w, stage: 'E3' })).toBeNull()
    expect(openedOf(openedFile(trace), { ...w, cwd: 'D:/inny' })).toBeNull()
    expect(openedOf(overFile(trace), w)).toBeNull()
    expect(openedOf('{zepsuty', w)).toBeNull()
  })

  test('the new session’s id out of the words measured live', () => {
    expect(sessionIdOf('Started session "Sonda" (session_id: local_ad4bcaad-3366-4632-891d-d3c35680ea40, name: sonda-e8). It runs')).toBe('local_ad4bcaad-3366-4632-891d-d3c35680ea40')
    expect(sessionIdOf('Started session')).toBeNull()
  })

  test('of the sessions waiting for the person, the longest one; no state, no answer', () => {
    const row = (id: string, state: string | undefined, at: string) => ({ sessionId: id, title: `T ${id}`, ...(state ? { state } : {}), lastActivityAt: at })
    const rows = [row('a', 'needs_input', '2026-12-23T06:00:00Z'), row('b', 'needs_input', '2026-12-23T05:00:00Z'), row('c', 'idle', '2026-12-23T01:00:00Z')]
    expect(waitingSession(`Sessions:\n${JSON.stringify(rows)}`)).toEqual({ id: 'b', title: 'T b' })
    expect(waitingSession(JSON.stringify([row('a', undefined, '2026-12-23T06:00:00Z')]))).toBeNull()
    expect(waitingSession('nie JSON')).toBeNull()
  })

  test('the engine’s version by its numbers; an unread one is an old one', () => {
    expect(isAtLeast('2.1.333', [2, 1, 333])).toBe(true)
    expect(isAtLeast('2.1.355-dev', [2, 1, 333])).toBe(true)
    expect(isAtLeast('2.1.295', [2, 1, 333])).toBe(false)
    expect(isAtLeast(null, [2, 1, 333])).toBe(false)
  })
})
