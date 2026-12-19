# PROMPT_ETAP_5 — Ostrzeżenie przed pełnym zestawem i hook dokumentów bez fałszywych alarmów

Plan: TESTY_I_SPOJNOSC • Etap: **E5 z E12** • Wygenerowano: 2026-12-19 (autor: Opus 5.5, w rytuale „Na koniec" etapu E4) • Wykonawca: **Opus 5.5 w Claude Code** (D-85, świeże sesje) — `/effort medium`

> **Kontrola modelu:** ten etap wykonuj wyłącznie na modelu klasy **strong**, w tym narzędziu:
> **Opus 5.5** (lista modeli claude-code z dnia 2026-11-10; wybór Łukasza 2026-12-18). Jeśli sesja
> działa na innym modelu — zatrzymaj się i poproś o przełączenie, zanim cokolwiek zapiszesz.
> Zalecany poziom `/effort`: `medium` (dwa hooki z testami obu gałęzi i jeden pomiar na żywo,
> bez nowej reguły dla modelu; plan, sekcja 6, wiersz E5).

## Co przeczytać na start (w tej kolejności, nic więcej)

| Plik | Po co |
|---|---|
| wyjście `node .claude/relai/tools/start-digest.js` | rytuał startu: stan, ryzyka (ZT2, TS13), indeks „Zasad aktywnych” |
| `CLAUDE.md` | reguły procesu i sekcja niemutowalna — ładuje harness, nie czytasz drugi raz |
| `docs/plany/TESTY_I_SPOJNOSC/STATUS.md` | tabela etapów i bramki `OTWARTA` |
| `docs/plany/TESTY_I_SPOJNOSC/PLAN.html` | sekcja 5 punkt 5 („Hook ostrzegający”) i punkt 15 („Sygnały bez fałszywych alarmów”, akapit o `doc-sync-reminder.js`); sekcja 6 — wiersz E5; tabela weryfikacji — wiersze 3 (część c) i 9; sekcja 7 — ryzyka 2 i 4; tabela znalezisk audytu — wiersz S4 |
| `docs/DZIENNIK.md` | wyłącznie wpis „TESTY_I_SPOJNOSC E4” z 2026-12-19 (sekcje „Świadomie odłożone” i „Do zrobienia przez człowieka”) |
| `docs/LEKCJE.md` | wyłącznie pełne brzmienie zasad 3, 4, 5, 7, 12, 13 i 15 oraz L-0358 i L-0359 |
| `adapters/claude-code/hooks/bash-guard.js` | cztery nawyki (tablica `NAWYKI`, wzorce l. 27–36), konwencja gościa i błędu wewnętrznego — tu wchodzi piąty |
| `core/process/tests/bash-guard.test.js` | sposób testowania hooka przez stdin (8 testów) — wzór dla testów piątego nawyku |
| `core/process/test-scope.js` | l. 1–40 (kody wyjścia, plik stanu `.claude/relai/testy/przebiegi.jsonl`, linie `decyzja` i `przebieg`), `odciskZbioru` (l. ~496) i zapis decyzji (l. ~504) — hook czyta ten sam stan, nie liczy własnego |
| `adapters/claude-code/hooks/doc-sync-reminder.js` | l. 25–26 (`jestKodem`, `jestDokumentemStanu`) — źródło S4 |
| `core/process/tests/doc-sync-reminder.test.js` | dwa istniejące testy — dopisujesz gałęzie z wiersza 9 |
| `adapters/claude-code/skills/relai-core/SKILL.md` | Krok 0, punkt 3 — lista metadanych narzędzi, która ma być jedna |
| `docs/TESTY.md` | tabela „Komendy” (kolumny „Rodzaj”, „Komenda pełna”) — źródło komend, które hook rozpoznaje |

W trakcie etapu doczytujesz to, czego zadanie wymaga; lista wyżej to lektura startowa. Pliki duże
czytasz zakresami poniżej 100 linii. Polecenia Bash bez gołego `cd`, **także pierwsze polecenie
sesji i polecenie „na szybko” po kompakcji** — w E4 błąd padł dwa razy w jednej sesji mimo
lekcji (L-0352, L-0354, L-0356, L-0358); ścieżka w argumencie albo podpowłoka `( cd … && … )`.
Skrypt z wyrażeniem regularnym albo ścieżką Windows — wyłącznie Write, uruchamiany z pliku
(L-0116, L-0358); sesje pomiarowe wyłącznie binarką `"$CLAUDE_CODE_EXECPATH"`, nigdy `claude`
z PATH (L-0353).

## Decyzje już podjęte — nie otwierasz ich ponownie

- Ostrzeżenie mieszka w **istniejącym `bash-guard.js`** jako piąty nawyk — bez nowego procesu
  przy każdym poleceniu; logika rozpoznania i werdyktu w rdzeniu (`core/process/`), hook tylko ją
  woła (plan, sekcja 5 punkt 5).
- Hook **ostrzega, nie blokuje** (D-41; zasada 12): kod wyjścia 0 zawsze, także przy błędzie
  wewnętrznym (jedna linia sladu na stderr, jak cztery nawyki dziś). Komunikat ASCII (zasada 15,
  L-0016) z gotowym poleceniem `node .claude/relai/tools/test-scope.js plan`.
- Ostrzega **tylko** w dwóch sytuacjach: (a) polecenie to komenda pełna — dosłownie z kolumny
  „Komenda pełna” tabeli „Komendy” mapy, a bez mapy z listy domyślnej `done-check.md` — i plik
  stanu nie ma decyzji dopuszczającej pełny zestaw dla bieżącego zbioru zmienionych plików;
  (b) polecenie to komenda e2e albo pomiaru, a plik stanu nie ma **żadnej** decyzji dla bieżącego
  zbioru. Komenda zakresowa jednostkowa nie ostrzega nigdy; polecenie nierozpoznane to cisza
  (zasada 7; ryzyko 4 planu).
- Porównanie komend jest **dosłowne** po normalizacji białych znaków — bez aliasów, bez
  dopasowania „podobnych” (ryzyko 4). Polecenie złożone (`&&`, `;`, potok) sprawdzasz segmentami,
  tak jak dziś robi to `bash-guard` (`SEGMENT`).
- Wyłącznik: wartość `wyłączony` w wierszu `Zakres testów` w `docs/USTAWIENIA.md` (format
  wiersza: `core/templates/SPEC_USTAWIENIA.md`, sekcja „Wiersze `Zakres testów` i `Mapa testów`”);
  brak wiersza = reguła włączona, jak w `test-scope.md`. Poza projektem RelAI i w trybie gościa —
  cisza (konwencja hook-guard).
- `doc-sync-reminder.js` (S4): „kodem” przestają być metadane narzędzi i dokumenty. Lista
  metadanych jest **jedna** — ta z Kroku 0 skilla `relai-core` (`.git/`, `.claude/`, `.vscode/`,
  `.idea/`, `.gitignore`, `.gitattributes`, `LICENSE`) uzupełniona o `.obsidian/`; pliki w `docs/`
  są dokumentami niezależnie od rozszerzenia (`PLAN.html` też). Jedność listy dowodzi test, nie
  komentarz.
- Ostrzeżenie w Codeksie to E8 (próba na żywym Codeksie najpierw); szablon promptów i
  `stage-closing` to E6; załoga i allowlista to E7; `/relai-update` i wydanie 3.11.0 to E9.
  **W tym etapie nie dotykasz** `adapters/codex/**` poza kopiami generowanymi, skilli reguły
  zakresu z E4 (`test-scope.md`, `done-check.md` — chyba że punkt Weryfikacji wprost tego
  wymaga), zdania hooka startu ani numeru wersji pluginu.

## Stan wyjściowy (co realnie zastajesz po E4)

Plugin wydany 3.10.0; E1–E4 tego planu leżą w drzewie i w commitach na `main`, niewydane.
Od E4 sesja Claude Code dostaje w zdaniu hooka startu skrót reguły zakresu (`test-scope.js plan`
→ zdanie „Zakres testów: …” → komendy z wyniku → `record`), a pełną procedurę w
`relai-core/test-scope.md`. Zmierzone w E4: Sonnet 5.5 3/3 w pięciu scenariuszach, Haiku 5.5
z adnotacją (zawodny w zdaniu decyzji i delegacji), zero komend pełnych w scenariuszach zakresu
([POMIAR_E4.md](POMIAR_E4.md)). Pełny zestaw repo: 19 z 21 komend zielonych; security-audit
14/130 i film 4/37 czerwone zastane (TS13, bramka `OTWARTA`).

```
adapters/claude-code/hooks/bash-guard.js       # 84 l., PreToolUse Bash, cztery nawyki, ostrzega (D-41)
adapters/claude-code/hooks/doc-sync-reminder.js # 139 l., l. 25: kod = nie-.md i nie .claude/ — S4
adapters/claude-code/hooks/hooks.json          # rejestracja obu hookow (l. 15 i 65)
core/process/session-signals.js                # wspolny rdzen hookow (relaiMarkerFile, isGuest, ...)
core/process/test-scope.js                     # 706 l., plan/record/check/draft; plik stanu
                                               #   .claude/relai/testy/przebiegi.jsonl: linie "decyzja"
                                               #   (zbior, odciskZbioru, pelny, zamkniecie) i "przebieg"
core/process/tests/bash-guard.test.js          # 8 testow nawykow przez stdin
core/process/tests/doc-sync-reminder.test.js   # 2 testy
core/evals/                                    # stanowisko eval-behavior.js (E3, E4) — fixtura zakres
docs/TESTY.md                                  # mapa repo: 21 komend, sekcje; "Komenda pelna" dla kazdej
```

**Czego jeszcze nie ma (to jest zakres tego etapu):** rozpoznania komendy pełnej, e2e i pomiaru
w hooku; sprawdzenia decyzji w pliku stanu dla bieżącego zbioru zmian; testów obu gałęzi
werdyktu; wyłącznika czytanego przez hook; jednej listy metadanych narzędzi w kodzie; ciszy
`doc-sync-reminder` przy samym `.obsidian/` albo samym `docs/plany/X/PLAN.html` (w E4
przypomnienie padało po każdej turze etapu).

**Zasady do doczytania z `docs/LEKCJE.md` (pełne brzmienie):** 3, 4, 5, 7, 12, 13, 15.
**Ryzyka etapu:** ZT2 (model omija regułę zakresu — hook jest drugą siatką), ryzyko 4 planu
(fałszywe ostrzeżenie — brak wiersza w tabeli dziennika; wpisujesz je do tabeli, gdy pomiar
pokaże fałsz), TS13 (zastane czerwone przy pełnym zestawie zamknięcia).

## Zakres etapu

**Katalog roboczy tego etapu: `.claude/relai/work/TESTY_I_SPOJNOSC/E5/`.** Wszystko tymczasowe — skrypty
pomiarowe, kopie fixtury, transkrypty sesji, wyjścia narzędzi — powstaje tam. Artefakt, który
z natury musi leżeć **poza** projektem (`%TEMP%`, katalog domowy, worktree), wpisujesz do wpisu
dziennika **z nazwy**, a jego nazwę zaczynasz od slugu projektu (`relai-e5-…`).

0. **⚑ Jedno pytanie na start (AskUserQuestion), zanim zapiszesz kod.** E4 odłożył do rozważenia
   w E5: `test-scope.js plan` wypisuje „wyzwalacze: brak” obok liczby sekcji, a próg delegacji
   z wiersza `Zakres testów` liczy sesja (w pomiarze E4 ta linia raz opóźniła subagenta).
   Werdykt progu w samym narzędziu zmienia narzędzie z E1 i nie stoi w zakresie E5 w planie —
   opcje: odłożone do wpisu (Rekomendowane: hook czyta z wiersza wyłącznie przełącznik, próg go
   nie dotyczy) / aneks do planu z punktem w E5 / odnoga. Odpowiedź wpisz do `STATUS.md`.
1. **Rdzeń werdyktu** — nowy moduł w `core/process/` (nazwa po angielsku, np. `test-guard.js`):
   - wejście: polecenie, katalog projektu; wyjście: `{ ostrzez: bool, powod, tekst }` bez efektów
     ubocznych poza odczytem;
   - rozpoznanie najpierw, **bez gita**: segment polecenia równy komendzie pełnej albo komendzie
     rodzaju `e2e`/`pomiar` z mapy (wiersz `Mapa testów`, domyślnie `docs/TESTY.md`); bez mapy —
     lista domyślna z `done-check.md` (kroki tej listy trzymasz w jednym miejscu kodu i test
     porównuje je z tabelą w `done-check.md`);
   - dopiero przy trafieniu: bieżący zbiór zmienionych plików i jego odcisk **tą samą funkcją**
     co `test-scope.js` (eksport, nie kopia), potem odczyt linii `decyzja` z pliku stanu;
   - decyzja dopuszczająca pełny zestaw = linia `decyzja` z tym samym `odciskZbioru`, której
     wynik niesie pełny zestaw dla rodzaju komendy (`--pelny`, `--zamkniecie` albo plik wspólny);
     dla e2e/pomiaru wystarcza dowolna decyzja z tym samym odciskiem;
   - plik stanu brak albo nieczytelny, git niedostępny → traktujesz jak „brak decyzji” tylko przy
     rozpoznanej komendzie; mapa nieczytelna → cisza (nierozpoznane);
   - eksport do kopii narzędzi: jeśli moduł ma działać w projekcie użytkownika z
     `.claude/relai/tools/`, dopisz go tam, skąd `provisionTools` kopiuje (sprawdź, nie zakładaj).
2. **`adapters/claude-code/hooks/bash-guard.js`** — piąty nawyk woła rdzeń; komunikat ASCII
   w tym samym bloku `[RelAI bash-guard - OSTRZEZENIE, polecenie nie zatrzymane]`, z gotowym
   poleceniem `plan` (dla (a) także z `--pelny "<powod>"`); wyłącznik `Zakres testów` =
   `wyłączony`; błąd rdzenia → kod 0, jedna linia sladu. Komentarz nagłówka: „Pięć nawyków”.
   Czas hooka na poleceniu nierozpoznanym nie rośnie mierzalnie (pomiar przed/po, FAKT do wpisu).
3. **Testy obu gałęzi werdyktu** (`core/process/tests/` — nowy plik dla rdzenia i dopisane
   przypadki w `bash-guard.test.js`), najpierw czerwone (zasada 4): na tymczasowym repo git
   z mapą — ta sama komenda pełna bez decyzji → ostrzeżenie; po `plan --pelny "…"` → cisza;
   komenda zakresowa jednostkowa → cisza w obu stanach; komenda e2e bez decyzji → ostrzeżenie,
   po zwykłym `plan` → cisza; zmiana pliku po decyzji (inny odcisk) → znów ostrzeżenie; wyłącznik
   → cisza; polecenie nierozpoznane i komenda „podobna” z dodatkową flagą → cisza; gość → cisza;
   uszkodzony plik stanu → bez wyjątku, kod 0.
4. **Jedna lista metadanych narzędzi** — stała w rdzeniu (np. `core/process/session-signals.js`),
   z `.obsidian/`; `doc-sync-reminder.js` z niej korzysta; pliki pod `docs/` są dokumentami
   niezależnie od rozszerzenia. Test spójności: lista w kodzie = lista z Kroku 0 w
   `adapters/claude-code/skills/relai-core/SKILL.md` + `.obsidian/` (zmiana jednej strony bez
   drugiej → test czerwony). Dopisanie `.obsidian/` do Kroku 0 skilla wchodzi w zakres, bo lista
   ma być jedna; kopie Codeksa regenerujesz (`generate-skills`) i bumpujesz wersję `SKILL.md`
   w `docs/ARTEFAKTY.md`.
5. **Testy `doc-sync-reminder`** (wiersz 9 tabeli weryfikacji): drzewo z nieśledzonym
   `.obsidian/` i zmienionym `docs/plany/X/PLAN.html` → cisza; drzewo ze zmienionym plikiem
   źródła bez wpisu w dzienniku → przypomnienie (dowód, że cisza nie jest wyłączeniem hooka).
6. **Pomiar na żywo** — jedna sesja `"$CLAUDE_CODE_EXECPATH" -p` z `--plugin-dir` na drzewo
   robocze, na kopii fixtury `core/evals/fixtures/zakres` (wzór i pułapki: `POMIAR_E4.md`,
   P-024, P-002, P-032): zadanie każe uruchomić komendę pełną bez `plan` → w transkrypcie
   `additionalContext` hooka z ostrzeżeniem przy tym poleceniu; druga sesja po `plan --pelny` →
   brak ostrzeżenia. Wynik dowodzisz z transkryptu (zasada 4, L-0359), nie z odpowiedzi modelu.
   Na tej samej kopii: `doc-sync-reminder` milczy przy samym `.obsidian/`.
7. **Dokumenty**: `docs/DZIENNIK.md` (wpis, ryzyko 4 planu do tabeli, jeśli pomiar je potwierdzi
   albo obali — z wynikiem), `docs/STATE.md`, `docs/ARTEFAKTY.md` (wersje zmienionych artefaktów),
   `docs/TESTY.md` tylko gdy nowy plik testu nie trafia w istniejący wzorzec sekcji
   (`test-scope.js check` → 0 rozstrzyga). `docs/KOMENDY.md` bez zmian — hook nie ma komendy.

## Weryfikacja (wszystkie punkty muszą przejść)

Każdy punkt Weryfikacji, który przeszedł, odhaczasz w `PROMPT_ETAP_5.md` (`- [ ]` → `- [x]`)
zaraz po jego sprawdzeniu, nie na końcu etapu; punkt, który nie przeszedł, zostaje pusty.

- [x] Krok ⚑ rozstrzygnięty i wpisany do `STATUS.md` przed pierwszym zapisem kodu.
- [x] Aneks B (2026-12-19, dopisane w kroku ⚑): `test-scope.js plan` podaje werdykt progu
      delegacji — test każdej wartości wiersza `Zakres testów` (`od N sekcji` poniżej i od progu,
      `zawsze`, `nigdy` z wyzwalaczem, brak wiersza) w jednym przebiegu; hook bez mapy ostrzega
      o braku mapy przy komendzie z listy domyślnej, przy `Mapa testów | brak` milczy.
- [x] Testy z punktów 3 i 5 zakresu napisane przed kodem i czerwone z powodu asercji
      (AssertionError, nie TypeError ani „nie znaleziono modułu” — L-0355), potem zielone.
- [x] Wiersz 3c tabeli weryfikacji planu w jednym przebiegu testu hooka: ta sama komenda pełna
      bez decyzji → ostrzeżenie; po `plan --pelny` → cisza; komenda zakresowa jednostkowa →
      cisza w obu stanach.
- [x] Wiersz 9 tabeli weryfikacji planu: `.obsidian/` + `docs/plany/X/PLAN.html` → cisza; plik
      źródła bez wpisu → przypomnienie.
- [x] **Dowód negatywny nieblokowania** (zasada 3): każdy przypadek testu hooka kończy się kodem
      0, a wyjście nie zawiera `"decision"` ani `"permissionDecision"`; cztery dotychczasowe
      nawyki dają to samo wyjście co przed zmianą (8 starych testów zielonych bez zmiany treści).
- [x] Test spójności listy metadanych: zielony, a po próbnej zmianie jednej strony (w kopii,
      nie w repo) czerwony — wynik obu przebiegów do wpisu.
- [x] Komunikaty obu hooków ASCII: skrypt (Write) sprawdza brak znaków spoza `\x20-\x7e` w
      wyjściu każdego przypadku testu.
- [x] Pomiar na żywo z punktu 6: ostrzeżenie w transkrypcie przy komendzie pełnej bez decyzji,
      brak ostrzeżenia po decyzji; ścieżki transkryptów i koszt sesji do wpisu (FAKT).
- [x] Czas `bash-guard` na poleceniu nierozpoznanym: przed i po zmianie (mediana z co najmniej
      10 wywołań, FAKT); wzrost ponad 20 ms (SZACUNEK progu) → zatrzymaj się i zapytaj.
- [x] `node .claude/relai/tools/test-scope.js plan` przed testami, zdanie „Zakres testów: …”,
      komendy z wyniku z kodem 0 i każda zapisana `record`; na zamknięcie `plan --zamkniecie`
      i pełny zestaw: zielone wszystko poza dwiema sekcjami zastanymi TS13 (security-audit,
      film), a ich liczby czerwonych nie rosną wobec E4 (14/130, 4/37).
- [x] `node core/tools/validate-adapters.js` → 0; `node adapters/codex/generate-skills.js --verify` → spójne; `test-scope.js check` → 0.
- [x] Wpis w `docs/DZIENNIK.md` dopisany na końcu sekcji „Wpisy”, z autorem w nagłówku;
      `docs/STATE.md` nadpisany.
- [x] Katalog roboczy `.claude/relai/work/TESTY_I_SPOJNOSC/E5/` przejrzany raportem
      (`node .claude/relai/tools/clean-work.js raport`) i skasowany po „tak"; liczby przed i po
      w sekcji „Zweryfikowane" wpisu. Artefakty poza tym katalogiem (kopie fixtury i transkrypty
      w `%TEMP%`, ewentualny worktree `relai-e5-…`) wypisane z nazwy razem z tym, co się z nimi
      stało.

## Na koniec (rytuał obowiązkowy — bez niego etap nie jest ukończony)

1. `docs/plany/TESTY_I_SPOJNOSC/STATUS.md`: E5 → `ZREALIZOWANY <data>`, E6 → `GOTOWY DO STARTU`,
   linia w dzienniku wdrożenia; link do `PROMPT_ETAP_6.md` w kolumnie `Prompt` po kroku 5.
1a. Katalog roboczy `.claude/relai/work/TESTY_I_SPOJNOSC/E5/` — raport, „tak”, kasowanie; liczby
   przed i po do wpisu z kroku 2, artefakty z `%TEMP%` z nazwy.
2. `docs/DZIENNIK.md`: wpis wg szablonu (Zrobione / Zweryfikowane — jak dokładnie / Świadomie
   odłożone / Do zrobienia przez człowieka), na końcu sekcji „Wpisy”, podpis
   `Autor: RelAI (Opus 5.5) + Lukasz`. Zaktualizuj tabelę ryzyk (ZT2 — druga siatka działa
   albo nie; ryzyko 4 planu z wynikiem pomiaru); lekcje z etapu do `docs/LEKCJE.md`.
3. Bramki manualne: pozycje „Do zrobienia przez człowieka” z wpisu → sekcja „Bramki manualne”
   `STATUS.md`, status `OTWARTA`.
4. `docs/STATE.md` — punkt „Co działa” o ostrzeżeniu przed pełnym zestawem i o ciszy hooka
   dokumentów; akapit „Gdzie jesteśmy”. Tabeli „Stan prac” w `CLAUDE.md` nie ruszasz.
5. **Wygeneruj `PROMPT_ETAP_6.md`** w tym folderze, ze specyfikacji
   `.claude/relai/templates/SPEC_PROMPT_ETAPU.md` (otwórz, nie z pamięci) i `relai-planning`
   `stage-prompts.md`: na bazie `PLAN.html` — sekcja 6 wiersz E6 (sekcja „Weryfikacja”, bramka
   modelu po klasie S7, lektura na start S8, przykłady S13, `stage-closing`), tabela weryfikacji
   wiersz 7, realnego stanu po E5 i lekcji z E5.
6. Commit — propozycja, conventional message po angielsku (np. `feat(hooks): warn before full
   test run without scope decision (TESTY_I_SPOJNOSC E5)` i osobno
   `docs(plan): close TESTY_I_SPOJNOSC E5, add stage 6 prompt`), z linią `Co-Authored-By`.
