// Every word a person reads, in both languages. The project's language picks the table.
import type { Lang } from './settings'

export type Ask = { level: string, current: string, why: string, stage: string | null, recommended: string | null, timeoutMin: number }

const known = (level: string): boolean => level !== 'unknown'

const pl = {
  options: { answer: 'Przełącz na tę odpowiedź', session: 'Przełącz na całą sesję', keep: 'Zostaw jak jest', mute: 'Nie pytaj w tej sesji' },
  ask: (a: Ask): string => [
    a.stage ? `Etap ${a.stage}${a.recommended ? ` (prompt zaleca ${a.recommended})` : ''}:` : '',
    known(a.current) ? `przełączyć effort z ${a.current} na ${a.level}?` : `ustawić effort ${a.level}?`,
    `Powód: ${a.why}`,
    a.timeoutMin ? `(bez odpowiedzi w ${a.timeoutMin} min nic się nie zmieni)` : '',
  ].filter(Boolean).join(' ').replace(/^p/, 'P').replace(/^u/, 'U'),
  consent: { question: 'Czy mody oszczędzania RelAI mogą działać w tym projekcie? Ten mod wysyła polecenie i poprzednią odpowiedź do modelu pomocniczego, po sprawdzeniu, że nie ma w nich sekretów.', yes: 'Tak, w tym projekcie', no: 'Nie' },
  footer: (level: string, base: string, isSession: boolean): string => `effort ${level}${isSession ? ' do końca sesji' : ''} (mod${known(base) ? `; ustawiony ${base}` : ''})`,
  none: 'Nie było jeszcze propozycji.',
  verdict: (from: string, to: string, why: string): string => `Ostatnia ocena: ${from === to ? `bez zmiany (${from})` : `${from} → ${to}`}. ${why}`,
  timedOut: (min: number): string => `Karta czekała ${min} min bez odpowiedzi, effort bez zmian.`,
  failed: (why: string): string => `Ocena się nie udała, effort bez zmian: ${why}`,
  secret: 'W treści jest coś, co wygląda na sekret. Nic nie poszło do modelu pomocniczego.',
  protectedStage: 'Tryb automatyczny nie zmienia effortu ustalonego w prompcie etapu.',
  projectNo: 'Mod nie działa: w tym projekcie odmówiono modom oszczędzania.',
  noHome: 'Mod nie działa: nie znaleziono katalogu użytkownika, więc nie wiadomo, czy działa bliźniak BenAI.',
  twin: 'śpi: włączony jest effort-optimizer@token-saving-mods (BenAI)',
  unclear: 'Nie zrozumiałem odpowiedzi z karty, effort zostaje bez zmian.',
  replyFailed: 'Nie udało się odczytać odpowiedzi z karty, effort zostaje bez zmian.',
  done: (level: string, isSession: boolean): string => `Effort ${level} ${isSession ? 'do końca sesji' : 'na tę odpowiedź'}.`,
  kept: 'Effort zostaje bez zmian.',
  muted: 'W tej sesji nie będę już pytać o effort.',
  pane: {
    title: 'RelAI Effort',
    now: (level: string, base: string, isSession: boolean): string => isSession ? `Effort: ${level} do końca sesji (ustawiony ${base})` : known(level) ? `Effort: ${level}, bez zmiany moda` : 'Effort: poznam go przy pierwszej odpowiedzi',
    back: 'Wróć do ustawionego',
    threshold: 'Oceniaj wiadomości od',
    chars: (n: number): string => `${n} znaków`,
    timeout: 'Karta czeka',
    minutes: (n: number): string => n ? `${n} min` : 'bez limitu',
    mode: 'Zmiana poziomu',
    card: 'Pytaj kartą', auto: 'Automatycznie',
    asking: 'Pytania w tej sesji', ask: 'Pytaj', mute: 'Nie pytaj',
    power: 'Mod', on: 'Włączony', off: 'Wyłączony',
  },
}

export type Texts = typeof pl

const en: Texts = {
  options: { answer: 'Switch for this answer', session: 'Switch for the whole session', keep: 'Keep as it is', mute: "Don't ask in this session" },
  ask: (a) => [
    a.stage ? `Stage ${a.stage}${a.recommended ? ` (its prompt recommends ${a.recommended})` : ''}:` : '',
    known(a.current) ? `switch effort from ${a.current} to ${a.level}?` : `set effort to ${a.level}?`,
    `Reason: ${a.why}`,
    a.timeoutMin ? `(without an answer in ${a.timeoutMin} min nothing changes)` : '',
  ].filter(Boolean).join(' ').replace(/^s/, 'S'),
  consent: { question: 'May RelAI token-saving mods work in this project? This mod sends the prompt and the previous answer to a helper model after scanning for secrets.', yes: 'Yes, in this project', no: 'No' },
  footer: (level, base, isSession) => `effort ${level}${isSession ? ' for this session' : ''} (mod${known(base) ? `; base ${base}` : ''})`,
  none: 'No suggestion yet.',
  verdict: (from, to, why) => `Last check: ${from === to ? `no change (${from})` : `${from} → ${to}`}. ${why}`,
  timedOut: (min) => `The card waited ${min} min without an answer; effort unchanged.`,
  failed: (why) => `The check failed, effort unchanged: ${why}`,
  secret: 'The text holds something that looks like a secret. Nothing went to the helper model.',
  protectedStage: 'Auto mode leaves the effort set by the stage prompt alone.',
  projectNo: 'The mod is passive: the project said no to token-saving mods.',
  noHome: 'The mod is passive: user home unavailable; BenAI twin state unknown.',
  twin: 'sleeps: BenAI effort-optimizer@token-saving-mods is on',
  unclear: 'I could not tell what the reply on the card means; effort stays as it is.',
  replyFailed: 'The reply on the card could not be read; effort stays as it is.',
  done: (level, isSession) => `Effort ${level} ${isSession ? 'for the whole session' : 'for this answer'}.`,
  kept: 'Effort stays as it is.',
  muted: 'No more effort questions in this session.',
  pane: {
    title: 'RelAI Effort',
    now: (level, base, isSession) => isSession ? `Effort: ${level} for this session (set to ${base})` : known(level) ? `Effort: ${level}, not changed by the mod` : 'Effort: known after the first answer',
    back: 'Back to the set level',
    threshold: 'Check messages from',
    chars: (n) => `${n} characters`,
    timeout: 'The card waits',
    minutes: (n) => n ? `${n} min` : 'no limit',
    mode: 'Changing the level',
    card: 'Ask with a card', auto: 'Automatic',
    asking: 'Questions in this session', ask: 'Ask', mute: "Don't ask",
    power: 'Mod', on: 'On', off: 'Off',
  },
}

export const textsFor = (lang: Lang): Texts => (lang === 'pl' ? pl : en)
