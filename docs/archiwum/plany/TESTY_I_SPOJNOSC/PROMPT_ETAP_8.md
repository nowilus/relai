# PROMPT_ETAP_8 — Codex: reguła zakresu i pierwszeństwa w adapterze, próba hooka na żywo

Plan: TESTY_I_SPOJNOSC • Etap: **E8 z E12** • Wygenerowano: 2026-12-20 (autor: Opus 5.5, w rytuale „Na koniec" etapu E7) • Wykonawca: **Opus 5.5 w Claude Code** (D-85, świeże sesje) — `/effort medium`

> **Kontrola modelu:** ten etap wymaga modelu klasy **strong**; w tym narzędziu: **Opus 5.5** (lista
> modeli z dnia `2026-11-10`). Zanim cokolwiek zapiszesz, sprawdź klasę modelu tej sesji na liście
> `.claude/relai/MODELE-claude-code.md` (kolejność klas: `cheap` < `balanced` < `strong`). Model
> słabszej klasy → zatrzymaj się przed pierwszym zapisem i poproś użytkownika o przełączenie; ta sama
> albo wyższa klasa → pracuj i powiedz o różnicy jednym zdaniem; modelu nie ma na liście → napisz
> jego nazwę, wymaganą klasę i datę listy, bez blokady — decyzja należy do użytkownika. Zalecany
> poziom `/effort`: `medium` (plan, sekcja 6, wiersz E8: tekst adaptera i jeden hook, a decyzję
> o hooku rozstrzyga próba na żywo, nie rozumowanie).

## Co przeczytać na start (w tej kolejności)

| Plik | Po co |
|---|---|
| wyjście `node .claude/relai/tools/start-digest.js` | rytuał startu: stan, ryzyka (P2, ZT2, TS12, TS13), indeks „Zasad aktywnych” |
| `CLAUDE.md` | reguły procesu i sekcja niemutowalna — ładuje harness, nie czytasz drugi raz |
| `docs/plany/TESTY_I_SPOJNOSC/STATUS.md` | tabela etapów, bramki `OTWARTA` (alias `npm test` przeniesiony do E9 — w E8 bez zmian) |
| `docs/plany/TESTY_I_SPOJNOSC/PLAN.html` | sekcja 5 punkt 9 („Codex”), punkt 11 (gdzie mieszka reguła pierwszeństwa), sekcja 6 — wiersz E8; sekcja 7 — ryzyko 7; sekcja 9 — wiersz „Próba hooka w żywym Codeksie”; tabela weryfikacji — wiersz 6 (część E8). `PLAN.html` jest duży: wytnij tekst skryptem (Write) do katalogu roboczego i czytaj zakresami |
| `docs/DZIENNIK.md` | wyłącznie wpis „TESTY_I_SPOJNOSC E7” z 2026-12-20 (sekcje „Zweryfikowane” i „Świadomie odłożone”) |
| `docs/LEKCJE.md` | wyłącznie pełne brzmienie zasad 4, 5, 8, 12, 13 i 14 oraz L-0333, L-0364, L-0365, L-0366 |
| `adapters/codex/AGENTS.md` | 10 linii; router instrukcji Codeksa — tu wchodzą skrót reguły zakresu i reguła pierwszeństwa |
| `adapters/claude-code/hooks/session-context.js` | stała `PIERWSZENSTWO` (l. ~64–72) i zdanie o testach (l. ~252–277) — źródło brzmień, których Codex nie ma |
| `adapters/codex/hooks/session-context.js`, `hooks/hooks.json` | hook startu Codeksa (`SessionStart` z `additionalContext`) i lista zdarzeń (`PreToolUse` dziś tylko skaner sekretów) |
| `core/process/test-guard.js`, `adapters/claude-code/hooks/bash-guard.js` | ostrzeżenie przed pełnym zestawem bez decyzji (E5) — wzór dla ewentualnego hooka Codeksa |
| `adapters/codex/README.md` | sekcja o hookach (l. ~37–40) — tu trafia różnica, gdy próba wypadnie „nie dociera” |

W trakcie etapu doczytujesz to, czego zadanie wymaga; lista wyżej to lektura startowa. Pliki duże
czytasz zakresami poniżej 100 linii. Polecenia Bash bez gołego `cd`, także pierwsze polecenie sesji
i polecenie po kompakcji (L-0298, L-0358). **Każdy tekst z `\n`, wyrażeniem regularnym albo ścieżką
Windows — plik przez Write w katalogu etapu, uruchamiany z pliku, także jednorazowy odczyt; dopisanie
do testu — wyłącznie Edit** (L-0116, L-0360, L-0362). `record` tylko dla komendy sekcji z `plan`,
kod wyjścia z `$?` tego przebiegu (L-0364).

## Decyzje już podjęte — nie otwierasz ich ponownie

- **Codex dostaje te same zasady co Claude Code, inną drogą (plan, sekcja 5 punkt 9):** skille
  przechodzą generatorem (`generate-skills.js`), więc ich treść jest ta sama; skrót reguły zakresu
  testów i reguła pierwszeństwa (D-94, brzmienie z kroku ⚑ E3) wchodzą do `adapters/codex/AGENTS.md`.
- **Hook ostrzegający Codeksa powstaje tylko po próbie na żywo** (ryzyko 7, zasada 13): próba
  pokazuje, czy ostrzeżenie z `PreToolUse` dociera do modelu. „Nie dociera” → Codex zostaje przy
  regule i narzędziu, a różnica idzie do `adapters/codex/README.md` i do ryzyka P2. Próba jest
  **bramką manualną** (plan, sekcja 9): zaufanie hooka w przeglądzie hooków Codeksa robi człowiek.
- **Narzędzie zakresu w sandboxie Codeksa** odróżnia „git niedostępny” (kod 4) od „brak zmian”
  (plan, ryzyko 7); `test-scope.js` w E8 nie zmienia się, chyba że próba pokaże, że tego nie robi —
  wtedy sygnał odchylenia.
- **Hooki Claude Code** (`bash-guard`, `session-context`, `doc-sync-reminder`), `test-scope.js`,
  `test-guard.js`, `crew.js` i pliki agentów — bez zmian w E8 (E5 i E7 zamknięte). Bramka „alias
  `npm test`” należy do E9 (decyzja Łukasza, krok ⚑ E7).
- **Granica zakresu:** Cursor (`adapters/cursor/**`) bez zmian — poza planem. `/relai-update`,
  migracja, pilot w ExpensesManager i wydanie 3.11.0 — E9. Lista modeli i effort per model — E10.
  Raport kolizji — E11.

## Stan wyjściowy (co realnie zastajesz po E7)

Plugin wydany 3.10.0; E1–E7 tego planu leżą w commitach na `main`, niewydane. Od E7 załoga ma jedno
źródło ról w `crew.js` (krok 15 walidatora), TESTER-a z zakresem i allowlistę z `test-scope.js`.
Pełny zestaw po E7: 19/21 sekcji zielonych, czerwone tylko zastane TS13 (security-audit 14 porażek
w 7 nazwach, Film 4). Kopie w `.claude/relai/tools/` odświeża hook startu — zachowanie zmieniane
w etapie sprawdzasz rdzeniem (L-0361).

```
adapters/codex/AGENTS.md                 # 10 l.; router: pierwszenstwo polecenia uzytkownika nad
                                         #   skillem, sync dokumentow, sekrety; BEZ zdania o testach
                                         #   i BEZ reguly pierwszenstwa RelAI (D-94)
adapters/codex/hooks/session-context.js  # 72 l.; SessionStart z additionalContext (session-signals),
                                         #   bez zdania o testach i bez PIERWSZENSTWO
hooks/hooks.json                         # SessionStart, PreToolUse (secret-scanner), PostToolUse
                                         #   (lockfile-scan), SessionEnd — hooki pluginu Codeksa
adapters/codex/README.md                 # opis hookow (l. ~37-40)
adapters/codex/tests/*.test.js           # 6 plikow; sekcja mapy "Adapter Codex" (28 testow po E7)
adapters/claude-code/hooks/session-context.js  # zrodlo brzmien: PIERWSZENSTWO, zdanie o testach (E4)
core/process/test-guard.js               # logika ostrzezenia przed pelnym zestawem (E5)
```

**Rozbieżność planu z repozytorium (do kroku ⚑):** plan (sekcja 5 punkt 9 i punkt 11) mówi, że
„Codex nie ma zdania hooka”, więc reguły idą do `AGENTS.md`. Adapter ma jednak hook `SessionStart`
z `additionalContext` (`adapters/codex/hooks/session-context.js`), tylko bez zdania o testach i bez
reguły pierwszeństwa. Czy zdania mają stać w `AGENTS.md` (plan), w hooku startu Codeksa, czy
w obu — rozstrzyga człowiek; prompt planu nie zmienia (zasada 14).

**Czego jeszcze nie ma (to jest zakres tego etapu):** skrótu reguły zakresu i reguły pierwszeństwa
w adapterze Codeksa; zmierzonej odpowiedzi, czy ostrzeżenie `PreToolUse` dociera do modelu Codeksa;
hooka ostrzegającego Codeksa albo opisu jego braku w README i w P2; dowodu, że `test-scope.js` w
sandboxie Codeksa odróżnia brak gita od braku zmian.

**Zasady do doczytania z `docs/LEKCJE.md` (pełne brzmienie):** 4, 5, 8, 12, 13, 14.
**Ryzyka etapu:** ryzyko 7 planu (Codex: ostrzeżenie nie dociera, EPERM w sandboxie), P2, ZT2, TS12,
ryzyko 20 planu (dryf założeń między etapami).

## Zakres etapu

**Katalog roboczy tego etapu: `.claude/relai/work/TESTY_I_SPOJNOSC/E8/`.** Wszystko tymczasowe — skrypty
pomiarowe, kopie fixtury, transkrypty sesji, wyjścia narzędzi — powstaje tam. Artefakt, który
z natury musi leżeć **poza** projektem (`%TEMP%`, katalog domowy, worktree), wpisujesz do wpisu
dziennika **z nazwy**, a jego nazwę zaczynasz od slugu projektu (`relai-e8-…`).

0. **⚑ Pytania na start (jedno AskUserQuestion), zanim zmienisz pliki:** (a) gdzie stoją zdanie
   zakresu i reguła pierwszeństwa w Codeksie — `adapters/codex/AGENTS.md` (plan), hook
   `SessionStart` Codeksa, czy oba (rozbieżność opisana wyżej); (b) próba hooka w żywym Codeksie —
   kto ją wykonuje (człowiek w Codeksie według instrukcji z tego etapu albo sesja przez `codex exec`,
   jeśli to pokazuje to samo) i jaki limit sesji Codeksa. Odpowiedzi do `STATUS.md`.
1. **`adapters/codex/AGENTS.md`** (albo miejsce z kroku ⚑) — skrót reguły zakresu testów (to samo
   znaczenie co zdanie hooka Claude Code z E4: `test-scope.js plan` przed testami, zdanie „Zakres
   testów: …”, komendy z wyniku, `record` po każdej, pełny zestaw tylko przy pliku wspólnym, pliku
   poza mapą, zamknięciu etapu albo prośbie człowieka) i reguła pierwszeństwa (D-94) w brzmieniu
   po angielsku, jak reszta pliku; tekst w projekcie użytkownika powstaje przez `install.js`.
2. **Próba na żywo (bramka manualna, zasada 13):** sonda `PreToolUse` w kopii projektu poza
   `.claude/` — ostrzeżenie przy komendzie pełnej bez decyzji; odczyt, czy dotarło do modelu
   (transkrypt Codeksa albo odpowiedź modelu). Przy okazji: `test-scope.js plan` w sandboxie
   Codeksa — kod 4 przy niedostępnym gicie, nie „brak zmian”.
3. **Wynik „dociera”** → `adapters/codex/hooks/test-guard.js` (nazwa SZACUNEK) wołający
   `core/process/test-guard.js`, wpis w `hooks/hooks.json`, testy w `adapters/codex/tests/`.
   **Wynik „nie dociera”** → bez hooka; różnica w `adapters/codex/README.md` i aktualizacja P2
   w tabeli ryzyk.
4. **Testy** (najpierw czerwone z asercji, L-0355): obecność obu zdań w `AGENTS.md` produkowanym
   przez `install.js` (kontrola pozytywna) i brak starego brzmienia, jeśli coś zastępuje (dowód
   negatywny, zasada 3); przy hooku — obie gałęzie (bez decyzji ostrzeżenie, po `plan --pelny`
   cisza) w jednym przebiegu.
5. **Kopie i dokumenty:** `node adapters/codex/generate-skills.js` i `--verify`; `docs/ARTEFAKTY.md`
   (wersja `AGENTS.md` adaptera, jeśli jest w rejestrze); `docs/TESTY.md` tylko gdy `check` ≠ 0;
   `docs/DZIENNIK.md`, `docs/STATE.md`; wynik próby w `PROBA_E8.md` w folderze planu.

## Weryfikacja (wszystkie punkty muszą przejść)

Każdy punkt Weryfikacji, który przeszedł, odhaczasz w `PROMPT_ETAP_8.md` (`- [ ]` → `- [x]`)
zaraz po jego sprawdzeniu, nie na końcu etapu; punkt, który nie przeszedł, zostaje pusty.

- [x] Krok ⚑ rozstrzygnięty i wpisany do `STATUS.md` przed pierwszą zmianą pliku.
- [x] Testy z punktu 4 zakresu napisane przed zmianą i czerwone z asercji (AssertionError, nie błąd
      ładowania), potem zielone; stare testy adaptera bez zmiany treści albo każda zmiana nazwana.
- [x] `AGENTS.md` wygenerowany przez `install.js` na kopii projektu w `%TEMP%` (`relai-e8-…`)
      zawiera zdanie zakresu i regułę pierwszeństwa (kontrola pozytywna na wyniku instalatora, nie
      na pliku źródłowym).
- [x] Próba na żywym Codeksie wykonana i zapisana w `PROBA_E8.md`: wersja Codeksa (FAKT), werdykt
      „dociera / nie dociera” z dowodem z transkryptu, kod `test-scope.js plan` w sandboxie.
- [x] Wynik próby zrealizowany: hook z testami obu gałęzi **albo** różnica w `adapters/codex/README.md`
      i zaktualizowany wiersz P2 w tabeli ryzyk.
- [x] Testy: jednostkowe sekcji „Adapter Codex” i zależnej „Spójność adapterów” z `test-scope.js plan`
      (zdanie „Zakres testów: …” przed pierwszą komendą, ocena wpływu zgodnie z werdyktem
      `Delegacja:`, każdy przebieg z `record` — tylko komenda sekcji, kod z `$?`).
- [x] `node core/tools/validate-adapters.js` → 0; `node adapters/codex/generate-skills.js --verify`
      → spójne; `test-scope.js check` → 0.
- [x] Wpis w `docs/DZIENNIK.md` dopisany na końcu sekcji „Wpisy”, z autorem w nagłówku;
      `docs/STATE.md` nadpisany.
- [x] Pełny zestaw jednostkowy raz, przed commitem: `test-scope.js plan --zamkniecie`, komendy
      z wyniku z `record`; zielone wszystko poza dwiema sekcjami zastanymi TS13, a ich listy nazw
      porażek bez nowych pozycji wobec E7 (security-audit 7 nazw / 14 porażek, Film 4) — „przed”
      tą samą komendą na worktree HEAD w tym samym przebiegu.
- [x] Katalog roboczy `.claude/relai/work/TESTY_I_SPOJNOSC/E8/` przejrzany raportem
      (`node .claude/relai/tools/clean-work.js raport`) i skasowany po „tak"; liczby przed i po
      w sekcji „Zweryfikowane" wpisu. Artefakty poza tym katalogiem (kopie projektu w `%TEMP%`,
      sesje Codeksa, worktree `relai-e8-…`) wypisane z nazwy razem z tym, co się z nimi stało.

## Na koniec (rytuał obowiązkowy — bez niego etap nie jest ukończony)

1. `docs/plany/TESTY_I_SPOJNOSC/STATUS.md`: E8 → `ZREALIZOWANY <data>`, E9 → `GOTOWY DO STARTU`,
   linia w dzienniku wdrożenia; link do `PROMPT_ETAP_9.md` w kolumnie `Prompt` po kroku 5.
1a. Katalog roboczy `.claude/relai/work/TESTY_I_SPOJNOSC/E8/` — raport, „tak”, kasowanie; liczby
   przed i po do wpisu z kroku 2, artefakty z `%TEMP%` z nazwy.
2. `docs/DZIENNIK.md`: wpis wg szablonu (Zrobione / Zweryfikowane — jak dokładnie / Świadomie
   odłożone / Do zrobienia przez człowieka), na końcu sekcji „Wpisy”, podpis
   `Autor: RelAI (Opus 5.5) + Lukasz`; przed wpisem `test-scope.js check` i streszczenie przebiegów
   `record` w „Zweryfikowane” (`stage-closing.md`). Zaktualizuj tabelę ryzyk (P2 i ryzyko 7 — wynik
   próby); lekcje z etapu do `docs/LEKCJE.md`.
3. Bramki manualne: pozycje „Do zrobienia przez człowieka” z wpisu → sekcja „Bramki manualne”
   `STATUS.md`, status `OTWARTA`.
4. `docs/STATE.md` — punkt „Co działa” o Codeksie z regułą zakresu i pierwszeństwa; akapit „Gdzie
   jesteśmy”. Tabeli „Stan prac” w `CLAUDE.md` nie ruszasz.
5. **Wygeneruj `PROMPT_ETAP_9.md`** w tym folderze, ze specyfikacji
   `core/templates/SPEC_PROMPT_ETAPU.md` (otwórz, nie z pamięci; kopia w `.claude/relai/templates/`
   jest wersją wydaną) i `relai-planning` `stage-prompts.md`: na bazie `PLAN.html` — sekcja 5
   punkt 10 (migracja), sekcja 6 wiersz E9 (pilot w ExpensesManager jako bramka manualna, wydanie
   3.11.0), bramki z `STATUS.md` przypisane do E9 (alias `npm test`, zastane czerwone testy TS13),
   realnego stanu po E8 i lekcji z E8; model wykonawczy z `STATUS.md`.
6. Commit — propozycja, conventional message po angielsku (np. `feat(codex): scoped test rule and
   precedence in the Codex adapter (TESTY_I_SPOJNOSC E8)` i osobno
   `docs(plan): close TESTY_I_SPOJNOSC E8, add stage 9 prompt`), z linią `Co-Authored-By`.
