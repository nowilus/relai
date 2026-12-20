# PROMPT_ETAP_9 — Migracja projektów, dokumenty użytkownika i wydanie 3.11.0

Plan: TESTY_I_SPOJNOSC • Etap: **E9 z E12** • Wygenerowano: 2026-12-20 (autor: Opus 5.5, w rytuale „Na koniec" etapu E8) • Wykonawca: **Opus 5.5 w Claude Code** (D-85, świeże sesje) — `/effort medium`

> **Kontrola modelu:** ten etap wymaga modelu klasy **strong**; w tym narzędziu: **Opus 5.5** (lista
> modeli z dnia `2026-11-10`). Zanim cokolwiek zapiszesz, sprawdź klasę modelu tej sesji na liście
> `.claude/relai/MODELE-claude-code.md` (kolejność klas: `cheap` < `balanced` < `strong`). Model
> słabszej klasy → zatrzymaj się przed pierwszym zapisem i poproś użytkownika o przełączenie; ta sama
> albo wyższa klasa → pracuj i powiedz o różnicy jednym zdaniem; modelu nie ma na liście → napisz
> jego nazwę, wymaganą klasę i datę listy, bez blokady — decyzja należy do użytkownika. Zalecany
> poziom `/effort`: `medium` (plan, sekcja 6, wiersz E9: migracja i dokumenty mają wzór w poprzednich
> wydaniach, a ryzyko leży w bramkach człowieka, nie w rozumowaniu).

## Co przeczytać na start (w tej kolejności)

| Plik | Po co |
|---|---|
| wyjście `node .claude/relai/tools/start-digest.js` | rytuał startu: stan, ryzyka (ZT1, ZT2, ZT4, TS13, I1), indeks „Zasad aktywnych” |
| `CLAUDE.md` | reguły procesu i sekcja niemutowalna — ładuje harness, nie czytasz drugi raz |
| `docs/plany/TESTY_I_SPOJNOSC/STATUS.md` | tabela etapów i bramki `OTWARTA`: alias `npm test` (przeniesiony do E9), zastane czerwone testy TS13 (odnoga albo E9), luka mapy `adapters/**`, restart aplikacji (P-005) |
| `docs/plany/TESTY_I_SPOJNOSC/PLAN.html` | sekcja 5 punkt 10 („Migracja istniejących projektów” — tabela „Kiedy / Co dostaje projekt” i przypadek „projekt z własną regułą”), punkt 11 (linia pierwszeństwa w `CLAUDE.md` przez `/relai-update`), sekcja 6 wiersz E9, tabela „Pliki wspólne” (wiersze `session-context.js` i `relai-update.md`), tabela weryfikacji wiersz „Migracje”, sekcja 9 wiersze „Pilot w ExpensesManager” i „Numery wydań”. Plik duży: wytnij tekst skryptem (Write) do katalogu roboczego i czytaj zakresami |
| `docs/DZIENNIK.md` | wyłącznie wpis „TESTY_I_SPOJNOSC E8” z 2026-12-20 (sekcje „Zweryfikowane” i „Świadomie odłożone”) i sekcja „Czeka na człowieka” (dwie pozycje z 2026-12-19) |
| `docs/LEKCJE.md` | wyłącznie pełne brzmienie zasad 2, 7, 10, 14 i 15 oraz L-0364, L-0365, L-0368 |
| `adapters/claude-code/commands/relai-update.md` | 166 l.; tabela „Stan docelowy 3.10.0” (l. ~54) — tu wchodzi wiersz `Zakres testów`, przypadek własnej reguły i propozycja linii pierwszeństwa |
| `adapters/claude-code/hooks/session-context.js` | zdanie o testach (E4) i jego komentarz; akapit E9 to jednorazowe pytanie o mapę — reszty pliku nie ruszasz (tabela „Pliki wspólne”) |
| `core/process/test-scope.js` | tryb `draft` (szkic mapy) i zachowanie bez mapy (kod 2) — źródło pytania o mapę |
| `core/process/test-guard.js`, `adapters/codex/hooks/test-guard.js` | porównanie dosłowne z mapą — wzór, jeśli krok ⚑ rozszerzy rozpoznanie aliasu `npm test` |
| `core/templates/SPEC_KOMENDY.md`, `README.md`, `docs/PRZEWODNIK.md` | dokumenty użytkownika do uzupełnienia o zakres testów |

W trakcie etapu doczytujesz to, czego zadanie wymaga; lista wyżej to lektura startowa. Pliki duże
czytasz zakresami poniżej 100 linii. Polecenia Bash bez gołego `cd` — folder obcy w podpowłoce
`( cd … && … )` albo w argumencie, także polecenie diagnostyczne i pierwsze po przerwie (L-0298,
L-0369). **Każdy tekst z `\n`, wyrażeniem regularnym albo ścieżką Windows — plik przez Write
w katalogu etapu, uruchamiany z pliku; dopisanie do testu — wyłącznie Edit** (L-0116, L-0362).
`record` tylko dla komendy sekcji z `plan`, kod wyjścia z `$?` tego przebiegu (L-0364).

## Decyzje już podjęte — nie otwierasz ich ponownie

- **Migracja (plan, sekcja 5 punkt 10):** aktualizacja pluginu daje projektowi na 3.10.0 nowe
  zdanie hooka i `test-scope.js` bez czynności w projekcie; `/relai-update` dopisuje wiersz
  `Zakres testów` z wartością `włączony · delegacja: od 2 sekcji` **tylko w projekcie z testami**,
  regeneruje `KOMENDY.md`, podbija marker. Wiersz `Podejście do testów` bez zmian (aneks do D-25,
  krok ⚑ E4). Mapy aktualizacja nie tworzy — mapę daje jednorazowe pytanie w hooku startu.
- **Projekt z własną regułą** (ExpensesManager, wiersz „Testy — zakres przed uruchomieniem”):
  `/relai-update` pokazuje go obok wiersza standardowego i proponuje zastąpienie (stary do „Ustawień
  wycofanych”); bez zgody nie rusza — nadpisania lokalne są nietykalne.
- **Pierwszeństwo RelAI (D-94):** istniejący projekt dostaje linię w swoim `CLAUDE.md` przez
  `/relai-update` **po zgodzie**, bo `CLAUDE.md` jest plikiem człowieka; poza projektem i w trybie
  gościa hook jej nie wypisuje.
- **Codex (E8, decyzja Łukasza w kroku ⚑):** reguły stałe po angielsku mają jedno źródło
  `core/process/rules-en.js` i trzy nośniki — hook `SessionStart`, router z `install.js`,
  `adapters/codex/AGENTS.md`; hook `test-guard` Codeksa to grupa 1 `PreToolUse` w `hooks/hooks.json`
  (grupa 0 — skaner sekretów — nie zmienia klucza zaufania). Tego w E9 nie ruszasz, poza wzmianką
  w dokumentach użytkownika i ewentualnym rozszerzeniem rozpoznania z kroku ⚑ (wspólny rdzeń).
- **Pilot w ExpensesManager jest bramką manualną przed publikacją** (plan, sekcja 9): aktualizacja
  pluginu, akceptacja szkicu mapy i zgoda na zastąpienie własnego wiersza robi człowiek w tamtym
  projekcie. Numer wydania — decyzja Łukasza (propozycja planu: 3.11.0).
- **Granica zakresu:** lista modeli, effort per model i adnotacja Haiku — E10; raport kolizji
  w `/relai-audit` — E11; test skoku 3.10.0 → 3.12.0 i aneks do LEKKA_INSTALACJA — E12. Cursor
  (`adapters/cursor/**`) bez zmian — poza planem.

## Stan wyjściowy (co realnie zastajesz po E8)

Plugin wydany 3.10.0; E1–E8 tego planu leżą w commitach na `main`, niewydane. Od E8 Codex ma regułę
zakresu i pierwszeństwa w warstwie stałej oraz hook ostrzegający; próba na Codeksie 0.179.0
potwierdziła, że `additionalContext` z `PreToolUse` dociera do modelu (`PROBA_E8.md`). Codex CLI na
maszynie Łukasza: 0.179.0. Pełny zestaw po E8: zielone wszystko poza dwiema sekcjami zastanymi TS13
(wynik i listy nazw porażek — wpis dziennika E8). Kopie w `.claude/relai/tools/` odświeża hook
startu — zachowanie zmieniane w etapie sprawdzasz rdzeniem (L-0361).

```
adapters/claude-code/commands/relai-update.md  # 166 l.; tabela "Stan docelowy 3.10.0" bez wiersza
                                               #   "Zakres testow", bez linii pierwszenstwa
adapters/claude-code/hooks/session-context.js  # zdanie o testach (E4); BEZ pytania o mape
core/process/test-scope.js                     # plan / record / check / draft; kod 2 = brak mapy
core/process/test-guard.js                     # porownanie doslowne z mapa (alias npm test -> cisza)
core/process/rules-en.js                       # E8: reguly stale EN dla Codeksa
core/templates/SPEC_KOMENDY.md, README.md, docs/PRZEWODNIK.md  # bez opisu zakresu testow
core/tools/release-check.js, release-map.json  # wydanie przez /relai-release
C:/Users/Lukasz/Desktop/ExpensesManager        # RelAI 3.10.0; docs/USTAWIENIA.md l. 28: wlasny
                                               #   wiersz "Testy — zakres przed uruchomieniem"
```

**Czego jeszcze nie ma (to jest zakres tego etapu):** wiersza `Zakres testów` i propozycji linii
pierwszeństwa w `/relai-update`; obsługi projektu z własną regułą; jednorazowego pytania o mapę
w hooku startu (po „nie” wiersz `Mapa testów | brak` i cisza w następnych sesjach); opisu zakresu
testów w dokumentach użytkownika; pilota na prawdziwym projekcie; wydania 3.11.0.

**Zasady do doczytania z `docs/LEKCJE.md` (pełne brzmienie):** 2, 7, 10, 14, 15.
**Ryzyka etapu:** ZT1, ZT2, ZT4, TS13 (wiersze w tabeli skrótu startu), ryzyko 20 planu (dryf
założeń między etapami).

## Zakres etapu

**Katalog roboczy tego etapu: `.claude/relai/work/TESTY_I_SPOJNOSC/E9/`.** Wszystko tymczasowe — kopie
fixtury w stanie 3.10.0, skrypty pomiarowe, wyjścia narzędzi wydania — powstaje tam. Artefakt, który
z natury musi leżeć **poza** projektem (`%TEMP%`, worktree, kopia ExpensesManager), wpisujesz do
wpisu dziennika **z nazwy**, a jego nazwę zaczynasz od slugu projektu (`relai-e9-…`).

0. **⚑ Pytania na start (jedno AskUserQuestion), zanim zmienisz pliki:** (a) bramka „alias
   `npm test` i przekierowania (`2>&1 | tail`)” — rozszerzyć rozpoznanie w `core/process/test-guard.js`
   (rozwinięcie `scripts.test` z `package.json`, zdjęcie przekierowań na końcu segmentu) czy zostawić
   porównanie dosłowne (ryzyko ZT2/ZT4); (b) zastane czerwone testy TS13 (security-audit, Film) —
   naprawa w tym etapie przed wydaniem czy odnoga (`/relai-branch`); (c) numer wydania (propozycja
   planu: 3.11.0); (d) luka mapy: czy dopisać `adapters/**` do źródeł sekcji „Strona” w
   `docs/TESTY.md`. Odpowiedzi do `STATUS.md`.
1. **`adapters/claude-code/commands/relai-update.md`** — wiersz `Zakres testów` w tabeli stanu
   docelowego (tylko projekt z testami), przypadek własnej reguły (pokaz obok, propozycja
   zastąpienia, stary wiersz do „Ustawień wycofanych”, bez zgody bez zmian), propozycja linii
   pierwszeństwa w `CLAUDE.md` po zgodzie; tabela stanu docelowego dla numeru z kroku ⚑.
2. **`adapters/claude-code/hooks/session-context.js`** (wyłącznie akapit E9) — jednorazowe pytanie
   o mapę przy pierwszym zadaniu z kodem w projekcie z testami bez mapy: po „tak” `test-scope.js
   draft` i akceptacja szkicu, po „nie” wiersz `Mapa testów | brak` i cisza w kolejnych sesjach.
3. **Tryb bez mapy od początku do końca** — sprawdzony na kopii fixtury: `plan` kod 2, ostrzeżenie
   hooka bez mapy, zdanie „brak mapy - uruchamiam pełny zestaw”.
4. **Dokumenty użytkownika** — `core/templates/SPEC_KOMENDY.md` (frazy i komendy zakresu testów),
   `README.md`, `docs/PRZEWODNIK.md`; zdanie o Codeksie (hook `test-guard`, zaufanie po
   aktualizacji). Kopie Codeksa: `node adapters/codex/generate-skills.js`.
5. **Rozstrzygnięcia z kroku ⚑** — tylko te, które człowiek wybrał (rozpoznanie aliasu z testami
   obu gałęzi; naprawa TS13 albo karta odnogi; wiersz mapy).
6. **Pilot w ExpensesManager (bramka manualna)** — instrukcja dla Łukasza krok po kroku; wynik
   (wiersze ustawień, szkic mapy, decyzja o własnym wierszu) do wpisu dziennika.
7. **Wydanie** — fraza „gotowi do wydania?” (`/relai-release`): raport `release-check.js`, wpisy
   `release-map.json` dla nowych plików E1–E9, publikacja krok po kroku, każdy krok zewnętrzny po
   osobnym „tak”; `docs/ARTEFAKTY.md` i `docs/STATE.md`.

## Weryfikacja (wszystkie punkty muszą przejść)

Każdy punkt Weryfikacji, który przeszedł, odhaczasz w `PROMPT_ETAP_9.md` (`- [ ]` → `- [x]`)
zaraz po jego sprawdzeniu, nie na końcu etapu; punkt, który nie przeszedł, zostaje pusty.

- [ ] Krok ⚑ rozstrzygnięty i wpisany do `STATUS.md` przed pierwszą zmianą pliku.
- [ ] Testy nowego zachowania napisane przed kodem i czerwone z asercji (AssertionError, nie błąd
      ładowania; asercja obecności sprawdza najpierw prawdziwe zdanie — L-0368), potem zielone.
- [ ] Kopia fixtury w stanie 3.10.0 w `%TEMP%` (`relai-e9-…`): `/relai-update` dopisuje wiersz
      `Zakres testów`; pierwsze zadanie z kodem zadaje jedno pytanie o mapę; po „nie” jest wiersz
      `Mapa testów | brak`, a druga sesja nie pyta (dowód z dwóch transkryptów, plan tabela
      weryfikacji wiersz „Migracje”).
- [ ] Projekt bez testów po `/relai-update` nie ma wiersza `Zakres testów` (dowód negatywny na
      kopii fixtury bez katalogu testów).
- [ ] Pilot w ExpensesManager wykonany przez człowieka i zapisany: wersja pluginu, wiersze ustawień
      po aktualizacji, los własnego wiersza, szkic mapy przyjęty albo odrzucony.
- [ ] Testy: jednostkowe sekcji dotkniętych zmianą z `test-scope.js plan` (zdanie „Zakres testów: …”
      przed pierwszą komendą, ocena wpływu zgodnie z werdyktem `Delegacja:`, każdy przebieg z
      `record` — tylko komenda sekcji, kod z `$?`).
- [ ] `node core/tools/validate-adapters.js` → 0; `node adapters/codex/generate-skills.js --verify`
      → spójne; `test-scope.js check` → 0; raport `release-check.js` bez błędów przed publikacją.
- [ ] Wydanie opublikowane krok po kroku po osobnych „tak”; dotarcie potwierdzone plikiem
      instalacji (`release-verify.js --sesja`, zasada 10), nie komunikatem CLI.
- [ ] Wpis w `docs/DZIENNIK.md` dopisany na końcu sekcji „Wpisy”, z autorem w nagłówku;
      `docs/STATE.md` nadpisany.
- [ ] Pełny zestaw jednostkowy raz, przed commitem: `test-scope.js plan --zamkniecie`, komendy
      z wyniku z `record`; zielone wszystko poza sekcjami zastanymi TS13, jeśli krok ⚑ nie
      przesądził ich naprawy — wtedy listy nazw porażek bez nowych pozycji wobec E8, „przed” tą samą
      komendą na worktree HEAD w tym samym przebiegu.
- [ ] Katalog roboczy `.claude/relai/work/TESTY_I_SPOJNOSC/E9/` przejrzany raportem
      (`node .claude/relai/tools/clean-work.js raport`) i skasowany po „tak"; liczby przed i po
      w sekcji „Zweryfikowane" wpisu. Artefakty poza tym katalogiem (kopie fixtury w `%TEMP%`,
      worktree `relai-e9-…`) wypisane z nazwy razem z tym, co się z nimi stało.

## Na koniec (rytuał obowiązkowy — bez niego etap nie jest ukończony)

1. `docs/plany/TESTY_I_SPOJNOSC/STATUS.md`: E9 → `ZREALIZOWANY <data>`, E10 → `GOTOWY DO STARTU`,
   linia w dzienniku wdrożenia; link do `PROMPT_ETAP_10.md` w kolumnie `Prompt` po kroku 5.
1a. Katalog roboczy `.claude/relai/work/TESTY_I_SPOJNOSC/E9/` — raport, „tak”, kasowanie; liczby
   przed i po do wpisu z kroku 2, artefakty z `%TEMP%` z nazwy.
2. `docs/DZIENNIK.md`: wpis wg szablonu (Zrobione / Zweryfikowane — jak dokładnie / Świadomie
   odłożone / Do zrobienia przez człowieka), na końcu sekcji „Wpisy”, podpis
   `Autor: RelAI (Opus 5.5) + Lukasz`; przed wpisem `test-scope.js check` i streszczenie przebiegów
   `record` w „Zweryfikowane” (`stage-closing.md`). Zaktualizuj tabelę ryzyk (ZT1, ZT2, ZT4, TS13);
   lekcje z etapu do `docs/LEKCJE.md`.
3. Bramki manualne: pozycje „Do zrobienia przez człowieka” z wpisu → sekcja „Bramki manualne”
   `STATUS.md`, status `OTWARTA`; bramki rozstrzygnięte w kroku ⚑ → `ROZSTRZYGNIĘTA <data> — <jak>`.
4. `docs/STATE.md` — wydanie, migracja i stan zasad zakresu w projektach; akapit „Gdzie jesteśmy”.
   Tabeli „Stan prac” w `CLAUDE.md` nie ruszasz poza wersją wydania w jej wierszu pluginu, jeśli
   `/relai-release` tego wymaga.
5. **Wygeneruj `PROMPT_ETAP_10.md`** w tym folderze, ze specyfikacji
   `core/templates/SPEC_PROMPT_ETAPU.md` (otwórz, nie z pamięci) i `relai-planning`
   `stage-prompts.md`: na bazie `PLAN.html` — sekcja 6 wiersz E10 (S1, S2, S3, S9; pole punktu
   startowego `effort`; zgoda na odczyt stron dostawcy), bramka „adnotacja Haiku 5.5” ze
   `STATUS.md`, realnego stanu po wydaniu 3.11.0 i lekcji z E9; model wykonawczy z `STATUS.md`.
6. Commit — propozycja, conventional message po angielsku (np. `feat(update): scoped test row and
   precedence line in relai-update (TESTY_I_SPOJNOSC E9)`, wydanie osobnym commitem
   `chore(release)`, i `docs(plan): close TESTY_I_SPOJNOSC E9, add stage 10 prompt`), z linią
   `Co-Authored-By`.
