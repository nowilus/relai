// Sample data of the pattern: nothing here is read from the project and nothing is sent anywhere
import type { Tab } from '../types'

export type Act = {
  title: string
  // Shown on the card; a command that only reads has no card
  facts: readonly (readonly [string, string])[]
  warn?: string
  after: string
  yes: string
  work: string
  done: string
  next: string
  isGoing?: true
  fail: string
  failNext: string
  isReading?: true
}

export const TABS: readonly (readonly [Tab, string])[] = [
  ['now', 'Teraz'], ['commands', 'Komendy'], ['costs', 'Koszty'], ['docs', 'Dokumenty'], ['map', 'Mapa'], ['help', 'Pomoc'],
]

export type Command = { id: string, icon: string, name: string, about: string, short?: string, hint?: string, mod?: 'on' | 'off' }
export const GROUPS: readonly { id: string, title: string, commands: readonly Command[] }[] = [
  { id: 'work', title: 'Prowadzenie pracy', commands: [
    { id: 'relai-stage', icon: 'stage', name: 'Etap planu', about: 'Uruchom następny etap planu' },
    { id: 'relai-prompt', icon: 'prompt', name: 'Optymalizator promptu', short: 'Popraw prompt', hint: 'np. popraw logowanie', about: 'Zamień zdanie w polecenie' },
    { id: 'relai-crew', icon: 'crew', name: 'Załoga agentów', hint: 'cel dla agentów', about: 'Podziel cel między agentów' },
    { id: 'relai-branch', icon: 'branch', name: 'Odnoga planu', hint: 'nazwa wątku', about: 'Odłóż boczny wątek' },
    { id: 'relai-humanize', icon: 'humanize', name: 'Humanizacja tekstu', hint: 'plik albo tekst', about: 'Usuń nawyki pisarskie AI' },
  ] },
  { id: 'know', title: 'Wiedza o projekcie', commands: [
    { id: 'relai-help', icon: 'help', name: 'Ściąga projektu', about: 'Komendy, frazy i zachowania' },
    { id: 'relai-audit', icon: 'audit', name: 'Przegląd projektu', about: 'Raport o stanie dokumentacji' },
    { id: 'relai-changelog', icon: 'changelog', name: 'Lista zmian', about: 'Co się zmieniło, z dziennika' },
    { id: 'relai-handover', icon: 'handover', name: 'Pakiet przekazania', about: 'Cały projekt w pliku HTML' },
    { id: 'relai-tour', icon: 'tour', name: 'Wycieczka po projekcie', about: 'Opowieść o projekcie' },
  ] },
  { id: 'care', title: 'Porządek i bezpieczeństwo', commands: [
    { id: 'relai-backup', icon: 'backup', name: 'Kopia zapasowa', about: 'Spakuj projekt do ZIP' },
    { id: 'relai-clean', icon: 'clean', name: 'Sprzątanie', about: 'Usuń pliki robocze po zgodzie' },
    { id: 'relai-security', icon: 'security', name: 'Bezpieczeństwo zależności', short: 'Podatności bibliotek', about: 'Sprawdź podatności' },
    { id: 'relai-update', icon: 'update', name: 'Aktualizacja', about: 'Podnieś wersję w projekcie' },
    { id: 'relai-models', icon: 'models', name: 'Lista modeli', about: 'Odśwież modele narzędzia' },
    { id: 'relai-adopt', icon: 'adopt', name: 'Adopcja projektu', about: 'Dodaj RelAI do repo' },
  ] },
  { id: 'mods', title: 'Mody', commands: [
    { id: 'relai-cache-keeper', icon: 'models', name: 'Strażnik cache', about: 'Progi limitów i świeży czat', mod: 'on' },
    { id: 'relai-effort', icon: 'prompt', name: 'Effort', about: 'Dobiera poziom rozumowania', mod: 'on' },
    { id: 'relai-research', icon: 'tour', name: 'Research', about: 'Nie masz tego moda', mod: 'off' },
  ] },
]
export const COMMANDS: readonly Command[] = GROUPS.flatMap((g) => g.commands)
const READING = ['relai-help', 'relai-audit', 'relai-changelog', 'relai-tour']

export const STAGE = {
  id: 'E4', name: 'Rama panelu', plan: 'USPRAWNIENIA_PANELU', place: 'etap 4 z 7', status: 'gotowy do startu', done: 3, all: 7,
  next: 'Stałe miejsce na kartę i wynik, jedno słownictwo, przycisk „Panel” na pasku.',
}

export type Tile = { tab: Tab, icon: string, label: string, value: string, line: string, to: string }
export const TILES: readonly Tile[] = [
  { tab: 'costs', icon: 'models', label: 'Koszt tej sesji', value: '$8.19', line: 'cały etap: $21.40', to: 'Koszty' },
  { tab: 'costs', icon: 'update', label: 'Limit 5 godzin', value: '7 %', line: 'odnowi się za 4 h 13 min', to: 'Koszty' },
  { tab: 'docs', icon: 'changelog', label: 'Zmienione dokumenty', value: '3', line: 'w tej sesji, bez commita', to: 'Dokumenty' },
  { tab: 'map', icon: 'stage', label: 'Postęp planu', value: '3 z 7', line: 'następny: Rama panelu', to: 'Mapa' },
]

const STAGE_ACT: Act = {
  title: 'Uruchomić etap E4, „Rama panelu”?',
  facts: [['Plan', 'USPRAWNIENIA_PANELU, etap 4 z 7'], ['Model', 'etap wymaga Opus 5.6'], ['Pliki robocze', '.claude/relai/work/USPRAWNIENIA_PANELU/E4/'], ['Sprawdzenia', '12 punktów na końcu etapu']],
  warn: 'Nowa sesja może ruszyć na innym modelu. Sprawdź go, zanim w niej odpowiesz.',
  after: 'Po „Tak” otworzę nową sesję w tym projekcie. Ta rozmowa zostaje bez zmian.',
  yes: 'Tak, otwórz nową sesję',
  work: 'Otwieram nową sesję…',
  done: 'Nowa sesja „E4 · Rama panelu” jest otwarta.',
  next: 'Znajdziesz ją na liście po lewej, wcięta pod tą sesją. Zapyta jeszcze raz, czy zaczynać. Odpowiedz w niej.',
  isGoing: true,
  fail: 'Nowa sesja się nie otworzyła.',
  failNext: 'Nic nie zostało uruchomione. Spróbuj jeszcze raz albo skopiuj polecenie i wklej je w nowej sesji.',
}

function commandAct(c: Command, field: string): Act {
  const text = `/${c.id}${field ? ` ${field}` : ''}`
  const isReading = READING.includes(c.id)
  return {
    title: `${c.name}: wysłać do czatu?`,
    facts: [['Do czatu pójdzie', text], ['Co zrobi', c.about]],
    after: 'Po „Tak” polecenie trafi do rozmowy w tym oknie. Claude sam zapyta, zanim coś zmieni.',
    yes: 'Tak, wyślij',
    work: 'Wysyłam do czatu…',
    done: `Wysłane do czatu: ${text}`,
    next: 'Odpowiedź pojawi się w rozmowie po lewej stronie panelu.',
    fail: 'Polecenie nie zostało wysłane.',
    failNext: 'Claude jeszcze odpowiada. Poczekaj, aż skończy, i kliknij ponownie.',
    ...(isReading ? { isReading: true as const } : {}),
  }
}

export function actOf(id: string, field: string): Act {
  if (id === 'stage' || id === 'relai-stage') return STAGE_ACT
  const c = COMMANDS.find((x) => x.id === id)
  if (!c) throw new Error(`unknown act ${id}`)
  if (c.mod === 'off') {
    return {
      title: '', facts: [], after: '', yes: '', isReading: true, work: 'Kopiuję polecenie…',
      done: `Skopiowane: claude plugin install ${c.id}@relai`,
      next: 'Wklej je w terminalu, a potem wpisz tutaj /reload-plugins. Kafel stanie się aktywny.',
      fail: 'Schowek nie przyjął polecenia.', failNext: 'Zaznacz polecenie w formularzu i skopiuj je ręcznie.',
    }
  }
  return commandAct(c, field)
}
