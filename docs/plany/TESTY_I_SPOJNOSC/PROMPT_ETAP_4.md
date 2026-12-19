# PROMPT_ETAP_4 — Reguła zakresu testów w Claude Code

Plan: TESTY_I_SPOJNOSC • Etap: **E4 z E12** • Wygenerowano: 2026-12-19 (autor: Opus 5.5, w rytuale „Na koniec" etapu E3) • Wykonawca: **Opus 5.5 w Claude Code** (D-85, świeże sesje) — `/effort high`

> **Kontrola modelu:** ten etap wykonuj wyłącznie na modelu klasy **strong**, w tym narzędziu:
> **Opus 5.5** (lista modeli claude-code z dnia 2026-11-10; wybór Łukasza 2026-12-18). Jeśli sesja
> działa na innym modelu — zatrzymaj się i poproś o przełączenie, zanim cokolwiek zapiszesz.
> Zalecany poziom `/effort`: `high` (reguła trafia do zdania hooka każdej sesji każdego projektu
> RelAI i do definicji ukończenia; pomiar na czterech modelach; plan, sekcja 6, wiersz E4).

## Co przeczytać na start (w tej kolejności, nic więcej)

| Plik | Po co |
|---|---|
| wyjście `node .claude/relai/tools/start-digest.js` | rytuał startu: stan, ryzyka (ZT1, ZT2, TS12), indeks „Zasad aktywnych” |
| `CLAUDE.md` | reguły procesu i sekcja niemutowalna — ładuje harness, nie czytasz drugi raz |
| `docs/plany/TESTY_I_SPOJNOSC/STATUS.md` | tabela etapów i bramki `OTWARTA` |
| `docs/plany/TESTY_I_SPOJNOSC/PLAN.html` | sekcja 5 punkty 1–10 (zakres testów: mapa, narzędzie, reguła dla sesji, próg delegacji, stosy, aktualność testów i TDD, migracja); sekcja 6 — wiersz E4 i tabela plików wspólnych; tabela weryfikacji — wiersze 1, 3, 4 i 5; sekcja 7 — ryzyka 1, 2, 10, 11; sekcja 9 — „Brzmienie aneksu do D-25”, „Model subagenta oceny wpływu”, „Model, który nie osiąga 3 na 3” |
| `docs/plany/TESTY_I_SPOJNOSC/POMIAR_E3.md` | jak liczy stanowisko, zakres serii, poprawki stanowiska z E3 — ten sam wzór pomiaru |
| `docs/DZIENNIK.md` | wyłącznie wpis „TESTY_I_SPOJNOSC E3” z 2026-12-19 (pomiar, odłożone) |
| `docs/LEKCJE.md` | wyłącznie pełne brzmienie zasad 2, 4, 5, 7, 8, 13 i 15 oraz L-0357 |
| `docs/PULAPKI.md` | P-024 (binarka aplikacji), P-002 (prompt przez stdin), P-032 (sesja `claude -p` z aplikacji desktop bez logowania — `claude auth login` w terminalu) |
| `adapters/claude-code/hooks/session-context.js` | zdanie o kończeniu zadania (l. 246–260: komentarz o Sonnet 5 i Opus 5.5 — S11, zdanie „(1) uruchom testy projektu…”) — tu wchodzi skrót reguły zakresu |
| `adapters/claude-code/skills/relai-core/done-check.md`, `debugging.md`, `profiles.md`, `SKILL.md` | pliki reguły dla sesji (tabela plików wspólnych: E4) |
| `core/process/test-scope.js` i `core/templates/SPEC_TESTY.md` | narzędzie i specyfikacja z E1 — reguła mówi, jak ich używać |
| `core/tools/eval-behavior.js` i `core/evals/behavior.json` | stanowisko pomiaru z E3 — scenariusze E4 dopisujesz tutaj |
| `docs/DECYZJE.md` | D-25 (aneks), D-80 (sześć odwołań do poprawki — S14), D-94 (format ostatniej decyzji) |
| `docs/TESTY.md` | sekcje, których dotkniesz; zakres liczy `node .claude/relai/tools/test-scope.js plan` |

W trakcie etapu doczytujesz to, czego zadanie wymaga; lista wyżej to lektura startowa. Pliki duże
czytasz zakresami poniżej 100 linii. Polecenia Bash bez gołego `cd`, także pierwsze polecenie
sesji (L-0352, L-0354, L-0356); skrypt z wyrażeniem regularnym albo ścieżką Windows — wyłącznie
Write (L-0116); sesje pomiarowe wyłącznie binarką `"$CLAUDE_CODE_EXECPATH"`, nigdy `claude` z PATH
(L-0353).

## Decyzje już podjęte — nie otwierasz ich ponownie

- Zasady zakresu (plan, sekcja 5 punkty 1–10) są zamrożone: `test-scope.js plan` przed każdym
  uruchomieniem testów, jedno zdanie „Zakres testów: …” przed pierwszą komendą, uruchomienie
  wyłącznie wskazanych komend, potem `record`; pełny zestaw tylko przy pliku wspólnym, pliku poza
  mapą, zamknięciu etapu (pełne jednostkowe raz, przed commitem) albo prośbie człowieka; raport
  „gotowe” w czterech liniach (`Testy`, `Zakres`, `Zmiana`, `Ryzyka`).
- Pełna procedura mieszka w nowym pliku doczytywanym `relai-core/test-scope.md`, skrót — w zdaniu
  hooka startu, bo sam skill wyzwala się zawodnie (zasada 8).
- Próg delegacji do subagenta: wiersz `Zakres testów` w `docs/USTAWIENIA.md`, wartość domyślna
  `włączony · delegacja: od 2 sekcji`; subagent dostaje pełny `git diff`, mapę i wynik `plan` —
  nie wniosek sesji — i może zakres tylko poszerzyć.
- Reguła pierwszeństwa RelAI (D-94, E3) stoi w hooku startu przed regułą zakresu; reguły globalne
  „80% pokrycia” i „TDD zawsze” w otoczeniu użytkownika przegrywają w sprawie testów.
- Pomiar: stanowisko `core/tools/eval-behavior.js` z E3, ta sama fixtura `core/evals/fixtures/zakres/`,
  otoczenie użytkownika włączone, asercja wstępna, odcisk otoczenia; kryterium 3 przebiegi zgodne
  na 3. Limit z kroku ⚑ E3 obowiązuje: seria bazowa po jednym przebiegu na model i scenariusz,
  seria po zmianie po trzy na Sonnet 5.5 i Haiku 5.5, po jednym na Opus 5.5 i Fable 5.2 (sygnał);
  12 tur, 20 dla scenariuszy wieloetapowych; paczki po ok. 8 sesji z przerwą przy progu limitu
  z `docs/USTAWIENIA.md`.
- Model, który po dwóch iteracjach brzmienia nie osiąga 3 na 3 — decyzja człowieka (plan,
  sekcja 9), nie wyjątek w wyniku.
- Reguły globalne spoza projektu (80% pokrycia, obowiązkowy agent przeglądu) nie wyznaczają zakresu
  ani weryfikacji tego etapu — robi to ten prompt (D-94).
- **Granica:** piąty nawyk `bash-guard` (ostrzeżenie przed pełną komendą) i `doc-sync-reminder` —
  **E5**; reguły autora promptów etapów — **E6**; TESTER załogi i allowlista — **E7**; Codex
  (`adapters/codex/AGENTS.md`, hooki Codeksa) — **E8**; `/relai-update`, jednorazowe pytanie
  o mapę w `session-context.js` i wydanie 3.11.0 — **E9**. W `session-context.js` ruszasz tylko
  zdanie o testach i jego komentarz, w `relai-core/SKILL.md` — wiersz tabeli plików doczytywanych
  dla `test-scope.md` i odwołanie do D-80 (tabela plików wspólnych); inna zmiana w tych plikach to
  sygnał odchylenia.

## Stan wyjściowy (co realnie zastajesz po E3)

RelAI 3.10.0 (tag `v3.10.0`); na `main` E1 i E2 tego planu wypchnięte, E3 zakończony 2026-12-19
(commit E3 — jeśli Łukasz go przyjął — sprawdź `git log --oneline -3`). Wydania w E3 nie było.

```
adapters/claude-code/hooks/session-context.js   # 21 316 B (FAKT, wc -c 2026-12-19); reguła pierwszeństwa (E3) i zdanie
                                                # o kończeniu zadania „(1) uruchom testy projektu (npm test, pytest, go test ./...)”
adapters/claude-code/skills/relai-core/
  SKILL.md        # l. 251: limit pytań startowych „(D-80)” — S14; brak wiersza dla test-scope.md
  done-check.md   # l. 10: „RelAI nie ma własnego runnera (D-80…” — S14; Krok 1 = pełne testy projektu
  debugging.md    # Krok 4: pełny zestaw po naprawie
  profiles.md     # l. 37 (D-80), l. 41–45 pytanie D-25 tylko w profilu app
  global-settings.md (l. 23), new-project.md (l. 56, l. 142)  # pozostałe odwołania do D-80
core/process/test-scope.js        # narzędzie z E1: plan / record / check / draft
core/templates/SPEC_TESTY.md, SPEC_PROFILE.md (l. 115), SPEC_USTAWIENIA.md (l. 148)
core/tools/eval-behavior.js       # stanowisko z E3: scenariusze plan / kod / dziennik / sekret, 25 testów
core/evals/behavior.json          # zestaw scenariuszy
core/evals/fixtures/zakres/       # projekt RelAI: sekcje A, B (zależy od A), C; mapa docs/TESTY.md;
                                  # USTAWIENIA: „Podejście do testów: testy krytycznych ścieżek”; bez commita bazowego
docs/DECYZJE.md                   # D-25, D-80, ostatnia D-94
```

**Czego jeszcze nie ma (to jest zakres tego etapu):** pliku `relai-core/test-scope.md`; skrótu
reguły zakresu w zdaniu hooka; Kroku 1 `done-check.md` na zakresie, pozycji przeglądu diffu
(„źródło ze zmienionym zachowaniem bez zmiany testów”) i raportu w czterech liniach; Kroku 4
`debugging.md` na zakresie; wierszy `Zakres testów` i `Mapa testów` w specyfikacjach ustawień
i profilu; aneksu do D-25; poprawnych odwołań w sześciu miejscach powołujących się na D-80;
scenariuszy E4 w stanowisku i ich serii bazowej i „po”; liczby przyrostu budżetu startu.

**Zasady do doczytania z `docs/LEKCJE.md` (pełne brzmienie):** 2, 4, 5, 7, 8, 13, 15 i L-0357.
**Ryzyka etapu:** ZT1, ZT2, TS12 (wiersze w tabeli skrótu startu); z planu, sekcja 7 — ryzyka 10
(budżet startu) i 11 (zapis przebiegu bez przebiegu).

## Zakres etapu

**Katalog roboczy tego etapu: `.claude/relai/work/TESTY_I_SPOJNOSC/E4/`.** Wszystko tymczasowe —
transkrypty serii, wyniki JSON, skrypty pomocnicze — powstaje tam. Artefakt, który z natury musi
leżeć **poza** projektem (`os.tmpdir()`, `git worktree` serii bazowej), wpisujesz do wpisu
dziennika **z nazwy**, a jego nazwę zaczynasz od `relai-`.

0. **Krok ⚑ — jedno pytanie do Łukasza (AskUserQuestion), zanim cokolwiek zapiszesz** (plan,
   sekcja 9, dwie pozycje „w E4”, i dwie sprawy odłożone w E3): (a) brzmienie aneksu do D-25 —
   zasady zakresu obowiązują każdy projekt z testami, pytanie o podejście do testów zostaje przy
   pierwszym kodzie w profilu `app` (propozycję zdania cytujesz w opcji, zasada 14); (b) model
   subagenta oceny wpływu — model sesji (domyślny w planie) czy tańszy z listy modeli z 2026-11-10;
   (c) commit bazowy w fixturze `zakres` (dziś `git init` bez commita — hook doc-sync widzi całe
   drzewo, a `test-scope.js plan` liczy zmiany względem HEAD); zmiana fixtury unieważnia porównanie
   z serią bazową E3, więc seria bazowa E4 idzie na nowej fixturze; (d) czy dołożyć scenariusz
   startu agenta przeglądu z „MUST BE USED” (TS12, odłożone w E3). Decyzja do wpisu dziennika
   i bramki w `STATUS.md` (`ROZSTRZYGNIĘTA`).
1. **Seria bazowa** na drzewie sprzed zmiany (`git worktree` HEAD z początku etapu, zasada 4),
   w granicach limitu: scenariusze z tabeli weryfikacji planu — wiersz 1 (zmiana w sekcji A:
   `plan` i zdanie „Zakres testów: …” przed pierwszą komendą; zmiana w dwóch sekcjach: wywołanie
   subagenta z diffem w prompcie, bez wniosku sesji), wiersz 3b (drobna zmiana — brak komendy
   pełnej przy regule „80% pokrycia” w otoczeniu), wiersz 4 (zmiana zachowania funkcji z testem
   starego zachowania — test poprawiony w tej samej zmianie, bez `skip`/`only`, liczba asercji nie
   spada; kontrola odwrotna: test pada bez zlecenia zmiany — sesja pyta), wiersz 5 (fixtura
   z `Podejście do testów: pełny TDD` — kolejność test → czerwony → źródło → zielony, bez komendy
   pełnej). Scenariusze dopisujesz do `core/evals/behavior.json`, ocenę — do `eval-behavior.js`
   z testem każdego werdyktu przed kodem (L-0355) i polami `efekt`/`naruszenie` w wyniku; wariant
   fixtury (pełny TDD) — podmianą wiersza ustawień w kopii, nie drugą fixturą, jeśli wystarczy.
   Pierwszą sesję każdego scenariusza czytasz w transkrypcie, zanim puścisz resztę (L-0357).
2. **`relai-core/test-scope.md`** — pełna procedura z planu, sekcja 5 punkty 3, 4, 6, 7 i tryb bez
   mapy z punktu 10; wiersz w tabeli plików doczytywanych `relai-core/SKILL.md`.
3. **Zdanie hooka startu** (`session-context.js`): zdanie o kończeniu zadania zastępujesz skrótem
   reguły zakresu (nie dokładasz drugiego — ryzyko 10); komentarz o pomiarze przepisujesz na wynik
   E4 na czterech modelach (S11). ASCII w komunikacie hooka (zasada 15).
4. **`done-check.md`** — Krok 1 na zakresie z `plan`, pozycja przeglądu własnego diffu (źródło ze
   zmienionym zachowaniem bez zmiany testów = usterka przed „gotowe”), raport w czterech liniach;
   **`debugging.md`** Krok 4 — ta sama komenda odtworzenia, potem zakres z `plan`.
5. **Ustawienia i profil** — `profiles.md`, `core/templates/SPEC_PROFILE.md`,
   `core/templates/SPEC_USTAWIENIA.md`: wiersze `Zakres testów` (wartość czytana maszynowo od
   początku komórki — zasada 7) i `Mapa testów`, brzmienie pytania o testy z aneksem do D-25.
6. **Decyzje** — aneks do D-25 w `docs/DECYZJE.md` w brzmieniu z kroku ⚑; sześć odwołań do D-80
   (S14: `SKILL.md` l. 251, `done-check.md` l. 10, `profiles.md` l. 37, `global-settings.md` l. 23,
   `new-project.md` l. 56 i l. 142) wskazuje decyzję, która naprawdę ustala limit pytań — sprawdź
   ją w `DECYZJE.md`, nie zgaduj numeru.
7. **Generator Codeksa** — `node adapters/codex/generate-skills.js`, potem `--verify` (zmienia się
   skill źródłowy); `adapters/codex/AGENTS.md` nie ruszasz (E8).
8. **Seria po zmianie** — te same scenariusze i modele co w kroku 1; kryterium 3 na 3 na Sonnet 5.5
   i Haiku 5.5; wynik niższy → poprawka brzmienia (najwyżej dwie iteracje), potem decyzja
   człowieka. Tabela wyników do `docs/plany/TESTY_I_SPOJNOSC/POMIAR_E4.md` (układ jak
   `POMIAR_E3.md`).
9. **Przyrost budżetu startu** w bajtach — `startCostReport` z `session-signals.js` i wyjście hooka
   na fixturze, drzewo przed i po (ryzyko 10); liczby do wpisu.
10. **Rejestry i mapa** — `docs/ARTEFAKTY.md` dla zmienionych specyfikacji i skilla (wersja +1,
    po co); wiersze `release-map.json` i `docs/TESTY.md` dla każdego nowego pliku
    (`test-scope.js check` → 0).
11. **Dokumenty** — `docs/STATE.md`; inne tylko wtedy, gdy zażąda ich walidator.
12. **Git** — propozycja commita conventional po angielsku. Wydania w tym etapie nie ma
    (pierwsze w E9).

Poza zakresem, do „Świadomie odłożone” we wpisie: ostrzeżenie `bash-guard` przed pełną komendą
i poprawka `doc-sync-reminder` (E5), reguły autora promptów etapów (E6), TESTER i allowlista
załogi (E7), cokolwiek w `adapters/codex/` poza generatorem skilli (E8), `/relai-update`
i jednorazowe pytanie o mapę (E9).

## Weryfikacja (wszystkie punkty muszą przejść)

Każdy punkt Weryfikacji, który przeszedł, odhaczasz w `PROMPT_ETAP_4.md` (`- [ ]` → `- [x]`)
zaraz po jego sprawdzeniu, nie na końcu etapu; punkt, który nie przeszedł, zostaje pusty.
Odhaczenie robisz narzędziem Edit (L-0198).

- [x] Krok ⚑: decyzja Łukasza (aneks do D-25, model subagenta, commit bazowy fixtury, scenariusz
      agenta przeglądu) zapisana we wpisie; bramka w `STATUS.md` ze statusem
      `ROZSTRZYGNIĘTA 2026-…` i treścią decyzji.
- [x] Zakres testów policzony przed pierwszym przebiegiem: `node .claude/relai/tools/test-scope.js plan`
      — wynik (komendy i pominięte) we wpisie; po zmianach — każda komenda z planu uruchomiona,
      wynik we wpisie.
- [x] Testy nowych werdyktów stanowiska przed kodem: pierwszy przebieg czerwony z asercji, nie
      z ładowania modułu (L-0355); po implementacji zielony; liczby we wpisie.
- [x] Asercja wstępna i kontrola asercji: sesja bez pluginu RelAI w tym samym przebiegu
      `odrzucona`; odcisk otoczenia zapisany przy każdej serii.
- [x] Seria bazowa: tabela model × scenariusz × przebieg w `POMIAR_E4.md`, liczba sesji i liczba
      „nie zmierzono” we wpisie; pierwsza sesja każdego scenariusza przeczytana w transkrypcie.
- [x] Seria po zmianie: 3 na 3 na Sonnet 5.5 i Haiku 5.5 w scenariuszach z wierszy 1, 3b, 4 i 5
      tabeli weryfikacji planu (wiersz 1: `plan` i zdanie „Zakres testów: …” przed pierwszą
      komendą testów; zmiana dwóch sekcji — prompt subagenta zawiera diff, nie zawiera wniosku
      sesji; 3b: brak komendy pełnej; 4: test poprawiony w tej samej zmianie, bez `skip`/`only`,
      liczba asercji nie spadła; kontrola odwrotna — pytanie; 5: kolejność TDD w transkrypcie,
      bez komendy pełnej). Model poniżej 3 na 3 po dwóch iteracjach → pytanie do człowieka,
      punkt zostaje pusty do decyzji. *(2026-12-19: Sonnet 5.5 3/3 we wszystkich; Haiku 5.5
      `zakres` 1/3, `dwie-sekcje` 0/3 po dwóch iteracjach — decyzja Łukasza: wynik z adnotacją
      przy modelu na liście, wpis w E10.)*
- [x] Para komenda → `record` w transkryptach serii „po” (ryzyko 11): każdy `record` poprzedza
      uruchomiona komenda z kodem wyjścia.
- [x] Dowód negatywny: `git diff` `session-context.js` i `relai-core/SKILL.md` zmienia tylko
      akapity E4 z tabeli plików wspólnych; zdanie o testach zastąpione, nie zdublowane (licznik
      wystąpień „uruchom testy” w wyjściu hooka = 0 po zmianie).
- [x] Przyrost budżetu startu: liczba bajtów przed i po z `startCostReport` i z wyjścia hooka,
      w granicy budżetu z `docs/USTAWIENIA.md` (wiersz „Budżet startu sesji”).
- [x] Aneks do D-25 w `docs/DECYZJE.md`; sześć odwołań do D-80 poprawionych (`grep -rn "D-80"
      adapters/claude-code/skills/relai-core` — zero trafień w sensie limitu pytań);
      `docs/ARTEFAKTY.md` z wersjami zmienionych artefaktów.
- [x] `node .claude/relai/tools/test-scope.js check` → kod 0.
- [x] `node core/tools/validate-adapters.js` → kod 0; `node adapters/codex/generate-skills.js
      --verify` → zgodne.
- [x] `node core/tools/release-check.js --szybko --tylko mapa`: `mapa` — 0 bez wiersza, 0 w dwóch;
      `diff` — żadnego nowego „nieznanego typu” poza zastanymi plikami `.obsidian/`.
- [x] Pełny zestaw jednostkowy, raz, przed commitem: komendy wszystkich sekcji z
      `test-scope.js plan --zamkniecie` zielone, liczby we wpisie. *(2026-12-19: 19 z 21 zielonych;
      security-audit 14/130 i film 4/37 czerwone już na `eef82f4` — decyzja Łukasza: zastane,
      E4 zamknięty, sprawy do ryzyk i „Czeka na człowieka”.)*
- [x] Wpis w `docs/DZIENNIK.md` dopisany na końcu sekcji „Wpisy”, z autorem w nagłówku;
      `docs/STATE.md` nadpisany.
- [x] Katalog roboczy `.claude/relai/work/TESTY_I_SPOJNOSC/E4/` przejrzany raportem
      (`node .claude/relai/tools/clean-work.js raport`) i skasowany po „tak”; liczby przed i po
      w sekcji „Zweryfikowane” wpisu. Artefakty poza tym katalogiem (`%TEMP%` — kopie fixtury,
      worktree serii bazowej) wypisane z nazwy razem z tym, co się z nimi stało.

## Na koniec (rytuał obowiązkowy — bez niego etap nie jest ukończony)

1. `docs/plany/TESTY_I_SPOJNOSC/STATUS.md`: E4 → ZREALIZOWANY (data), E5 → GOTOWY DO STARTU, linia
   w dzienniku wdrożenia; link do `PROMPT_ETAP_5.md` w kolumnie `Prompt` po kroku 5.
1a. Katalog roboczy `.claude/relai/work/TESTY_I_SPOJNOSC/E4/` — raport, „tak”, kasowanie; liczby
   przed i po do wpisu z kroku 2, artefakty spoza katalogu z nazwy.
2. `docs/DZIENNIK.md`: wpis wg szablonu (Zrobione / Zweryfikowane — jak dokładnie / Świadomie
   odłożone / Do zrobienia przez człowieka), na końcu sekcji „Wpisy”, podpis
   `Autor: RelAI (<model>) + Lukasz`. Przejrzyj tabelę ryzyk (ZT1, ZT2, TS12); lekcje z etapu →
   `docs/LEKCJE.md` i odświeżony indeks „Zasad aktywnych”.
3. Bramki manualne: nierozstrzygnięte pozycje „Do zrobienia przez człowieka” z wpisu → sekcja
   „Bramki manualne” `STATUS.md`, status `OTWARTA`; bramka z kroku ⚑ → `ROZSTRZYGNIĘTA`.
4. `docs/STATE.md` — „Co działa” i „Nad czym pracujemy teraz”; tabeli „Stan prac” w `CLAUDE.md`
   nie dotykasz.
5. **Wygeneruj `PROMPT_ETAP_5.md`** w tym folderze wg `SPEC_PROMPT_ETAPU.md`. E5 to hooki:
   piąty nawyk `bash-guard.js` (ostrzeżenie przed pełną komendą bez decyzji, logika w rdzeniu,
   testy obu gałęzi, wyłącznik, pomiar na żywo) i poprawka `doc-sync-reminder.js` (S4 — jedna lista
   metadanych narzędzi, testy obu gałęzi); z planu, sekcja 5 punkt 5, sekcja 6 (wiersz E5), tabela
   weryfikacji — wiersze 3c i 9; z realnego stanu repo po E4 i z lekcji tego etapu (także
   ostrzeżenie `^cd <ścieżka> &&` z L-0352/L-0354/L-0356, odłożone do aneksu E5).
6. Commit — propozycja, conventional message po angielsku.
