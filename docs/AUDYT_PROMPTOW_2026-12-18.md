# Audyt promptów RelAI — 2026-12-18

Autor: RelAI (Fable 5.2) + Lukasz · narzędzie: procedura `prompt-audit` z Claude Code 2.1.349
(wytyczne dostawcy w pamięci podręcznej z 2026-11-03) · dwa przebiegi tego samego dnia.

Audyt niczego nie zmienił w źródłach. Sekcja 6 to propozycja zmian, sekcja 7 — propozycje
mechanizmów, które wymagają planu.

> This audit did not run your code or prompts, so it has not measured what any change does on your
> project. Test each change before you rely on it.

> .env files, credential files, private keys, and a coding agent's settings and MCP files are
> outside this audit, so a prompt or model ID kept in one may not have been checked.

## 1. Założenia i granice

- **Korzeń projektu:** `C:/Users/Lukasz/Desktop/RelAI`.
- **Przebieg 1** (konfiguracja ładowana w sesji): `CLAUDE.md`, `AGENTS.md`, `.claude/commands/`,
  `~/.claude/CLAUDE.md`, `~/.claude/rules/`, `~/.claude/agents/`, skille i pluginy — te ostatnie
  tylko do raportu.
- **Przebieg 2** (źródła RelAI): `adapters/claude-code/` (skille, komendy, agenci, zdania hooków),
  `core/prompt/`, `core/process/crew.js`, `core/templates/SPEC_*.md`, listy `MODELE.md`, zdania
  modów wstrzykiwane do kontekstu.
- **Modele docelowe:** wszystkie cztery naraz — Opus 5.5 (główny), Fable 5.2, Sonnet 5.5,
  Haiku 5.5. Znaleziskiem jest tekst, który szkodzi przynajmniej na jednym z nich i nie jest
  potrzebny na pozostałych. Adaptery Codeksa i Cursora czytają modele spoza Anthropic: dla nich
  liczą się tylko znaleziska oparte na samym repozytorium.
- **Historia gita pominięta.** `.git/config` ma klucz `extensions.worktreeconfig`, a procedura
  każe wtedy nie uruchamiać `git blame`. Tam, gdzie dwa fragmenty sobie przeczą, nie wiem, który
  jest nowszy — kierunek poprawki opieram na innym pliku repozytorium albo zostawiam decyzję.
- **Kod projektu nie był uruchamiany** (wymóg procedury). Zgodność trzech adapterów opieram na
  przebiegu `validate-adapters.js` z tej samej sesji, na drzewie `f1aca41`, kod 0.
- **Przeczytane w całości:** `relai-coder.md`, `relai-reviewer.md`, `relai-tester.md`,
  `done-check.md`, `stage-prompts.md`, `SPEC_PROMPT_ETAPU.md`, `REGULY.md`, `nakladka-claude.md`,
  oba `SKILL.md` (`relai-core`, `relai-planning`), fragmenty `crew.js`, `session-context.js`,
  `doc-sync-reminder.js`, `MODELE.md`.
- **Tylko skan wzorców, bez pełnej lektury:** pozostałe 13 plików doczytywanych `relai-core`,
  6 plików `relai-planning`, 15 komend, `security-audit` i `trivy-scan`, reguły Cursora,
  `adapters/codex/AGENTS.md`, 22 specyfikacje, `PROCEDURA.md`, `SZABLONY.md`, `PRZYGOTOWANIE.md`.
  `relai-crew.md` znam z notatek modelu pomocniczego (patrz S10) i z linii 158–177.
- **Poza audytem:** `nakladka-openai.md` (rodzina spoza Anthropic), `docs/LEKCJE.md`, kod modów
  poza wyszukaniem identyfikatorów modeli, 27 skilli w `~/.claude/skills` będących dowiązaniami
  symbolicznymi, pliki ustawień i `hooks.json`.

## 2. Streszczenie

1. **Rdzeń RelAI jest spójny i neutralny wobec modelu.** Skille, komendy i agenci nie mają
   języka nacisku, rusztowań myślenia ani nakazów delegowania; zasady niosą powód i numer decyzji,
   kontrole są nazwane komendą. To jest forma, która działa na wszystkich czterech modelach.
2. **Uniwersalność psują trzy miejsca strojone pod konkretny model:** nakładka rodziny `claude`
   (martwe reguły dla Opus 5, Sonnet 5 i Fable 5.1, brak reguł dla Sonnet 5.5, Haiku 5.5
   i Fable 5.2), domyślny poziom `effort` w prompcie etapu oraz akapit autonomii załogi.
3. **Sprzeczności z otoczeniem są większe niż sprzeczności wewnętrzne.** Reguły i agenci pakietu
   ECC w `~/.claude` narzucają własne planowanie, testy, przegląd i delegowanie, a RelAI nigdzie
   nie mówi, że w projekcie RelAI to on prowadzi te cztery obszary. Nie ma też kontroli, która by
   taką kolizję wykryła.

Liczby: 17 znalezisk w źródłach RelAI (4 o pewności wysokiej, 9 średniej, 4 niskiej), 11 kolizji
z otoczeniem, 20 znalezisk przebiegu 1 (sekcja 8).

## 3. Zasada uniwersalności

Wytyczne dostawcy dla czterech modeli różnią się w pięciu punktach. Dla każdego istnieje forma,
która nie szkodzi na żadnym z nich.

| Temat | Gdzie modele się różnią | Forma bezpieczna na wszystkich |
|---|---|---|
| Weryfikacja | Opus 5.5 sprawdza sam i ogólne „sprawdź ponownie” tylko dokłada tur; Sonnet 5.5 i Haiku 5.5 na niskim `effort` zgłaszają „gotowe” bez kontroli | Nazwana kontrola z komendą i kształtem raportu (tak robi `done-check.md`); nigdy ogólny rytuał |
| Delegowanie | Każdy z nich deleguje chętnie, gdy tekst zachęca; Fable 5.2 także do przeglądu własnej pracy | Blok „kiedy tak, kiedy nie” z kryterium (tak robi `relai-crew.md`); nigdy „zawsze” |
| Kończenie pracy | Fable 5.2 i Haiku 5.5 na niskim `effort` kończą turę przed końcem zadania; Opus 5.5 rzadziej | Lista zadań w raporcie, nazwane zatrzymania niechciane i chciane, rozróżnienie zwykłej przeszkody od celowej blokady |
| Meldunki | Fable 5.2 milczy w długich turach; Sonnet 5.5 nie potrzebuje wymuszonej kadencji | Zdanie zamiaru przed startem i podsumowanie czytelne bez reszty; bez „co N kroków” |
| Dosłowność | Sonnet 5.5 stosuje zakaz użycia narzędzi i limit lektury dosłownie | Zakaz z zakresem i powodem („na starcie”, „bo skrót to niesie”), nie zakaz goły |

Poziom `effort` nie ma formy wspólnej: punkt startowy to `medium` dla Opus 5.5, Sonnet 5.5
i Haiku 5.5, a `high` dla Fable 5.2. To musi być dana per model (S3).

## 4. Znaleziska w źródłach RelAI

### Pewność wysoka

| # | Lokalizacja | Co jest | Dlaczego to problem | Akcja |
|---|---|---|---|---|
| S1 | `core/prompt/rodziny/nakladka-claude.md:92, 101, 109` | Reguły C9, C10, C11 mają zakres „Opus 5”, „Sonnet 5”, „Fable 5.1”; `adapters/claude-code/MODELE.md:34-37` wymienia Opus 5.5, Fable 5.2, Sonnet 5.5, Haiku 5.5 | Reguła z nazwą działa wyłącznie przy tej nazwie z listy, więc trzy reguły nie odpalą się nigdy, a trzy modele z listy nie mają żadnej. Fable 5.2 spada na regułę rodziny C6 („podsumowanie na końcu”), odwrotną do zalecenia dla tego modelu | `rewrite` — szkic w sekcji 6; każda nowa reguła potrzebuje źródła i daty odczytu |
| S2 | `adapters/claude-code/MODELE.md:42-44` | „this repository executes plan stages on Opus (decision D-85) and writes architecture and plans on Fable” | Przeczy `CLAUDE.md:49-50` (D-84 zmieniona 2026-10-14, plany pisze Opus). Hook startu kopiuje ten plik do każdego projektu użytkownika, więc zdanie o tym repozytorium trafia tam, gdzie nic nie znaczy | `rewrite` |
| S3 | `core/templates/SPEC_PROMPT_ETAPU.md:52-57`, `stage-prompts.md:33-35` | Poziom `effort`, gdy plan go nie podaje: `medium`, „bo tak zaleca dostawca jako punkt wyjścia” | Prawda dla trzech modeli. Dla Fable 5.2 dostawca zaleca start od `high`; na `medium` ten model częściej kończy przed końcem zadania | `rewrite` — punkt startowy z listy modeli (nowe pole), `medium` jako zapas |
| S4 | `adapters/claude-code/hooks/doc-sync-reminder.js:25, 120-123` kontra `relai-core/SKILL.md:61-63` | Hook uznaje za „kod” każdy plik inny niż `.md` poza `.claude/`; skill wymienia `.git/`, `.vscode/`, `.idea/`, `.gitignore` jako metadane narzędzi, nie zawartość | W tej sesji hook cztery razy zgłosił `.obsidian/` jako „zmiany w kodzie”. Zgłosi też `PLAN.html`, czyli dokument. Powtarza się po każdej turze, dopóki drzewo jest brudne; model czytający dosłownie dopisze wpis do dziennika bez zmiany funkcjonalnej | `rewrite` kodu — pozycja planu |

### Pewność średnia

| # | Lokalizacja | Co jest | Dlaczego to problem | Akcja |
|---|---|---|---|---|
| S5 | `relai-coder.md:23-29`, `relai-tester.md:21-27`, `core/process/crew.js:52-60` | Akapit autonomii ze źródła o Opus 5.5 (odczyt 2026-09-24) | Brakuje rozróżnienia zwykłej przeszkody (błąd, przekroczony czas, zablokowany plik — przepracować) i celowej blokady (zostawić, zgłosić). Załoga często biegnie na tańszym modelu i niższym `effort`, gdzie przedwczesny stop jest częstszy | `add` — dwa zdania, w trzech kopiach naraz |
| S6 | `adapters/claude-code/commands/relai-crew.md:170-172` | „Opus 5 i 5.5 delegują do subagentów chętniej niż poprzednie modele” | Sformułowanie wiąże regułę z dwoma modelami; sam blok „kiedy tak, kiedy nie” jest poprawny i zostaje | `rewrite` jednego zdania |
| S7 | `SPEC_PROMPT_ETAPU.md:64-67`, `stage-prompts.md:36-37`, `relai-stage.md:84-94, 129` | „ten etap wykonuj wyłącznie na modelu… inny model → zatrzymaj się” | Bramka zatrzymuje także sesję na modelu tej samej albo wyższej klasy. Przeczy założeniu, że RelAI dopasowuje model do zadania i nie zamyka się na jeden | `flag` — bramkę ustawił człowiek; wersja węższa: stop tylko przy klasie słabszej |
| S8 | `SPEC_PROMPT_ETAPU.md:82`, `stage-prompts.md:38` | „w tej kolejności, nic więcej” | Model dosłowny nie otworzy pliku spoza tabeli także w trakcie pracy i zacznie zgadywać | `rewrite` — limit dotyczy startu |
| S9 | `core/prompt/REGULY.md:134, 229` kontra `nakladka-claude.md:30-37` | Rdzeń: najtwardsze ograniczenia i blok kontekstu w pierwszej jednej trzeciej promptu. Nakładka C2: długi materiał na początku, polecenie zamyka prompt | Oba pliki ładują się razem dla modeli Claude; przy długim materiale kontrola 2 rdzenia nie da się spełnić | `rewrite` — C2 nazywa regułę, którą zastępuje |
| S10 | mod `input-router` (`input-router/hooks/route.ts`, `gate.ts`) | Odczyt pliku ponad próg zamienia się w notatki modelu pomocniczego, także gdy plik jest instrukcją | W tej sesji przewodnik audytu wrócił z pięcioma liniami uciętymi („[line cut]”) i trzeba go było doczytywać po jednej linii. Instrukcja streszczona traci ograniczenia. Wyjątku dla plików instrukcji nie znalazłem (skan wzorców, kod nieczytany w całości) | `flag` — pozycja planu: wyjątek dla `SKILL.md`, plików skilli, `CLAUDE.md`, `SPEC_*`, `PROMPT_ETAP_*` |
| S11 | `session-context.js:233-242`, `relai-prompt.md:76` | Zdania-wyzwalacze hooka zmierzone na Sonnet 5 i Opus 5.5 | Lista ma dziś Sonnet 5.5, Haiku 5.5 i Fable 5.2; wynik 0/7 kontra 3/3 nie jest dla nich znany | `flag` — ponowny pomiar `eval-triggers.js` (kosztuje, decyzja człowieka) |
| S12 | `relai-coder.md:14-21`, `relai-tester.md:14-19`, `relai-reviewer.md:16-21` kontra `crew.js:62-64`, `relai-crew.md:158-159` | Pliki agentów mają blok „Working rules”, którego nie ma w preambułach `crew.js`; komentarz i komenda mówią, że treść jest ta sama dla wszystkich dróg | Zadanie oddane drugiemu narzędziu dostaje mniej reguł niż to samo zadanie u subagenta gospodarza | `flag` — jedno źródło (pliki agentów generowane z `crew.js`, tak jak skille Codeksa) |
| S13 | `SPEC_PROMPT_ETAPU.md:262`, `SPEC_ODNOGA.md:262`, `relai-prompt.md:76` | Przykłady z „Opus 5 (lista modeli z dnia 2026-09-04)” i „Sonnet 5” | Model kopiuje przykład wierniej niż opis; nazwy spoza bieżącej listy trafiają do generowanych promptów | `rewrite` przykładów |

### Pewność niska (bez edycji)

| # | Lokalizacja | Uwaga |
|---|---|---|
| S14 | `relai-core/SKILL.md:248`, `global-settings.md:23`, `new-project.md:56, 142`, `profiles.md:37`, `done-check.md:10` | Sześć odwołań do D-80 jako źródła limitu trzech pytań i braku runnera; `docs/DECYZJE.md:93` opisuje D-80 jako granicę zakresu v1. Do sprawdzenia, która decyzja niesie limit. |
| S15 | `core/process/crew.js:63` | Komentarz wymienia `adapters/cursor/agents/`; takiego katalogu w repozytorium nie ma. |
| S16 | `core/prompt/REGULY.md:79` | Kotwica „podaj wyłącznie to, czego jesteś pewien” — idiom starszych promptów, bez udokumentowanej szkody. |
| S17 | opisy skilli `relai-core`, `relai-planning` | Wyliczane frazy-wyzwalacze w dwóch językach. Zmiana tylko po pomiarze wyzwalania. |

### Sprawdzone bez znaleziska

Język nacisku (zero trafień w skillach, komendach i agentach), rusztowania myślenia, kadencje
meldunków, limity słów, recenzent („Do not filter findings yourself” jest zgodne z wytycznymi),
kontrole w `done-check.md` (nazwane komendą), bramki zgody (nazwane akcje z numerami decyzji),
zakaz proszenia o ukryty tok rozumowania w `REGULY.md`, identyfikatory modeli w kodzie modów
(pomocnik i sędzia to `claude-haiku-5-5`, bieżący).

## 5. Kolizje z otoczeniem

RelAI ma własną odpowiedź w każdym z tych obszarów. W sesji ładują się obie strony naraz, a model
często wybiera regułę ostrzejszą.

| # | Obszar | RelAI | Otoczenie | Stan |
|---|---|---|---|---|
| K1 | Planowanie | `relai-planning`: PLAN + STATUS, zamrożenie, prompty etapów | ECC `development-workflow.md:17-21`, `agents.md:24`: agent `planner`, dokumenty PRD, architecture, system_design, tech_doc, task_list | sprzeczne |
| K2 | Testy | D-25: podejście wybiera projekt i zapisuje w ustawieniach; `done-check.md`; plan ZAKRES_TESTOW | ECC `testing.md:3-18`, `tdd-guide.md`: 80% pokrycia, trzy rodzaje testów obowiązkowo, TDD zawsze | sprzeczne |
| K3 | Przegląd kodu | `relai-reviewer` tylko z `/relai-crew`, „never proactively”; przegląd własnego diffu w `done-check.md` | ECC `code-review.md:9-15`, 11 agentów z „MUST BE USED” | sprzeczne |
| K4 | Delegowanie | `relai-crew.md`: warunkowo, z kryterium | ECC `agents.md:21-51`: bez pytania, zawsze równolegle | sprzeczne |
| K5 | Reguły dla `*.js` | narzędzia Node bez zależności | ECC `rules/typescript/*.md` ładują się na `**/*.js` (potwierdzone: weszły do kontekstu przy odczycie `crew.js`): wzorce React, koperta odpowiedzi API, Prettier | zbędne tutaj |
| K6 | Hooki jakości | własne `console-log-warn`, `quality-gate`, `auto-format` | ECC `typescript/hooks.md:14-22` opisuje te same trzy jako hooki użytkownika | możliwe dublowanie, niesprawdzone (ustawień nie czytam) |
| K7 | Styl tekstu | specyfikacje dokumentów: pełne zdania; `relai-humanize` | caveman: zdanie o trybie przy każdej wiadomości; wyjątki tylko „Code/commits/PRs” | RelAI nie mówi, że styl odpowiedzi nie dotyczy dokumentów |
| K8 | Humanizacja | komenda `relai-humanize` | plugin `humanizer` z tymi samymi frazami | dwa wyzwalacze |
| K9 | Bezpieczeństwo | `relai-security`, `trivy-scan`, `security-audit` | ECC `security-reviewer` („PROACTIVELY”), wbudowany `security-review` | nakładanie |
| K10 | Wybór modelu | listy `MODELE`, wykonawca z planu | 60 agentów ECC z przypiętym `model:` (52 na `sonnet`) | wybór RelAI ich nie obejmuje |
| K11 | Twoje reguły globalne | wywiad startowy: jedno wywołanie, najwyżej trzy pytania | `~/.claude/CLAUDE.md:13`: tyle rund, ile potrzeba | do rozróżnienia wprost |

Plików w `~/.claude` nie wolno poprawiać z poziomu projektu. Propozycje dla nich są w sekcji 8;
to, co może zrobić sam RelAI, jest w sekcji 7.

## 6. Proponowany diff (źródła RelAI)

Niczego nie zastosowano. Przed zastosowaniem: `node core/tools/validate-adapters.js`,
`node --test core/process/tests/model-overlays.test.js core/process/tests/crew.test.js`
i regeneracja skilli Codeksa (`adapters/codex/generate-skills.js`).

```diff
--- adapters/claude-code/MODELE.md   (S2)
@@ -42,3 +42,2 @@
-- Both `strong` entries are real and the difference between them matters in practice: this
-  repository executes plan stages on Opus (decision D-85) and writes architecture and plans on
-  Fable. A project that wants one strong model picks either - the list does not rank them.
+- Both `strong` entries are real. A project that wants one strong model picks either - the list
+  does not rank them.
```

```diff
--- core/process/crew.js   (S5; to samo w relai-coder.md:28-29 i relai-tester.md:26-27)
@@ -58,2 +58,5 @@
   'Stop only when every item is done and proven, or when an item cannot move without a human - then name',
-  'the blocker. Actions that are risky or destructive still need confirmation, not a guess.',
+  'the blocker. An error, a timeout, a locked file or an empty result is an ordinary obstacle: diagnose it',
+  'and work through it with the access you have. A file marked not to be touched, withheld access or',
+  'a safety guardrail is a deliberate blocker: leave it alone and report it.',
+  'Actions that are risky or destructive still need confirmation, not a guess.',
```

```diff
--- adapters/claude-code/commands/relai-crew.md   (S6)
@@ -170,2 +170,2 @@
-**Kiedy delegować, a kiedy nie.** Opus 5 i 5.5 delegują do subagentów chętniej niż poprzednie
-modele, a delegacja małej pracy mnoży koszt i czas ([Anthropic, „Prompting Claude Opus 5",
+**Kiedy delegować, a kiedy nie.** Bieżące modele delegują do subagentów chętnie, gdy tekst do tego
+zachęca, a delegacja małej pracy mnoży koszt i czas ([Anthropic, „Prompting Claude Opus 5",
```

```diff
--- core/templates/SPEC_PROMPT_ETAPU.md   (S8; to samo zdanie w stage-prompts.md:38)
@@ -82 +82,2 @@
-Tabela `Plik | Po co`, z dopiskiem w nagłówku sekcji: **w tej kolejności, nic więcej**.
+Tabela `Plik | Po co`, z dopiskiem w nagłówku sekcji: **w tej kolejności, na start nic więcej**.
+Limit dotyczy lektury przed pierwszą zmianą; w trakcie pracy agent czyta każdy plik, którego wymaga zmiana.
```

```diff
--- core/prompt/rodziny/nakladka-claude.md   (S9)
@@ -36 +36,3 @@
 testach, najwięcej przy wielu dokumentach naraz.
+Przy długim materiale ta reguła zastępuje punkt 2 kontroli z `REGULY.md` („najtwardsze
+ograniczenia w pierwszej jednej trzeciej”): ograniczenia stoją wtedy tuż przed poleceniem.
```

### Szkic do S1 — nakładka rodziny `claude`

To nie jest diff: reguła nakładki wymaga adresu źródła i daty odczytu, a ja opieram się na
przewodniku migracji dołączonym do Claude Code, nie na odczycie stron dostawcy. Źródła trzeba
przeczytać przy wdrożeniu.

| Reguła | Zmiana |
|---|---|
| C8 (bez „pomyśl dokładnie”) | zakres z „Opus 5.5” na rodzinę; dla Fable 5.2 także zdania „myśl mniej” nie działają od `medium` w górę — głębię zmienia `effort` |
| C9 (bez „sprawdź ponownie”) | zakres „Opus 5” → „Opus 5.5”; dopisać część wspólną dla rodziny: przy zmianie kodu kryterium odbioru nazywa konkretną kontrolę (komendę testu albo budowania) |
| C10 (bez wymuszanych meldunków) | zakres „Sonnet 5” → „Sonnet 5.5”; dopisać: usuń zdania zniechęcające do narzędzi („używaj narzędzi tylko gdy konieczne”) i zdania typu „nie bądź leniwy” |
| C11 (meldunki zamawiane wprost) | zakres „Fable 5.1” → „Fable 5.2”; dopisać: przy pracy agentowej na `low` albo `medium` tekst o kończeniu całego zadania |
| nowa, Haiku 5.5 | przy długim prompcie agenta na `low`: zdanie „pracuj, aż wszystko, o co proszono, będzie zrobione”; data bieżąca w prompcie, gdy model ma wyszukiwarkę |

## 7. Propozycje mechanizmów (wymagają planu)

| # | Mechanizm | Co daje | Gdzie |
|---|---|---|---|
| M1 | Jedno zdanie pierwszeństwa: w projekcie RelAI planowanie, testy, przegląd i definicję ukończenia prowadzi RelAI; reguły ogólne z innych źródeł obowiązują tam, gdzie RelAI milczy | Model dostaje jawne rozstrzygnięcie K1–K4 zamiast wybierać regułę ostrzejszą | zdanie hooka startu (warstwa obecna w każdej sesji) i szablon w `SPEC_CLAUDE_MD.md` |
| M2 | Sekcja „Kolizje z otoczeniem” w `/relai-audit`: odczyt `~/.claude/rules`, opisów `~/.claude/agents` i nazw skilli pluginów pod zamkniętą listę sygnałów; sam raport, bez edycji cudzych plików | Użytkownik dowiaduje się o K1–K10 w swoim środowisku | `relai-audit.md` |
| M3 | Kontrole wydania: (a) każda „nazwa z listy” w nakładce istnieje na którejś liście `MODELE`; (b) wiek `overlay-date` i `list-date`; (c) pliki agentów zgodne z preambułami `crew.js` | S1, S2 i S12 nie wracają po następnym modelu | `core/tools/release-checks.js`, `validate-adapters.js` |
| M4 | Pole punktu startowego `effort` w liście modeli | S3 bez wpisywania nazw modeli w specyfikację | `MODELE.md` ×3, `SPEC_PROMPT_ETAPU.md`, `/relai-models` |
| M5 | Zdanie o stylu: styl odpowiedzi narzucony przez inny plugin nie dotyczy treści dokumentów RelAI ani promptów etapów | K7 | `relai-core/SKILL.md`, sekcja „Definicja ukończenia” |
| M6 | Hook `doc-sync-reminder`: metadane narzędzi i dokumenty HTML poza „kodem”; przypomnienie raz na niezmieniony zestaw plików | S4 | `doc-sync-reminder.js` z testem |
| M7 | Wyjątek dla plików instrukcji w `input-router` | S10 | mod `relai-input-router` |
| M8 | Strona „Zgodność z innymi pluginami” | Jawna lista znanych nakładań (ECC, caveman, humanizer, karpathy-skills, codex) | `docs/` |

M1, M3 i M4 dotykają tych samych plików co plan ZAKRES_TESTOW (zdanie hooka startu, specyfikacja
promptu etapu). Plan jest zamrożony, więc albo aneks, albo osobny plan po nim — decyzja człowieka.

## 8. Znaleziska przebiegu 1 (konfiguracja sesji)

Zmiana w `~/.claude` działa we wszystkich projektach.

| # | Lokalizacja | Wzorzec | Akcja | Pewność |
|---|---|---|---|---|
| 1 | `~/.claude/rules/common/agents.md:21-51` | Stałe nakazy delegowania | `rewrite` na blok „kiedy delegować” | wysoka |
| 2 | `~/.claude/rules/common/performance.md:16-27` | Budżet myślenia 31 999 tokenów, `MAX_THINKING_TOKENS` | `rewrite` — głębię ustawia `effort` | wysoka |
| 3 | `CLAUDE.md:42`, `AGENTS.md:45` | Cztery plany w linii „Aktywny plan”; `SPEC_CLAUDE_MD.md:108` wymaga jednego linku | `rewrite`, propozycja | wysoka |
| 4 | `CLAUDE.md:48-50`, `AGENTS.md:51-52` | Narracja „wyjątek E7 z 2026-09-05”, „D-84 zmieniona” | `rewrite`, propozycja | wysoka |
| 5 | `CLAUDE.md:46`, `AGENTS.md:49` | Bramka „po zamknięciu PANEL_CLAUDE”, a plan jest w archiwum | `flag` | wysoka |
| 6 | 11 plików `~/.claude/agents/*-reviewer.md:3` | „MUST BE USED” w opisie | `rewrite` | średnia |
| 7 | `~/.claude/rules/common/hooks.md:17-19` | Nazwa narzędzia `TodoWrite`, którego sesja nie ma | `rewrite` | średnia |
| 8 | `~/.claude/rules/common/coding-style.md:3-5, 45, 53` | „(CRITICAL)”, „ALWAYS… NEVER…” | `rewrite` | średnia |
| 9 | `~/.claude/CLAUDE.md:5-37` kontra `development-workflow.md:17-21` | Trzy procedury planowania | `flag` | średnia |
| 10 | `~/.claude/rules/common/testing.md:3-18` | 80%, trzy rodzaje testów, TDD zawsze | `flag` (limit) | średnia |
| 11 | `~/.claude/agents/` | 60 zawsze ładowanych opisów; reguły tylko dla Javy i TypeScriptu | `flag` — przyciąć | średnia |
| 12 | `~/.claude/rules/common/code-review.md:9-15` | Bramka przeglądu bez autora i powodu | `flag` | średnia |
| 13 | `~/.claude/rules/common/development-workflow.md:9-15` | Obowiązkowe wyszukiwanie przed każdą implementacją | `flag` | średnia |
| 14 | `~/.claude/rules/common/performance.md:3-14` | Porada „ostatnie 20% kontekstu” | `flag` | niska |
| 15 | `CLAUDE.md:38` | Wersje dziewięciu modów w pliku zawsze ładowanym | `flag` | niska |
| 16 | `~/.claude/CLAUDE.md:13` kontra `relai-planning` | Liczba rund pytań | `flag` | niska |
| 17 | caveman `SKILL.md:74` | Wyjątki bez dokumentów | `flag` | niska |
| 18 | `relai-crew.md:165-173` | Wytyczne z 2026-09-24 | patrz S5, S6 | niska |
| 19 | opisy skilli RelAI | Wyliczanie fraz | patrz S17 | niska |
| 20 | 6 zagnieżdżonych kopii `CLAUDE.md`/`AGENTS.md` | Fixtura i kopie robocze mogą się załadować jako instrukcje | `flag` | niska |

Pełne brzmienie propozycji dla pozycji 1–8 padło w rozmowie z 2026-12-18; plików w `~/.claude`
audyt nie zmieniał.

## 9. Sprawdzenie po stronie człowieka

- Każdą zmianę mierzy się osobno, na tym samym modelu i tym samym `effort`, na zadaniach, które
  dziś się nie udają — nie pytaniem modelu, czy reguła jest potrzebna.
- S11 i S17: `node core/tools/eval-triggers.js` na bieżącej liście modeli (przebieg płatny).
- S5: przed dopisaniem zdań warto mieć zapis choć jednego przebiegu załogi, który stanął na
  zwykłej przeszkodzie; bez niego zmianę ocenia się po koszcie i liczbie kontynuacji.
- Audyt powtarza się przy każdym nowym modelu na liście i przy zmianie hooków — to jest też
  powód kontroli M3.
