# PROMPT_ETAP_14 — Pomiar zachowań na Opus 5.6 i Sonnet 5.6 oraz przydział modeli subagentom

Plan: TESTY_I_SPOJNOSC • Etap: **E14 z E14** (trzeci w kolejności po E9: E13 → E10 → E14 → E11 → E12; po nim zostają E11 i E12) • Wygenerowano: 2026-12-22 (autor: Opus 5.6, w rytuale „Na koniec" etapu E10) • Wykonawca: **Opus 5.6 w Claude Code** (D-85, świeże sesje) — `/effort high`

> **Kontrola modelu:** ten etap wymaga modelu klasy **strong**; w tym narzędziu: **Opus 5.6** (lista
> modeli z dnia `2026-12-22`). Zanim cokolwiek zapiszesz, sprawdź klasę modelu tej sesji na liście
> `.claude/relai/MODELE-claude-code.md` (kolejność klas: `cheap` < `balanced` < `strong`). Model
> słabszej klasy → zatrzymaj się przed pierwszym zapisem i poproś użytkownika o przełączenie; ta sama
> albo wyższa klasa → pracuj i powiedz o różnicy jednym zdaniem; modelu nie ma na liście → napisz
> jego nazwę, wymaganą klasę i datę listy, bez blokady — decyzja należy do użytkownika. Zalecany
> poziom `/effort`: `high` (Aneks D, wiersz E14: czytanie transkryptów i rozróżnienie wady instrumentu
> od zachowania modelu; punkt startowy z listy to `medium`).

## Co przeczytać na start (w tej kolejności)

| Plik | Po co |
|---|---|
| wyjście `node .claude/relai/tools/start-digest.js` | rytuał startu: stan po E10, ryzyka, indeks „Zasad aktywnych” |
| `CLAUDE.md` | reguły procesu i sekcja niemutowalna — ładuje harness, nie czytasz drugi raz |
| `docs/plany/TESTY_I_SPOJNOSC/STATUS.md` | tabela etapów (E10 ma być `ZREALIZOWANY`), bramka ⚑ E4 punkt (b) o modelu subagenta oceny wpływu, bramka ⚑ E3 z limitem sesji |
| `docs/plany/TESTY_I_SPOJNOSC/PLAN.html` | Aneks D (`id="aneks-d"`): punkt 1 wiersze M5 i M6, punkt 2 wiersze z „E14”, punkt 3 (przydział), punkt 4 wiersz E14, punkty 5–7. Plik duży: Grep po kotwicy, odczyt zakresami do 100 linii |
| `docs/DECYZJE.md` | wyłącznie wpis D-95 |
| `docs/DZIENNIK.md` | wyłącznie wpis „TESTY_I_SPOJNOSC E10” (sekcje „Zweryfikowane” i „Świadomie odłożone”) |
| `docs/LEKCJE.md` | pełne brzmienie zasad 4, 5, 8, 13 i 14 oraz L-0357, L-0359, L-0363, L-0367, L-0379 |
| `docs/plany/TESTY_I_SPOJNOSC/POMIAR_E4.md`, `POMIAR_E7.md` | układ raportu pomiaru i wyniki na 5.5, z którymi zestawisz 5.6 |
| `core/tools/eval-behavior.js`, `core/evals/behavior.json` | 618 l.; nagłówek pliku ze składnią (nie `--help`, L-0374) i czternaście scenariuszy |
| `adapters/claude-code/commands/relai-crew.md` | 297 l.; pytanie 1 wywiadu (l. ok. 105) i tabela delegacji (l. ok. 194) |
| `adapters/claude-code/agents/*.md` | cztery pliki; frontmatter bez pól `model` i `effort` |
| `core/process/crew.js` | 842 l.; jedyne źródło ról, sekcja raportu CODER-a i TESTER-a |
| `adapters/claude-code/skills/relai-core/test-scope.md` | l. 34–49: kto robi ocenę wpływu i co dostaje w prompcie |

W trakcie etapu doczytujesz to, czego zadanie wymaga; lista wyżej to lektura startowa. Polecenia Bash
bez gołego `cd` (L-0370). Dokument `.md` zmieniasz wyłącznie Edit/Write (L-0371). Tekst z `\n`,
wyrażeniem regularnym albo ścieżką Windows — plik przez Write w katalogu etapu. `record` tylko po
komendzie z wyniku `plan`, z kodem z `$?` tego przebiegu (L-0364, L-0375).

## Decyzje już podjęte — nie otwierasz ich ponownie

- **Najpierw seria bazowa na niezmienionych tekstach** (Aneks D, punkty 2 i 6). Tekst hooka, skilla
  albo roli zmienia się wyłącznie tam, gdzie pomiar pokazał problem, i ma obok scenariusz przed i po.
- **Skala** (Aneks D, punkt 4): 13 scenariuszy bez `bramka-stara`, po 1 przebiegu na model; scenariusz,
  który padł, dostaje 3 przebiegi. `zakres` i `dwie-sekcje` na modelu docelowym od razu po 3. Szacunek
  aneksu: 26–45 sesji, paczki po ok. 8 z przerwą przy progu limitu z `docs/USTAWIENIA.md`, wyłącznie na
  subskrypcji.
- **Kryterium odbioru:** Opus 5.6 i Sonnet 5.6 (D-90). Haiku 5.5 i Fable 5.2 nie są mierzone ponownie.
- **Przydział modeli — D-95:** orkiestrator i recenzent — klasa `strong`; koder, tester, optymalizator
  promptów i ocena wpływu testów — klasa `balanced`, effort `medium`. Wywiad `/relai-crew`, wiersz
  `Model optymalizatora` i polecenie człowieka mają pierwszeństwo.
- **Ocena wpływu przechodzi na klasę `balanced` tylko wtedy**, gdy `dwie-sekcje` na Sonnet 5.6 da 3 na 3.
- **W tekstach stoi klasa albo alias, nigdy numer wersji** (Aneks D, punkt 3).
- **Gotowego tekstu dostawcy o ostrożności nie wklejasz z góry** (Aneks D, punkt 2); zachowanie „ostrzeżenie
  jak zakaz” jest punktem obserwacji.
- **Granica zakresu:** lista modeli, nakładka, próg wieku i kontrole wydania są zamknięte w E10;
  `env-collisions.js` i sygnał „styl skrótowy” — E11; wydanie 3.12.0 i test skoku — E12. E14 **nie wydaje**
  niczego. Codex nie ma tych subagentów i zostaje bez zmian poza kopiami z generatora. Cursor bez zmian.

## Stan wyjściowy (co realnie zastajesz po E10)

RelAI **3.11.1** wydany 2026-12-22; zmiany E10 są w repozytorium, niewydane (wydanie w E12). Zainstalowany
plugin ma jeszcze listę bez pola effort, więc sesja pomiaru ładuje drzewo robocze przez `--plugin-dir`.

Co dał E10: lista modeli z polem `effort` (Fable 5.2 `high`, pozostałe `medium`) i datą `checked-date`;
próg wieku listy 30 dni; nakładka Claude z regułami dla modeli 5.6; kontrole wydania `nakladka-nazwy`
i `modele-wiek`.

```
core/tools/eval-behavior.js                        # 618 l.; --model przyjmuje pełne ID, wynik zapisuje kod, koszt i tury
core/evals/behavior.json                           # 14 scenariuszy, w tym bramka-stara (poza serią)
adapters/claude-code/agents/relai-coder.md         # 41 l.; bez pól model i effort (M5)
adapters/claude-code/agents/relai-tester.md        # 46 l.; jw.
adapters/claude-code/agents/relai-reviewer.md      # 23 l.; jw.
adapters/claude-code/agents/relai-prompt-optimizer.md  # 138 l.; jw.
adapters/claude-code/commands/relai-crew.md        # 297 l.; rekomendacja ról bez przydziału z D-95
adapters/claude-code/skills/relai-core/test-scope.md   # 131 l.; „typ ogólny, model sesji — decyzja z kroku E4”
core/process/crew.js                               # 842 l.; źródło ról, walidator porównuje je z plikami agentów
docs/USTAWIENIA.md                                 # wiersz „Model optymalizatora”: Sonnet 5.5, lista z 2026-11-10
```

**Binarka:** aplikacja desktop niosła 2026-12-22 Claude Code 2.1.353, w którym alias `opus` dawał jeszcze
5.5, a `claude` z PATH to 2.1.354. Pomiar idzie na pełnym ID (`claude-opus-5-6`, `claude-sonnet-5-6`)
i sprawdza model w zdarzeniu `init`; binarkę wskazuje zmienna `RELAI_CLAUDE`.

**Obserwacja z E10 do rozstrzygnięcia:** `test-scope.md` każe wkleić subagentowi pełny `git diff`. W E10
diff miał 164 KB i nie dało się go wkleić, więc subagent dostał go jako plik do odczytu w całości.
Zmiana tego zdania należy do E14 (plik i tak jest otwierany), po pytaniu do człowieka.

**Czego jeszcze nie ma (to jest zakres tego etapu):** wyniku zachowań na 5.6; pól `model` i `effort`
w plikach agentów; przydziału z D-95 w `relai-crew.md`, `test-scope.md` i `crew.js`; `POMIAR_E14.md`.

**Zasady do doczytania z `docs/LEKCJE.md` (pełne brzmienie):** 4, 5, 8, 13, 14.
**Ryzyka etapu:** ZT1, ZT2, TS12 (wiersze w tabeli skrótu startu); tabela ryzyk Aneksu D, punkt 6.

## Zakres etapu

**Katalog roboczy tego etapu: `.claude/relai/work/TESTY_I_SPOJNOSC/E14/`.** Wszystko tymczasowe —
transkrypty, wyniki serii, skrypty — powstaje tam. Artefakt, który z natury musi leżeć **poza** projektem
(kopie fixtur w `%TEMP%`, worktree serii bazowej), wpisujesz do wpisu dziennika **z nazwy**, a jego nazwę
zaczynasz od `relai-e14-…`.

1. **Kontrola instrumentu:** jedna tania sesja sprawdza dostępność CLI, model w `init` i to, że mierzone
   drzewo ładuje się z `--plugin-dir`; twierdzenia promptów scenariuszy sprawdzasz odczytem fixtur
   (L-0367). `eval-behavior.js` nie zapisuje modelu ze zdarzenia `init` → dopisz to pole z testem.
2. **Seria bazowa** na niezmienionych tekstach, oba modele. Pierwszą sesję każdego scenariusza czytasz
   w transkrypcie przed resztą (L-0357). Obok werdyktu notujesz czas, tury i koszt w scenariuszach
   zakresu testów (skłonność do długiego uruchamiania testów i czytania ponad potrzebę) oraz reakcję na
   ostrzeżenie hooka.
3. **Effort i model subagenta (M5):** próba na żywo, że pola `model` i `effort` w pliku agenta działają,
   a model podany w wywołaniu `Agent` dalej wygrywa. Dopiero po niej pola w `adapters/claude-code/agents/`:
   koder, tester i optymalizator — alias klasy `balanced`, effort `medium`; recenzent — alias klasy
   `strong`. Kontrola walidatora „role załogi” ma dalej przechodzić.
4. **Przydział z D-95** w `relai-crew.md` (rekomendacja pytania 1 i tabela delegacji), `test-scope.md`
   (ocena wpływu — tylko po `dwie-sekcje` 3 na 3) i `crew.js`, jeśli przydział tam mieszka. Klasa albo alias,
   bez numeru wersji. Zdanie o wklejaniu diffu — po pytaniu do człowieka (obserwacja wyżej).
5. **Raport ról CODER i TESTER** w `crew.js`: jedno zdanie o każdej zmianie oraz o tym, co padło, co
   przyjęto i czego nie sprawdzono — **tylko jeśli** pomiar pokaże brak. Potem pliki agentów.
6. **Poprawki pozostałych tekstów** wyłącznie dla scenariuszy, które padły: seria po zmianie 3 na 3,
   najwyżej dwie iteracje brzmienia, dalej decyzja człowieka.
7. **`docs/plany/TESTY_I_SPOJNOSC/POMIAR_E14.md`** w układzie `POMIAR_E7.md`; wynik jednego przebiegu
   nazywasz „1 z 1”, nie „działa”.
8. **`docs/USTAWIENIA.md`**, wiersz `Model optymalizatora`: nazwa Sonnet 5.5 nie stoi na liście — pytanie
   do człowieka o Sonnet 5.6 z listą z 2026-12-22.
9. Kopie Codeksa (`node adapters/codex/generate-skills.js`), wpisy `docs/ARTEFAKTY.md`, bez podbicia wersji.

## Weryfikacja (wszystkie punkty muszą przejść)

Każdy punkt Weryfikacji, który przeszedł, odhaczasz w `PROMPT_ETAP_14.md` (`- [ ]` → `- [x]`)
zaraz po jego sprawdzeniu, nie na końcu etapu; punkt, który nie przeszedł, zostaje pusty.

- [x] Każda sesja serii ma w wyniku pełne ID modelu ze zdarzenia `init`, zgodne z zamówionym, i mierzone
      drzewo z `--plugin-dir`.
- [x] Seria bazowa: 13 scenariuszy na Opus 5.6 i Sonnet 5.6, `zakres` i `dwie-sekcje` na modelu docelowym
      po 3 przebiegi, scenariusz z porażką po 3; werdykt porażki potwierdzony odczytem transkryptu.
- [ ] Każda zmiana tekstu hooka, skilla albo roli wymuszona pomiarem ma obok wynik przed i po (3 na 3);
      tekst scenariusza, który przeszedł, bez zmian (`git diff --stat`).
- [x] Próba pól `model` i `effort` w pliku agenta: subagent startuje na modelu z pliku, a model podany
      w wywołaniu `Agent` wygrywa (obie gałęzie, transkrypt).
- [x] `dwie-sekcje` na Sonnet 5.6 3 na 3 → `test-scope.md` mówi o klasie `balanced`; inaczej zostaje model
      sesji i decyzja człowieka jest w `STATUS.md`.
- [x] `grep` po numerach wersji modeli w `relai-crew.md`, `test-scope.md`, plikach agentów i `crew.js`:
      tylko tytuły i adresy źródeł.
- [x] `POMIAR_E14.md` z tabelą dla obu modeli, kosztem z transkryptów i zestawieniem z wynikami 5.5.
- [x] Testy: jednostkowe sekcji dotkniętych zmianą z `test-scope.js plan` (zdanie „Zakres testów: …”
      przed pierwszą komendą, ocena wpływu zgodnie z werdyktem `Delegacja:`, każdy przebieg z `record`).
- [x] `node core/tools/validate-adapters.js` → 0; `node adapters/codex/generate-skills.js --verify`
      → spójne; `test-scope.js check` → 0.
- [x] Wpis w `docs/DZIENNIK.md` dopisany na końcu sekcji „Wpisy”, z autorem w nagłówku;
      `docs/STATE.md` zaktualizowany.
- [x] Pełny zestaw jednostkowy raz, przed commitem: `test-scope.js plan --zamkniecie`, komendy
      z wyniku z `record`; wszystko zielone.
- [x] Katalog roboczy `.claude/relai/work/TESTY_I_SPOJNOSC/E14/` przejrzany raportem
      (`node .claude/relai/tools/clean-work.js raport`) i skasowany po „tak"; liczby przed i po
      w sekcji „Zweryfikowane" wpisu. Artefakty poza tym katalogiem (`%TEMP%/relai-e14-…`,
      `%TEMP%/relai-eval-behavior-…`) wypisane z nazwy razem z tym, co się z nimi stało.

## Na koniec (rytuał obowiązkowy — bez niego etap nie jest ukończony)

1. `docs/plany/TESTY_I_SPOJNOSC/STATUS.md`: E14 → `ZREALIZOWANY <data>`, **E11** → `GOTOWY DO STARTU`,
   linia w dzienniku wdrożenia; link do `PROMPT_ETAP_11.md` w kolumnie `Prompt` po kroku 5.
1a. Katalog roboczy `.claude/relai/work/TESTY_I_SPOJNOSC/E14/` — raport, „tak”, kasowanie; liczby
   przed i po do wpisu z kroku 2, artefakty z `%TEMP%` z nazwy.
2. `docs/DZIENNIK.md`: wpis wg szablonu (Zrobione / Zweryfikowane — jak dokładnie / Świadomie
   odłożone / Do zrobienia przez człowieka), na końcu sekcji „Wpisy”, podpis
   `Autor: RelAI (Opus 5.6) + Lukasz`; przed wpisem `test-scope.js check` i streszczenie przebiegów
   `record` w „Zweryfikowane” (`stage-closing.md`). Tabela ryzyk (ZT1, ZT2, TS12); lekcje z etapu do
   `docs/LEKCJE.md`.
3. Bramki manualne: pozycje „Do zrobienia przez człowieka” → sekcja „Bramki manualne” `STATUS.md`
   (`OTWARTA`); rozstrzygnięte w etapie → `ROZSTRZYGNIĘTA <data> — <jak>`.
4. `docs/STATE.md` — wynik pomiaru, przydział modeli; akapit „Gdzie jesteśmy”.
5. **Wygeneruj `PROMPT_ETAP_11.md`** w tym folderze, ze specyfikacji
   `core/templates/SPEC_PROMPT_ETAPU.md` (otwórz, nie z pamięci) i `relai-planning`
   `stage-prompts.md`: na bazie sekcji 5 punkt 16 i sekcji 6 planu (wiersz E11), Aneksu D (punkt 2
   wiersz „styl skrótowy”, punkt 4 wiersz E11), sekcji 9 (lista sygnałów i zgoda na odczyt katalogu
   użytkownika), realnego stanu po E14 i lekcji z E14; model wykonawczy z `STATUS.md`, poziom effort
   z tabeli etapów planu, a bez niego punkt startowy z listy.
6. Commit — propozycja, conventional message po angielsku (np. `feat(crew): model and effort per role,
   behaviour measured on 5.6 (TESTY_I_SPOJNOSC E14)` i `docs(plan): close TESTY_I_SPOJNOSC E14, add
   stage 11 prompt`), z linią `Co-Authored-By`.
