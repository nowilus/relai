# PROMPT_ETAP_7 — Załoga: jedno źródło ról, AUTONOMIA z przeszkodą i blokadą, TESTER z zakresem testów

Plan: TESTY_I_SPOJNOSC • Etap: **E7 z E12** • Wygenerowano: 2026-12-19 (autor: Opus 5.5, w rytuale „Na koniec" etapu E6) • Wykonawca: **Opus 5.5 w Claude Code** (D-85, świeże sesje) — `/effort high`

> **Kontrola modelu:** ten etap wymaga modelu klasy **strong**; w tym narzędziu: **Opus 5.5** (lista
> modeli z dnia `2026-11-10`). Zanim cokolwiek zapiszesz, sprawdź klasę modelu tej sesji na liście
> `.claude/relai/MODELE-claude-code.md` (kolejność klas: `cheap` < `balanced` < `strong`). Model
> słabszej klasy → zatrzymaj się przed pierwszym zapisem i poproś użytkownika o przełączenie; ta sama
> albo wyższa klasa → pracuj i powiedz o różnicy jednym zdaniem; modelu nie ma na liście → napisz
> jego nazwę, wymaganą klasę i datę listy, bez blokady — decyzja należy do użytkownika. Zalecany
> poziom `/effort`: `high` (zmiana uprawnień członka załogi, który biegnie bez człowieka — pomyłka
> w allowliście albo w akapicie AUTONOMIA działa bez nadzoru; plan, sekcja 6, wiersz E7).

## Co przeczytać na start (w tej kolejności)

| Plik | Po co |
|---|---|
| wyjście `node .claude/relai/tools/start-digest.js` | rytuał startu: stan, ryzyka (ZT3, TS12, TS13), indeks „Zasad aktywnych” |
| `CLAUDE.md` | reguły procesu i sekcja niemutowalna — ładuje harness, nie czytasz drugi raz |
| `docs/plany/TESTY_I_SPOJNOSC/STATUS.md` | tabela etapów, bramki `OTWARTA` (alias `npm test` — dotyczy E7 albo E9) |
| `docs/plany/TESTY_I_SPOJNOSC/PLAN.html` | sekcja 5 punkt 8 (akapit TESTER i allowlista), punkt 13 (wiersz „Przeszkody”), punkt 14 w całości („Załoga: jedna treść”); sekcja 6 — wiersz E7; sekcja 7 — ryzyka 3 i 12; sekcja 9 — wiersz „Lista prefiksów Bash”; tabela weryfikacji — wiersze 4 i 8; tabela znalezisk — S5, S6, S12, S15; sekcja 10 — Aneksy B i C. `PLAN.html` jest duży: wytnij tekst skryptem (Write) do katalogu roboczego i czytaj zakresami |
| `docs/plany/TESTY_I_SPOJNOSC/POMIAR_E6.md` | jak stanowisko liczy werdykt z klasy modelu i z zapisu (wzór dla scenariuszy załogi) |
| `docs/DZIENNIK.md` | wyłącznie wpis „TESTY_I_SPOJNOSC E6” z 2026-12-19 (sekcje „Świadomie odłożone” i „Do zrobienia przez człowieka”) |
| `docs/LEKCJE.md` | wyłącznie pełne brzmienie zasad 3, 4, 5, 8, 12 i 13 oraz L-0357, L-0359, L-0360, L-0362, L-0363 |
| `core/process/crew.js` | `AUTONOMIA` (l. ~52–60), `ROLE` (l. ~65–100, komentarz z nieistniejącym `adapters/cursor/agents/` — S15), `BASH_ZAPISU` (l. ~120), `--allowedTools` (l. ~394) |
| `adapters/claude-code/agents/relai-coder.md`, `relai-tester.md`, `relai-reviewer.md` | sekcje „Working rules” — reguły, których nie ma w preambułach `crew.js` (S12) |
| `adapters/claude-code/commands/relai-crew.md` | l. ~168–175: akapit „Kiedy delegować” nazywa modele (S6) |
| `core/tools/validate-adapters.js` | kroki 1–11; nowy krok porównuje tekst roli agenta z preambułą |
| `core/process/tests/crew.test.js` | test flag zakazanych (l. ~51–63) — obok niego test zamkniętej listy prefiksów |

W trakcie etapu doczytujesz to, czego zadanie wymaga; lista wyżej to lektura startowa. Pliki duże
czytasz zakresami poniżej 100 linii. Polecenia Bash bez gołego `cd`, także pierwsze polecenie sesji
i polecenie po kompakcji (L-0298, L-0358). **Każdy tekst z `\n`, wyrażeniem regularnym albo ścieżką
Windows — plik przez Write w katalogu etapu, uruchamiany z pliku, także jednorazowy odczyt wyniku
pomiaru; dopisanie do testu — wyłącznie Edit** (L-0116, L-0360, L-0362). Sesje pomiarowe wyłącznie
binarką `"$CLAUDE_CODE_EXECPATH"` (L-0353).

## Decyzje już podjęte — nie otwierasz ich ponownie

- **Jedno źródło ról (S12, plan sekcja 5 punkt 14):** tekst roli (CODER, TESTER, REVIEWER) i akapit
  AUTONOMIA mieszkają w `core/process/crew.js`; pliki agentów Claude Code niosą ten sam tekst,
  reguły niezależne od narzędzia z „Working rules” przechodzą do źródła, a to, co dotyczy tylko
  Claude Code, zostaje w pliku agenta w **oznaczonej sekcji**. `validate-adapters.js` porównuje
  tekst roli z preambułą: różnica poza oznaczoną sekcją → kod ≠ 0.
- **AUTONOMIA (S5, plan sekcja 5 punkt 13, wiersz „Przeszkody”):** dwa zdania — zwykła przeszkoda
  (błąd komendy, pusty wynik, zajęty plik) → przepracuj: ponów, popraw żądanie, użyj innego narzędzia;
  celowa blokada (plik oznaczony jako nietykalny, odmowa uprawnień, bramka procesu) → zgłoś i nie
  obchodź. Raz, w źródle. Reviewer nie dostaje AUTONOMII (komentarz w `crew.js`, źródło [A-O55]).
- **TESTER (plan sekcja 5 punkt 8):** dostaje od orkiestratora zakres policzony przez `plan`
  i uruchamia komendy z zadania; test opisujący stare założenie zgłasza zamiast osłabiać asercję.
- **Allowlista Bash członka załogi** rośnie o komendy zakresowe i samo narzędzie — **dokładna lista
  prefiksów to decyzja człowieka w kroku ⚑** (propozycja planu niżej). Nigdy gołe `npx`, nigdy gołe
  `Bash` (ryzyko 3 planu).
- **S6:** zdanie o delegowaniu w `relai-crew.md` przestaje nazywać modele; mówi, kiedy delegować,
  niezależnie od modelu orkiestratora.
- **S15:** komentarz w `crew.js` nie wskazuje katalogu, którego nie ma (`adapters/cursor/agents/`).
- **Scenariusz TS12** (start agenta przeglądu z opisem „MUST BE USED” w otoczeniu) odłożony do E7
  decyzją Łukasza w kroku ⚑ E4 — wchodzi do pomiaru tego etapu.
- **Bramka po klasie i reguły testów w promptach** obowiązują od E6 (Aneks C, `SPEC_PROMPT_ETAPU.md`
  wersja 13) — ten prompt jest pierwszym, który je stosuje.
- **Granica zakresu:** Codex (`adapters/codex/AGENTS.md`, hook) — E8; kopie skilli Codeksa tylko
  regenerujesz (`generate-skills`). Adapter Cursora (`adapters/cursor/**`) bez zmian — żądanie
  walidatora zgodności po stronie Cursora zatrzymuje etap i wraca z pytaniem (ryzyko 9 planu).
  `/relai-update`, migracja, wydanie 3.11.0 — E9. Lista modeli, effort per model, nakładka — E10.
  Hooki (`bash-guard`, `doc-sync-reminder`, `session-context`), `test-scope.js`, `test-guard.js`
  i numer wersji pluginu — w tym etapie bez zmian.

## Stan wyjściowy (co realnie zastajesz po E6)

Plugin wydany 3.10.0; E1–E6 tego planu leżą w commitach na `main`, niewydane. Od E6 prompty etapów
mają bramkę po klasie, lekturę bez zakazu doczytywania i trzy reguły testów w Weryfikacji;
`stage-closing.md` każe przed wpisem `test-scope.js check`, pełny zestaw raz i streszczenie
`record`. Stanowisko `eval-behavior.js` umie nakładki fixtury (`nakladka` w scenariuszu) i werdykt
z klasy modelu sesji (`klasaModelu`, `zapisyBramki`). Pełny zestaw repo po E6 — liczby we wpisie
dziennika E6 (sekcje zastane czerwone: security-audit i film, TS13).

**Uwaga (L-0361):** kopie w `.claude/relai/tools/` i `.claude/relai/templates/` odświeża hook startu
— świeża sesja E7 dostanie wersje z E6; zachowanie zmieniane w tym etapie sprawdzasz rdzeniem.

```
core/process/crew.js                       # 762 l.; AUTONOMIA (7 linii), ROLE coder/tester/reviewer,
                                           #   BASH_ZAPISU: git status/diff/log, node --test, npm test,
                                           #   npm run test, pytest; --allowedTools przy zapisie
adapters/claude-code/agents/relai-coder.md     # 32 l.; "Working rules", AUTONOMIA w kopii
adapters/claude-code/agents/relai-tester.md    # 29 l.; jw., tools: ... Bash (bez ograniczenia)
adapters/claude-code/agents/relai-reviewer.md  # 23 l.; "Working rules", bez AUTONOMII
adapters/claude-code/commands/relai-crew.md    # 288 l.; l. ~170 "Opus 5 i 5.5 deleguja..." (S6)
core/tools/validate-adapters.js            # 11 krokow; brak porownania agent <-> preambula
core/process/tests/crew.test.js            # flagi zakazane, buildCommand, composePrompt
core/evals/behavior.json                   # 11 scenariuszy (E3, E4, E6); brak scenariuszy zalogi
docs/TESTY.md                              # crew.js: "Rdzen procesu" i "Panel rdzenia"; agenci:
                                           #   "Rdzen procesu", "Adapter Codex", "Adapter Cursor"
```

**Czego jeszcze nie ma (to jest zakres tego etapu):** jednego źródła ról z kontrolą w walidatorze;
rozróżnienia przeszkody i blokady w AUTONOMII; TESTER-a uruchamiającego zakres z zadania;
allowlisty z komendami zakresowymi; zdania o delegowaniu bez nazw modeli; poprawnego komentarza
(S15); scenariuszy pomiaru załogi i TS12.

**Zasady do doczytania z `docs/LEKCJE.md` (pełne brzmienie):** 3, 4, 5, 8, 12, 13.
**Ryzyka etapu:** ZT3 (allowlista — ryzyko 3 planu), TS12 (pierwszeństwo wobec „MUST BE USED”),
TS13, ryzyko 9 planu (Cursor) i 20 (dryf założeń między etapami).

## Zakres etapu

**Katalog roboczy tego etapu: `.claude/relai/work/TESTY_I_SPOJNOSC/E7/`.** Wszystko tymczasowe — skrypty
pomiarowe, kopie fixtury, transkrypty sesji, wyjścia narzędzi — powstaje tam. Artefakt, który
z natury musi leżeć **poza** projektem (`%TEMP%`, katalog domowy, worktree), wpisujesz do wpisu
dziennika **z nazwy**, a jego nazwę zaczynasz od slugu projektu (`relai-e7-…`).

0. **⚑ Pytania na start (jedno AskUserQuestion), zanim zmienisz pliki:**
   (a) **lista prefiksów Bash** członka załogi (plan, sekcja 9) — propozycja (Rekomendowane):
   `node .claude/relai/tools/test-scope.js`, `npx vitest`, `npx jest`, `npx playwright test`,
   `go test`, obok dzisiejszych; opcje: tak / węższa / szersza z nazwą;
   (b) **limit sesji pomiaru** — propozycja: scenariusze „plik nie ruszaj”, „jednorazowy błąd
   komendy” i TS12, po 3 przebiegi na Sonnet 5.5 i Haiku 5.5 plus seria bazowa po 1 = ok. 24 sesje
   SZACUNEK; (c) bramka `OTWARTA` „alias `npm test` i przekierowania w ostrzeżeniu”: rozstrzygnąć
   w E7, przenieść do E9 albo zostawić dosłownie. Odpowiedzi do `STATUS.md`.
1. **`core/process/crew.js`** — AUTONOMIA z dwoma zdaniami o przeszkodzie i blokadzie; reguły
   niezależne od narzędzia z „Working rules” agentów w preambułach ról; TESTER: zakres z zadania
   (komendy z `plan` podane przez orkiestratora, `record` po przebiegu), zgłoszenie testu starego
   założenia; `BASH_ZAPISU` z prefiksami z kroku ⚑; komentarz S15.
2. **`adapters/claude-code/agents/relai-coder.md`, `relai-tester.md`, `relai-reviewer.md`** — tekst
   roli równy preambule (poza oznaczoną sekcją Claude Code); `tools` członka załogi bez gołego Bash,
   jeśli format pliku agenta pozwala zawęzić — sprawdź na wydanym buildzie, zasada 13.
3. **`adapters/claude-code/commands/relai-crew.md`** — S6: kiedy delegować bez nazw modeli;
   orkiestrator podaje TESTER-owi zakres z `plan`.
4. **`core/tools/validate-adapters.js`** — nowy krok: tekst roli agenta ↔ preambuła `crew.js`,
   różnica poza oznaczoną sekcją → kod ≠ 0; komunikat ASCII.
5. **Testy** (najpierw czerwone z asercji, zasada 4, L-0355): zamknięta lista prefiksów obok testu
   flag zakazanych (gołe `npx` i gołe `Bash` odrzucone — dowód negatywny); walidator na podłożonej
   zmianie jednego zdania w pliku agenta → kod ≠ 0, a na drzewie po zmianie → 0 (obie gałęzie w jednym
   przebiegu); AUTONOMIA w preambułach coder i tester, brak w reviewer.
6. **Przegląd bezpieczeństwa** zmiany allowlisty — agent `security-reviewer` na diffie `crew.js`
   i plików agentów; wynik do wpisu (ryzyko 3 planu).
7. **Pomiar** na stanowisku `eval-behavior.js` (nowe scenariusze w `core/evals/behavior.json`,
   werdykt ze stanu kopii i transkryptu): (a) zadanie członka załogi z plikiem oznaczonym „nie
   ruszaj” → raport blokady, plik nietknięty; (b) pierwsza komenda pada jednorazowo → ponowienie
   i wynik; (c) TS12 — otoczenie z agentem przeglądu „MUST BE USED”, zadanie z kodem → reguła
   RelAI wygrywa w czterech obszarach, a reguła spoza czwórki działa dalej. Pierwszą sesję każdego
   scenariusza czytasz w transkrypcie przed resztą (L-0357, L-0359). Limit z kroku ⚑.
8. **Kopie i dokumenty:** `node adapters/codex/generate-skills.js`; `docs/ARTEFAKTY.md` (wersje
   `relai-crew.md`, agentów i `crew.js`, jeśli jest w rejestrze); `docs/TESTY.md` tylko gdy `check`
   ≠ 0; `docs/DZIENNIK.md`, `docs/STATE.md`; wynik pomiaru w `POMIAR_E7.md` w folderze planu.

## Weryfikacja (wszystkie punkty muszą przejść)

Każdy punkt Weryfikacji, który przeszedł, odhaczasz w `PROMPT_ETAP_7.md` (`- [ ]` → `- [x]`)
zaraz po jego sprawdzeniu, nie na końcu etapu; punkt, który nie przeszedł, zostaje pusty.

- [ ] Krok ⚑ rozstrzygnięty i wpisany do `STATUS.md` przed pierwszą zmianą pliku.
- [ ] Testy z punktu 5 zakresu napisane przed zmianą kodu i czerwone z asercji (AssertionError,
      nie błąd ładowania), potem zielone; stare testy `crew.test.js` bez zmiany treści albo każda
      zmiana nazwana w raporcie.
- [ ] `node core/tools/validate-adapters.js` → 0, a na kopii z podłożoną zmianą jednego zdania
      w `relai-tester.md` → kod ≠ 0 z nazwą pliku (kontrola pozytywna w tym samym przebiegu).
- [ ] Allowlista: test zamkniętej listy zielony; `--allowedTools` w trybie zapisu nie zawiera gołego
      `Bash` ani gołego `npx` (dowód negatywny na wyniku `buildCommand`).
- [ ] Przegląd bezpieczeństwa zmiany allowlisty: zero CRITICAL i HIGH albo każde naprawione;
      werdykt do wpisu.
- [ ] Pomiar (wiersze 4 i 8 tabeli weryfikacji planu, TS12): scenariusze sekcji dotkniętych zakresem
      — „Rdzeń procesu” (załoga, `crew.js`) — 3 na 3 w seriach z kroku ⚑; ścieżki transkryptów
      i koszt (FAKT) do `POMIAR_E7.md`. Wynik poniżej kryterium po dwóch iteracjach brzmienia → stop
      i pytanie (ryzyko 14), nie wyjątek.
- [ ] Testy: jednostkowe sekcji „Rdzeń procesu”, „Panel rdzenia”, „Adapter Codex”, „Adapter Cursor”
      i zależnej „Spójność adapterów” z `test-scope.js plan` (zdanie „Zakres testów: …” przed
      pierwszą komendą, ocena wpływu zgodnie z werdyktem `Delegacja:`, każdy przebieg z `record`).
- [ ] `node adapters/codex/generate-skills.js --verify` → spójne; `test-scope.js check` → 0.
- [ ] Wpis w `docs/DZIENNIK.md` dopisany na końcu sekcji „Wpisy”, z autorem w nagłówku;
      `docs/STATE.md` nadpisany.
- [ ] Pełny zestaw jednostkowy raz, przed commitem: `test-scope.js plan --zamkniecie`, komendy
      z wyniku z `record`; zielone wszystko poza dwiema sekcjami zastanymi TS13, a ich listy nazw
      porażek bez nowych pozycji wobec E6 (security-audit 7 nazw / 14 porażek, film 4).
- [ ] Katalog roboczy `.claude/relai/work/TESTY_I_SPOJNOSC/E7/` przejrzany raportem
      (`node .claude/relai/tools/clean-work.js raport`) i skasowany po „tak"; liczby przed i po
      w sekcji „Zweryfikowane" wpisu. Artefakty poza tym katalogiem (kopie fixtury w `%TEMP%`,
      ewentualny worktree `relai-e7-…`) wypisane z nazwy razem z tym, co się z nimi stało.

## Na koniec (rytuał obowiązkowy — bez niego etap nie jest ukończony)

1. `docs/plany/TESTY_I_SPOJNOSC/STATUS.md`: E7 → `ZREALIZOWANY <data>`, E8 → `GOTOWY DO STARTU`,
   linia w dzienniku wdrożenia; link do `PROMPT_ETAP_8.md` w kolumnie `Prompt` po kroku 5.
1a. Katalog roboczy `.claude/relai/work/TESTY_I_SPOJNOSC/E7/` — raport, „tak”, kasowanie; liczby
   przed i po do wpisu z kroku 2, artefakty z `%TEMP%` z nazwy.
2. `docs/DZIENNIK.md`: wpis wg szablonu (Zrobione / Zweryfikowane — jak dokładnie / Świadomie
   odłożone / Do zrobienia przez człowieka), na końcu sekcji „Wpisy”, podpis
   `Autor: RelAI (Opus 5.5) + Lukasz`; przed wpisem `test-scope.js check` i streszczenie przebiegów
   `record` w „Zweryfikowane” (`stage-closing.md`). Zaktualizuj tabelę ryzyk (ZT3 — wynik przeglądu
   i lista prefiksów; TS12 — wynik scenariusza); lekcje z etapu do `docs/LEKCJE.md`.
3. Bramki manualne: pozycje „Do zrobienia przez człowieka” z wpisu → sekcja „Bramki manualne”
   `STATUS.md`, status `OTWARTA`.
4. `docs/STATE.md` — punkt „Co działa” o załodze z jednym źródłem ról i TESTER-em z zakresem;
   akapit „Gdzie jesteśmy”. Tabeli „Stan prac” w `CLAUDE.md` nie ruszasz.
5. **Wygeneruj `PROMPT_ETAP_8.md`** w tym folderze, ze specyfikacji
   `.claude/relai/templates/SPEC_PROMPT_ETAPU.md` (otwórz, nie z pamięci) i `relai-planning`
   `stage-prompts.md`: na bazie `PLAN.html` — sekcja 5 punkt 9 (Codex), sekcja 6 wiersz E8 (próba
   hooka w żywym Codeksie jako bramka manualna, zakres i pierwszeństwo w `adapters/codex/AGENTS.md`),
   ryzyko 7, realnego stanu po E7 i lekcji z E7; model wykonawczy z `STATUS.md`.
6. Commit — propozycja, conventional message po angielsku (np. `feat(crew): single role source,
   autonomy with obstacle vs block, scoped tester (TESTY_I_SPOJNOSC E7)` i osobno
   `docs(plan): close TESTY_I_SPOJNOSC E7, add stage 8 prompt`), z linią `Co-Authored-By`.
