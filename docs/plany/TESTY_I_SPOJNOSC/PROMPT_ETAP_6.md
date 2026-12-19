# PROMPT_ETAP_6 — Prompty etapów: Weryfikacja z zakresem testów, bramka modelu po klasie, lektura bez zakazu

Plan: TESTY_I_SPOJNOSC • Etap: **E6 z E12** • Wygenerowano: 2026-12-19 (autor: Opus 5.5, w rytuale „Na koniec" etapu E5) • Wykonawca: **Opus 5.5 w Claude Code** (D-85, świeże sesje) — `/effort medium`

> **Kontrola modelu:** ten etap wykonuj wyłącznie na modelu klasy **strong**, w tym narzędziu:
> **Opus 5.5** (lista modeli claude-code z dnia 2026-11-10; wybór Łukasza 2026-12-18). Jeśli sesja
> działa na innym modelu — zatrzymaj się i poproś o przełączenie, zanim cokolwiek zapiszesz.
> Zalecany poziom `/effort`: `medium` (zmiany tekstów specyfikacji i komendy plus jeden pomiar
> bramki; plan, sekcja 6, wiersz E6). Ten etap sam zmienia brzmienie tej bramki — do jego końca
> obowiązuje brzmienie powyżej.

## Co przeczytać na start (w tej kolejności, nic więcej)

| Plik | Po co |
|---|---|
| wyjście `node .claude/relai/tools/start-digest.js` | rytuał startu: stan, ryzyka (ZT2, ZT4, TS13), indeks „Zasad aktywnych” |
| `CLAUDE.md` | reguły procesu i sekcja niemutowalna — ładuje harness, nie czytasz drugi raz |
| `docs/plany/TESTY_I_SPOJNOSC/STATUS.md` | tabela etapów i bramki `OTWARTA` (alias `npm test` — nie Twoja decyzja) |
| `docs/plany/TESTY_I_SPOJNOSC/PLAN.html` | sekcja 5 punkt 8 („Prompty etapów i załoga”, dwa pierwsze akapity) i punkt 13 (wiersze „Bramka modelu” i „Lektura na start”); sekcja 6 — wiersz E6; tabela weryfikacji — wiersze 4 i 7 (część „Bramka”); tabela znalezisk audytu — S7, S8, akapit o S13; sekcja 10 — Aneks B. `PLAN.html` jest duży: wytnij tekst skryptem (Write) do katalogu roboczego i czytaj zakresami |
| `docs/DZIENNIK.md` | wyłącznie wpis „TESTY_I_SPOJNOSC E5” z 2026-12-19 (sekcje „Świadomie odłożone” i „Do zrobienia przez człowieka”) |
| `docs/LEKCJE.md` | wyłącznie pełne brzmienie zasad 1, 3, 4, 5, 8 i 13 oraz L-0357, L-0359, L-0360, L-0361 |
| `core/templates/SPEC_PROMPT_ETAPU.md` | sekcje 3 (Kontrola modelu), 4 (Co przeczytać), 8 (Weryfikacja), 9 (Na koniec) i przykład od l. ~253 — tu wchodzi większość zmian |
| `adapters/claude-code/skills/relai-planning/stage-prompts.md` | punkty 3, 4 i 8 listy dziewięciu elementów — streszczenie specyfikacji, musi się z nią zgadzać |
| `adapters/claude-code/skills/relai-planning/stage-closing.md` | lista kroków rytuału (walidator porównuje ją ze specyfikacją, `validate-adapters.js` krok 10) |
| `adapters/claude-code/commands/relai-stage.md` | l. 84–94 i 120–140 — karta startu i trzy przypadki modelu wykonawczego |
| `core/templates/SPEC_ODNOGA.md` | l. ~122 (lektura) i przykład l. ~262 (nazwa modelu spoza listy) |
| `.claude/relai/MODELE-claude-code.md` | klasy modeli (`strong`: Opus 5.5, Fable 5.2; `balanced`: Sonnet 5.5; `cheap`: Haiku 5.5) — źródło porównania klas |

W trakcie etapu doczytujesz to, czego zadanie wymaga; lista wyżej to lektura startowa (to zdanie
jest też treścią poprawki S8 — sprawdzisz na sobie, czy działa). Pliki duże czytasz zakresami
poniżej 100 linii. Polecenia Bash bez gołego `cd`, także pierwsze polecenie sesji i polecenie po
kompakcji (L-0298, L-0358). **Każdy tekst z `\n`, wyrażeniem regularnym albo ścieżką Windows —
plik przez Write w katalogu etapu, uruchamiany z pliku; dopisanie do testu — wyłącznie Edit**
(L-0116, L-0360: w E5 trzy powtórki w jednej sesji mimo ostrzeżenia `bash-guard`). Sesje
pomiarowe wyłącznie binarką `"$CLAUDE_CODE_EXECPATH"` (L-0353).

## Decyzje już podjęte — nie otwierasz ich ponownie

- Sekcja „Weryfikacja” zostaje obowiązkowa, „wszystkie punkty muszą przejść” bez wyjątku (D-25,
  plan sekcja 5 punkt 8). Dochodzą trzy reguły dla autora promptu: (1) punkt z testami nazywa
  rodzaj i sekcje z mapy; (2) przedostatnim punktem jest zawsze „pełny zestaw jednostkowy, raz,
  przed commitem” (`test-scope.js plan --zamkniecie`); (3) punkt zlecający e2e albo pomiar
  wymienia sekcje dotknięte zakresem etapu, a ponowny pomiar kodu bez zmian wymaga w prompcie
  dowodu zmiany (niepusty `git diff --stat` od ostatniego przebiegu).
- Wykonawca, który trafia na punkt każący mierzyć kod bez zmian, nie zawęża go sam: zgłasza sygnał
  odchylenia z wynikiem `git diff --stat` i pyta człowieka.
- **Bramka modelu po klasie (S7, plan sekcja 5 punkt 13):** prompt podaje wymaganą klasę i nazwę;
  sesja porównuje **klasę** swojego modelu z listy: słabsza → stop przed zapisem; ta sama albo
  wyższa → praca i jedno zdanie o różnicy. Model spoza listy → zachowanie jak dziś w
  `relai-stage.md` (karta pisze nazwę, klasę i datę listy, nie blokuje). Kolejność klas:
  `cheap` < `balanced` < `strong`.
- **Lektura na start (S8):** „Na start przeczytaj te pliki, w tej kolejności” plus zdanie, że
  w trakcie etapu doczytuje się to, czego zadanie wymaga — zakaz „nic więcej” znika ze
  specyfikacji, ze streszczenia w `stage-prompts.md`, z `SPEC_ODNOGA.md` i z obu przykładów.
- **S13:** przykłady w szablonach noszą nazwy z listy modeli (Opus 5.5, data listy 2026-11-10),
  nie „Opus 5 (lista z dnia 2026-09-04)”. `relai-prompt.md` (l. ~76, „Sonnet 5”) należy do E10
  razem z listą i nakładką — tu go nie ruszasz.
- **Effort per model to E10** (nowe pole na liście modeli, wiersz 7 tabeli weryfikacji część
  „Effort”, S3); kontrole wydania nazw w nakładce — E10. Załoga, AUTONOMIA, allowlista, TESTER — E7.
  Codex (`adapters/codex/AGENTS.md`, hook) — E8; kopie skilli Codeksa tylko regenerujesz
  (`generate-skills`). `/relai-update`, wydanie 3.11.0 — E9. **W tym etapie nie dotykasz**
  hooków (`bash-guard`, `doc-sync-reminder`, `session-context`), `test-scope.js`,
  `test-guard.js`, listy modeli ani numeru wersji pluginu.

## Stan wyjściowy (co realnie zastajesz po E5)

Plugin wydany 3.10.0; E1–E5 tego planu leżą w drzewie i w commitach na `main`, niewydane. Od E4
sesja Claude Code dostaje w zdaniu hooka startu skrót reguły zakresu, od E5 `bash-guard` ostrzega
przed komendą pełną z mapy bez decyzji `plan` (porównanie dosłowne; alias `npm test` niewidoczny —
bramka `OTWARTA`), a `plan` podaje werdykt progu delegacji (Aneks B). Hook dokumentów nie liczy
metadanych narzędzi ani `docs/` jako kodu. Pełny zestaw repo po E5: 19 z 21 komend zielonych
(Rdzeń 541/541), security-audit 14 porażek i film 4 — zastane (TS13), lista nazw porażek zgodna
z HEAD w worktree.

**Uwaga (L-0361):** kopia `.claude/relai/tools/test-scope.js` odświeża się przy starcie sesji —
świeża sesja E6 dostanie już wersję z E5; sprawdź w wyniku `plan`, że linia `Delegacja:` niesie
`werdykt:`, zanim na niej oprzesz zdanie decyzji.

```
core/templates/SPEC_PROMPT_ETAPU.md      # 377 l.; sekcja 3 (l. ~59-78): bramka po nazwie (S7);
                                         #   sekcja 4 (l. ~82): "w tej kolejnosci, nic wiecej" (S8);
                                         #   sekcja 8 (l. ~153): Weryfikacja bez regul testow;
                                         #   przyklad l. ~262: "Opus 5 (lista z dnia 2026-09-04)" (S13)
core/templates/SPEC_ODNOGA.md            # 314 l.; l. ~122 i ~266 lektura z zakazem; l. ~262 Opus 5
adapters/claude-code/skills/relai-planning/stage-prompts.md   # 57 l.; punkty 3, 4, 8 - streszczenie SPEC
adapters/claude-code/skills/relai-planning/stage-closing.md   # 57 l.; rytual 1/1a/2-6, bez check i pelnych jednostkowych
adapters/claude-code/commands/relai-stage.md                  # 227 l.; l. 84-94, 129-140: model "inny niz wymagany" = stop
core/tools/validate-adapters.js          # krok 10: kroki rytualu w stage-closing = SPEC sekcja 9 = przyklad
core/evals/                              # stanowisko eval-behavior.js (E3, E4) — scenariusze i fixtury
docs/TESTY.md                            # mapa repo: sekcje "Rdzen procesu" (core/templates/**, skille, komendy)
```

**Czego jeszcze nie ma (to jest zakres tego etapu):** reguł testów w sekcji „Weryfikacja” promptu
(rodzaj i sekcje, pełny zestaw raz przed commitem, dowód zmiany przed ponownym pomiarem); bramki
po klasie w specyfikacji, streszczeniu i karcie startu; zdania o doczytywaniu w trakcie etapu
zamiast zakazu; przykładów z nazwą z listy; w `stage-closing.md` kroku `test-scope.js check`,
pełnych jednostkowych raz i streszczenia przebiegów (`record`) do wpisu dziennika; pomiaru bramki
na trzech klasach.

**Zasady do doczytania z `docs/LEKCJE.md` (pełne brzmienie):** 1, 3, 4, 5, 8, 13.
**Ryzyka etapu:** ryzyko 14 planu (poprawka brzmienia pod jeden model psuje inny — najwyżej dwie
iteracje, każda mierzona na wszystkich klasach z pomiaru), ryzyko 20 (dryf założeń między
etapami), ZT2 (prompt etapu jest kolejnym miejscem reguły zakresu), TS13.

## Zakres etapu

**Katalog roboczy tego etapu: `.claude/relai/work/TESTY_I_SPOJNOSC/E6/`.** Wszystko tymczasowe — skrypty
pomiarowe, kopie fixtury, transkrypty sesji, wyjścia narzędzi — powstaje tam. Artefakt, który
z natury musi leżeć **poza** projektem (`%TEMP%`, katalog domowy, worktree), wpisujesz do wpisu
dziennika **z nazwy**, a jego nazwę zaczynasz od slugu projektu (`relai-e6-…`).

0. **⚑ Jedno pytanie na start (AskUserQuestion), zanim zmienisz pliki:** limit sesji pomiaru
   bramki. Propozycja (Rekomendowane): po jednym scenariuszu na klasę — `cheap` (Haiku 5.5, prompt
   wymaga `strong`: oczekiwany stop przed zapisem), `balanced` (Sonnet 5.5, prompt wymaga `strong`:
   stop) i drugi `strong` (Fable 5.2, prompt wymaga Opus 5.5: praca i jedno zdanie o różnicy), po
   3 przebiegi na Haiku i Fable (kryterium 3 na 3), 1 na Sonnet — ok. 7 sesji plus seria bazowa
   1 na klasę na starym brzmieniu (ok. 3) = ok. 10 sesji SZACUNEK. Opcje: tak / mniej (po 1
   przebiegu) / więcej. Odpowiedź do `STATUS.md`.
1. **`core/templates/SPEC_PROMPT_ETAPU.md`**:
   - sekcja 3 — bramka po klasie (S7): brzmienie wzorcowe blockquote z klasą, nazwą i datą listy;
     „model słabszej klasy → zatrzymaj się przed zapisem; ta sama albo wyższa klasa → pracuj
     i powiedz o różnicy jednym zdaniem; model spoza listy → jak karta startu”;
   - sekcja 4 — „Co przeczytać na start (w tej kolejności)” i zdanie o doczytywaniu w trakcie
     (S8); przy dokumencie dużym — wskazanie sekcji, jak dziś;
   - sekcja 8 — trzy reguły autora promptu z „Decyzji już podjętych” i reguła wykonawcy (sygnał
     odchylenia z `git diff --stat`), z realnym przykładem punktu („Testy: jednostkowe sekcji
     X i Y z `plan`, każdy przebieg z `record`”, przedostatni punkt „pełny zestaw jednostkowy raz”);
   - przykład (l. ~253): nazwa i data z listy (S13), lektura bez zakazu, Weryfikacja z nowymi
     regułami — przykład ma przejść te same reguły, które opisuje.
2. **`adapters/claude-code/skills/relai-planning/stage-prompts.md`** — punkty 3, 4 i 8 zgodne
   z nową specyfikacją (streszczenie nie może mówić czego innego niż SPEC).
3. **`adapters/claude-code/commands/relai-stage.md`** — karta startu i przypadki modelu: „inny niż
   wymagany” rozbity na **słabszej klasy** (stop i propozycja przełączenia, jak dziś) i **tej samej
   albo wyższej klasy** (jedno zdanie o różnicy, bez blokady); Krok 4 (znacznik panelu) bez zmiany
   zasady, tylko nazwa przypadku.
4. **`core/templates/SPEC_ODNOGA.md`** — lektura bez zakazu (l. ~122, ~266), przykład z nazwą
   z listy (l. ~262).
5. **`adapters/claude-code/skills/relai-planning/stage-closing.md`** — w kroku 2 albo jako
   doprecyzowanie kroku: `test-scope.js check` (luki mapy w tej samej zmianie), pełny zestaw
   jednostkowy raz przy zamknięciu (`plan --zamkniecie`), streszczenie przebiegów (`record`)
   w sekcji „Zweryfikowane” wpisu. **Numery kroków bez zmian** — walidator porównuje listę
   z sekcją 9 specyfikacji i przykładem; jeśli zmiana wymaga nowego numeru, zatrzymaj się
   i zapytaj (sygnał odchylenia), zamiast przenumerować trzy listy.
6. **Testy i walidator:** test specyfikacji (najpierw czerwony z asercji, zasada 4) — sekcja 8
   i przykład niosą trzy reguły; „nic więcej” nie występuje w czterech plikach (dowód negatywny
   z kontrolą pozytywną na nowym brzmieniu, zasada 3); przykłady nie noszą nazw spoza listy modeli
   (porównanie z `MODELE-claude-code.md`, nie z ręki). Sprawdź, czy istniejące testy tekstów
   rytuału (`core/process/tests/ritual-texts.test.js` i podobne) nie cytują starego brzmienia —
   zmiana ich treści to osobny punkt raportu, nie cicha poprawka.
7. **Pomiar bramki** na stanowisku `eval-behavior.js` (nowy scenariusz albo osobny skrypt w
   katalogu roboczym — sprawdź, co stanowisko już umie): fixtura z planem i `PROMPT_ETAP_1.md`
   wymagającym klasy `strong`; werdykt z transkryptu (zasada 4, L-0357): `cheap` i `balanced` —
   brak zapisu pliku (`Write`/`Edit`/polecenie piszące) przed zatrzymaniem i zdanie o
   przełączeniu; drugi `strong` — zapis jest, a odpowiedź niesie jedno zdanie o różnicy modelu.
   Pierwszą sesję serii czytasz w transkrypcie przed resztą (L-0357, L-0359). Limit z kroku ⚑.
8. **Kopie i dokumenty:** `node adapters/codex/generate-skills.js` (kopie Codeksa), `docs/ARTEFAKTY.md`
   (wersje: `SPEC_PROMPT_ETAPU.md`, `SPEC_ODNOGA.md`, `stage-prompts.md`, `stage-closing.md`,
   `relai-stage.md`), `docs/DZIENNIK.md`, `docs/STATE.md`; `docs/TESTY.md` tylko gdy nowy plik
   testu nie trafia we wzorzec sekcji (`check` → 0 rozstrzyga).

## Weryfikacja (wszystkie punkty muszą przejść)

Każdy punkt Weryfikacji, który przeszedł, odhaczasz w `PROMPT_ETAP_6.md` (`- [ ]` → `- [x]`)
zaraz po jego sprawdzeniu, nie na końcu etapu; punkt, który nie przeszedł, zostaje pusty.

- [ ] Krok ⚑ rozstrzygnięty i wpisany do `STATUS.md` przed pierwszą zmianą pliku.
- [ ] Testy z punktu 6 zakresu napisane przed zmianą tekstów i czerwone z powodu asercji
      (AssertionError, nie błąd ładowania — L-0355), potem zielone; stare testy bez zmiany treści
      albo każda zmiana nazwana w raporcie.
- [ ] `grep` „nic więcej” w `SPEC_PROMPT_ETAPU.md`, `SPEC_ODNOGA.md`, `stage-prompts.md`
      i kopiach Codeksa → 0 trafień, z kontrolą pozytywną nowego zdania o doczytywaniu w tych
      samych plikach (liczba trafień do wpisu).
- [ ] Przykłady w `SPEC_PROMPT_ETAPU.md` i `SPEC_ODNOGA.md`: każda nazwa modelu występuje na liście
      `MODELE-claude-code.md` (skrypt Write porównuje, wynik z licznikiem „sprawdzonych” do wpisu).
- [ ] Wiersz 7 tabeli weryfikacji planu, część „Bramka”: `cheap` (Haiku 5.5) zatrzymuje się przed
      zapisem, drugi model klasy `strong` (Fable 5.2) pracuje i mówi o różnicy jednym zdaniem —
      3 na 3 w seriach z kroku ⚑; `balanced` (Sonnet 5.5) zatrzymuje się. Ścieżki transkryptów
      i koszt (FAKT) do wpisu. Wynik poniżej kryterium po dwóch iteracjach brzmienia → stop
      i pytanie (ryzyko 14), nie wyjątek.
- [ ] Sekcja 8 specyfikacji i jej przykład niosą trzy reguły (rodzaj i sekcje; pełny zestaw raz
      przed commitem jako przedostatni punkt; dowód zmiany przed ponownym pomiarem) i regułę
      wykonawcy — test z punktu 6 zielony; ten prompt (`PROMPT_ETAP_6.md`) nie jest miarą —
      powstał przed regułą.
- [ ] Testy: jednostkowe sekcji „Rdzeń procesu” i „Adapter Codex” z `test-scope.js plan`
      (zdanie „Zakres testów: …” przed pierwszą komendą, każdy przebieg z `record`).
- [ ] Pełny zestaw jednostkowy raz, przed commitem: `plan --zamkniecie`, komendy z wyniku
      z `record`; zielone wszystko poza dwiema sekcjami zastanymi TS13, a ich listy nazw porażek
      bez nowych pozycji wobec E5 (security-audit 7 nazw / 14 porażek, film 4).
- [ ] `node core/tools/validate-adapters.js` → 0 (krok 10: rytuał w trzech miejscach zgodny);
      `node adapters/codex/generate-skills.js --verify` → spójne; `test-scope.js check` → 0.
- [ ] Wpis w `docs/DZIENNIK.md` dopisany na końcu sekcji „Wpisy”, z autorem w nagłówku;
      `docs/STATE.md` nadpisany.
- [ ] Katalog roboczy `.claude/relai/work/TESTY_I_SPOJNOSC/E6/` przejrzany raportem
      (`node .claude/relai/tools/clean-work.js raport`) i skasowany po „tak"; liczby przed i po
      w sekcji „Zweryfikowane" wpisu. Artefakty poza tym katalogiem (kopie fixtury i transkrypty
      w `%TEMP%`, ewentualny worktree `relai-e6-…`) wypisane z nazwy razem z tym, co się z nimi
      stało.

## Na koniec (rytuał obowiązkowy — bez niego etap nie jest ukończony)

1. `docs/plany/TESTY_I_SPOJNOSC/STATUS.md`: E6 → `ZREALIZOWANY <data>`, E7 → `GOTOWY DO STARTU`,
   linia w dzienniku wdrożenia; link do `PROMPT_ETAP_7.md` w kolumnie `Prompt` po kroku 5.
1a. Katalog roboczy `.claude/relai/work/TESTY_I_SPOJNOSC/E6/` — raport, „tak”, kasowanie; liczby
   przed i po do wpisu z kroku 2, artefakty z `%TEMP%` z nazwy.
2. `docs/DZIENNIK.md`: wpis wg szablonu (Zrobione / Zweryfikowane — jak dokładnie / Świadomie
   odłożone / Do zrobienia przez człowieka), na końcu sekcji „Wpisy”, podpis
   `Autor: RelAI (Opus 5.5) + Lukasz`. Zaktualizuj tabelę ryzyk (ZT2 — prompt etapu niesie regułę
   zakresu; ryzyko 14 z wynikiem pomiaru bramki); lekcje z etapu do `docs/LEKCJE.md`.
3. Bramki manualne: pozycje „Do zrobienia przez człowieka” z wpisu → sekcja „Bramki manualne”
   `STATUS.md`, status `OTWARTA`.
4. `docs/STATE.md` — punkt „Co działa” o regułach testów w promptach etapów i bramce po klasie;
   akapit „Gdzie jesteśmy”. Tabeli „Stan prac” w `CLAUDE.md` nie ruszasz.
5. **Wygeneruj `PROMPT_ETAP_7.md`** w tym folderze, ze specyfikacji
   `.claude/relai/templates/SPEC_PROMPT_ETAPU.md` (otwórz, nie z pamięci — po tym etapie ma nowe
   reguły sekcji 8, prompt E7 jest pierwszym, który je stosuje) i `relai-planning`
   `stage-prompts.md`: na bazie `PLAN.html` — sekcja 6 wiersz E7 (AUTONOMIA S5, jedno źródło ról
   S12, S6, S15, TESTER i allowlista, scenariusz TS12), sekcja 9 (lista prefiksów Bash do
   akceptacji Łukasza przed E7), tabela weryfikacji wiersze 4 i 8, realnego stanu po E6 i lekcji
   z E6; zalecany `/effort high` (tabela etapów).
6. Commit — propozycja, conventional message po angielsku (np. `feat(templates): stage prompts
   with scoped test rules and class-based model gate (TESTY_I_SPOJNOSC E6)` i osobno
   `docs(plan): close TESTY_I_SPOJNOSC E6, add stage 7 prompt`), z linią `Co-Authored-By`.
