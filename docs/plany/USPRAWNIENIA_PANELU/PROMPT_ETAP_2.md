# PROMPT_ETAP_2 — Dane, cennik i szybkość: prawdziwe liczby, szybsze Koszty i wydanie 1

Plan: USPRAWNIENIA_PANELU • Etap: **E2 z E7** • Wygenerowano: 2026-12-22 (autor: Opus 5.6, w rytuale „Na koniec” E1) • Wykonawca: **Opus 5.6 w Claude Code** (klasa `strong`), świeże sesje — `/effort medium`

> **Kontrola modelu:** ten etap wymaga modelu klasy **strong**; w tym narzędziu: **Opus 5.6** (lista
> modeli z dnia `2026-12-21`). Zanim cokolwiek zapiszesz, sprawdź klasę modelu tej sesji na liście
> `.claude/relai/MODELE-claude-code.md` (kolejność klas: `cheap` < `balanced` < `strong`). Model
> słabszej klasy → zatrzymaj się przed pierwszym zapisem i poproś użytkownika o przełączenie; ta sama
> albo wyższa klasa → pracuj i powiedz o różnicy jednym zdaniem; modelu nie ma na liście → napisz
> jego nazwę, wymaganą klasę i datę listy, bez blokady — decyzja należy do użytkownika. Zalecany
> poziom `/effort`: `medium` (błędy są opisane co do miejsca w kodzie, a o poprawności cennika
> rozstrzyga porównanie sum, nie rozumowanie).

## Co przeczytać na start (w tej kolejności)

| Plik | Po co |
|---|---|
| `CLAUDE.md` i wyjście `node .claude/relai/tools/start-digest.js` | reguły procesu, stan, ryzyka, indeks „Zasad aktywnych” |
| `docs/DZIENNIK.md` | wyłącznie wpis „USPRAWNIENIA_PANELU E1”: co powstało i co odłożono do E2 |
| `docs/plany/USPRAWNIENIA_PANELU/PLAN.html` | sekcja 5 (wiersz E2 listy znalezisk), 6 (wiersz E2), 7 (R1, R2, R3, R5), 8 (dwa okna, plik pomiarów nie do odczytania). Pierwsze linie to osadzone fonty: szukaj `id="s5"` i czytaj zakresami |
| `docs/plany/USPRAWNIENIA_PANELU/ROZPOZNANIE/C_kod.md` | C1-5…C1-7, C1-11, C1-12, C1-16, C1-19…C1-21, C1-23…C1-25, C3 (pomiary kosztu i kolejność zysków), C6. Numery linii pochodzą sprzed E1 |
| `core/panel/pricing.mjs` | wbudowany cennik (`PRICING`, 45–75), wersje i `newest` (301–329), karta aktualizacji |
| `panel/hooks/register.tsx` | kolektor pomiarów (88–250), wyciszenie cennika (344–360), miejsca `bump()` i `forget()` |
| `panel/hooks/{memo,records-memo,tab-data,card-answer}.ts` | pamięć zakładek, odczyt pomiarów, odczyt strony cennika na karcie |
| `core/panel/{documents,flow,progress,plan-state,attribution}.mjs` | pozostałe błędy danych i `stageCosts` |
| `docs/LEKCJE.md` | pełne brzmienie zasad 3, 4, 5, 6, 7 i 10 oraz L-0391 i L-0392 |
| `docs/PULAPKI.md` | P-017, P-022, P-024, P-062, P-081, P-083 |

W trakcie etapu doczytujesz to, czego zadanie wymaga; lista wyżej to lektura startowa.

## Decyzje już podjęte — nie otwierasz ich ponownie

- Wariant A: przebudowa z zakładką „Teraz”, poprzedzona poprawkami (plan, sekcja 4).
- Panel działa na Claude Code od 2.1.295. Żaden element ani prop nowszy niż ta wersja nie wchodzi, a `$` nie idzie
  do funkcji z innego pliku (sekcja 5, pkt 8).
- Model bez ceny pokazuje brak ceny, nigdy zero. Dawna kwota modelu, który miał cenę, się nie zmienia (R2).
- Ta sama sesja w dwóch oknach: panel łączy pomiary z pliku ze swoimi. Pliku nie da się odczytać: w tej turze nic
  nie zapisuje i mówi o tym w Kosztach (sekcja 8).
- `relai-panel`, `relai-progress`, `relai-cache-keeper`, `relai-input-router` i `relai-model-router` wychodzą
  w jednym wydaniu (R3).
- Kształt plików czytanych przez inne mody zostaje (raport C, C6), tak samo nazwa `relai-panel` i znacznik
  `--zgoda-panelu`.
- Testy filmu pomija się za zgodą Łukasza z 2026-12-22 (E1), dopóki nie ma `npm ci` i aktualizacji z BZ1. Raport
  wydania ma bramkę filmu: gdy o niego zapyta, pytasz Łukasza, zamiast obchodzić ją po cichu.
- **Granica:** próba na żywo i odmiany wzoru to E3; stałe miejsce na kartę i wynik, słownictwo i podział
  `register.tsx` E4; nowy układ E5 i E6; angielskie dokumenty (C1-13) i napisy E7.

## Stan wyjściowy (co realnie zastajesz po E1)

Kod E1 jest w drzewie albo w commicie po `9d4cb46` (sprawdź `git log`), niewydany: `relai-panel` stoi na 0.25.0.
Testy 2026-12-22: Mod panel 283 z 283 na 2.1.353; na 2.1.295 281 z 283, dwie porażki zastane („no raw color on a Box
or a Text…”, „a RelAI bar beneath: a rule between them…”), bo stary silnik nie zna `AbovePromptList`. Panel rdzenia
284 z 284, progress 51, cache-keeper 220, input-router 93, model-router 104.

```
panel/hooks/register.tsx            # 1251 linii: kolektor pomiarów, stan, akcje, rysowanie
panel/hooks/card-answer.ts          # jedno „Tak” (claim), sprawdzenie karty (refusal), odczyt strony cennika
panel/hooks/clicks.test.ts          # 49 testów E1; `world` i `leftBehind` to gotowe atrapy
core/panel/pricing.mjs              # PRICING z 2026-12-21: brak Haiku 5.5, Sonnet 5.5 i Fable 5.2; kopie w pięciu modach
core/panel/documents.mjs            # NUMSTAT_ARGV: `git diff --numstat … HEAD`, bez --relative
.claude/relai/panel/cennik.json     # zapis projektu z 2026-10-09 (poza gitem)
.claude/relai/pomiary/              # ok. 244 pliki pomiarów tego repo (poza gitem)
.claude/relai/work/USPRAWNIENIA_PANELU/cli-2.1.295/   # stare CLI, 248 MB, zostaje do końca planu
```

Stare CLI uruchamiasz przez `node_modules/@anthropic-ai/claude-code-win32-x64/claude.exe` z tego folderu,
z `DISABLE_AUTOUPDATER=1`.

**Czego jeszcze nie ma (zakres tego etapu):** scalania pomiarów z dysku; dat obowiązywania i trzech modeli
w cenniku; trwałego wyciszenia; dokumentów z podfolderu i nieśledzonych; pełnego diffu; ścieżek sieciowych; ochrony
uszkodzonego pliku scaleń; wygasania porzuconej załogi; statusu WSTRZYMANY; zapamiętanych sum starych sesji;
wydania 1.

**Zasady do doczytania z `docs/LEKCJE.md` (pełne brzmienie):** 3, 4, 5, 6, 7, 10.
**Ryzyka etapu:** UP1, UP2 i C1 (wiersze w tabeli skrótu startu); R3 i R5 z sekcji 7 planu.

## Zakres etapu

> **Katalog roboczy tego etapu: `.claude/relai/work/USPRAWNIENIA_PANELU/E2/`.** Wszystko tymczasowe — skrypty
> pomiarowe, sumy przed i po, kopie panelu, wyjścia narzędzi — powstaje tam. Artefakt, który z natury musi leżeć
> **poza** projektem (`%TEMP%`, katalog domowy), wpisujesz do wpisu dziennika **z nazwy**, a jego nazwę zaczynasz
> od `relai-`. Folder piętro wyżej (rozpoznanie, CLI 2.1.295) zostaje do końca planu.

Każdy błąd: najpierw test, który pada na dzisiejszym kodzie, potem poprawka. Poprawka w `core/panel/` →
`node core/tools/sync-panel-core.js` i testy modów, które mają kopię zmienionego pliku.

0. **Odniesienie, zanim zmienisz `pricing.mjs`:** suma kosztów każdego pliku pomiarów osobno, z podziałem na modele,
   liczona dzisiejszym rdzeniem z zapisanym `cennik.json` i bez niego. Zapisz też czasy z C3 zmierzone tym samym
   sposobem, żeby porównanie „po” miało z czym się zmierzyć.
1. **Dwa okna jednej sesji** (C1-5) — `register.tsx` (`writeOne`, `flush`), `core/panel/measure.mjs`
   (`mergeRecords`): zapis scala rekordy z dysku. Lista plików pokazuje plik, a odczyt się nie udał → w tej turze
   bez zapisu, zdanie w Kosztach. „Brak pliku” i „nie da się odczytać” to dwa różne wyniki.
2. **Cennik** (C1-6, C1-7) — `core/panel/pricing.mjs`: wbudowane wersje dostają daty obowiązywania, a najnowszą wybiera data,
   nie kolejność zapisu. Haiku 5.5 (z progiem 100 tys. tokenów), Sonnet 5.5 i Fable 5.2 ze stawkami, także cache.
   Stawki bierzesz ze strony cennika Anthropic (`PRICING_PAGE`) w dniu pracy, z datą odczytu w `source`; stawki
   z pamięci nie wpisujesz. Strona nie podaje modelu → zostaje bez ceny i mówisz o tym.
3. **Wyciszenie cennika** (C1-16) — trwa między sesjami, do zmiany daty cennika; plik w `.claude/relai/panel/` albo
   `$.store`, o ile zna go 2.1.295.
4. **Karta cennika** (z oceny E1) — `card-answer.ts` (`readPricing`): moduł przeładowany w trakcie odczytu strony albo
   wyjątek po odczycie nie zostawia karty na „Czytam stronę cennika…” bez działającego „Tak”.
5. **Dokumenty** (C1-11, C1-12, C1-19, C1-20) — `core/panel/documents.mjs`, `pane-docs.tsx`: projekt w podfolderze
   repozytorium i zmiany nazw (`--relative`, `--no-renames`), pliki nieśledzone drugim stałym poleceniem
   (`git ls-files --others --exclude-standard`), linie diffu zaczynające się od „-- ”, nazwy z nawiasem, przecinkiem i „ü”.
6. **Ścieżki sieciowe** (C1-21) — `core/panel/plan-state.mjs`: podwójny ukośnik na początku zostaje.
7. **Plik scaleń** (C1-23) — `core/panel/flow.mjs`, `register.tsx`: uszkodzonego pliku panel nie nadpisuje, tylko mówi
   o nim.
8. **Porzucona załoga** (C1-24) — `core/panel/progress.mjs`: przebieg bez manifestu przestaje zasłaniać postęp etapu
   po czasie. Próg nazwij stałą i zapisz w komentarzu, skąd się wziął. Kopię ma też `relai-progress`.
9. **Status WSTRZYMANY** (C1-25) — `core/panel/plan-state.mjs`; sprawdź na prawdziwym `STATUS.md` planu PANEL_CODEX.
10. **Szybkość** (C3, w kolejności zysku) — suma zamkniętej sesji liczona raz i trzymana w pamięci zamiast surowych
    rekordów; kliknięcie zakładki i koniec tury unieważniają tylko tę zakładkę, której dane się zmieniły; `stageCosts`
    dopisuje do tablicy zamiast ją kopiować; „Teraz” czyta `STATUS.md` raz na odświeżenie. Dzienny plik sum tylko
    wtedy, gdy trzy pierwsze nie wystarczą — wtedy najpierw pytasz, bo to nowy plik w projekcie.
11. ⚑ **Wydanie 1** przez `/relai-release`: pięć modów ze wspólnym cennikiem oraz, jeśli raport wydania to wykaże,
    plugin `relai` (E1 zmienił `/relai-crew` w obu adapterach). Numery proponuje raport. Tag, wypchnięcie i wydanie:
    każdy krok po osobnym „tak”.
12. **Sprawdzenie na żywo po wydaniu** (z E1; wymaga restartu aplikacji przez Łukasza): podwójne „Tak” wysyła jedną
    komendę, start etapu w nowej sesji kończy się ✓, karta z ostrzeżeniem ma na pasku „Zobacz”.

Rzecz potrzebna spoza listy → sygnał odchylenia: odnoga, aneks albo „świadomie odłożone”. Nigdy „przy okazji”.

## Weryfikacja (wszystkie punkty muszą przejść)

Każdy punkt Weryfikacji, który przeszedł, odhaczasz w `PROMPT_ETAP_2.md` (`- [ ]` → `- [x]`)
zaraz po jego sprawdzeniu, nie na końcu etapu; punkt, który nie przeszedł, zostaje pusty.

- [x] Model sesji ma klasę `strong` albo wyższą; `git status --short` przed pracą pokazuje najwyżej
      `.claude/launch.json` albo niezacommitowany E1 (inaczej zatrzymaj się i zapytaj).
- [x] Każdy punkt 1–9 zakresu ma test, a wpis podaje jego nazwę i to, że padał na kodzie sprzed poprawki.
- [x] **Sumy przed i po (R2):** każdy plik pomiarów porównany osobno, z zapisanym cennikiem i bez niego. Różnią się
      wyłącznie wywołania modeli, które wcześniej nie miały ceny; liczba różnic i modele we wpisie. Inna różnica
      zatrzymuje wydanie i wraca do człowieka.
- [x] Data cennika: z zapisem projektu z 2026-10-09 panel pokazuje datę wbudowanego i nie proponuje aktualizacji;
      zapis nowszy od wbudowanego nadal wygrywa (kontrola).
- [x] Każda stawka trzech modeli zgodna ze stroną cennika odczytaną w tym etapie; data odczytu we wpisie.
- [x] Dwa okna: rekordy dopisane przez drugie okno są w pliku po zapisie pierwszego. Dowód negatywny: przy nieudanym
      odczycie suma pliku pomiarów jest taka sama przed i po turze.
- [x] Uszkodzony plik scaleń ma po kliknięciu „Scal zaznaczone” tę samą sumę co przed nim.
- [x] Dokumenty sprawdzone na prawdziwym tymczasowym repozytorium: projekt w podfolderze, plik po zmianie nazwy, plik
      nieśledzony, nazwa z nawiasem.
- [x] Szybkość: pierwsze otwarcie Kosztów, Mapa z pomiarami w pamięci i koniec tury z otwartymi Kosztami zmierzone tym
      samym sposobem przed i po; liczby we wpisie. Test pilnuje, że kliknięcie innej zakładki nie liczy Kosztów od nowa.
- [x] Zgodność: panel rysuje się ze stanem z 0.25.0, `git diff` nie pokazuje nowego elementu ani propa silnika,
      `plugin validate` bez nowych ostrzeżeń w kodzie dla pięciu modów, `plugin test panel` na 2.1.295 bez porażek
      poza dwiema zastanymi.
- [x] `node core/tools/sync-panel-core.js --check` i `node core/tools/validate-adapters.js`: kod 0.
- [x] Testy: sekcje wskazane przez `test-scope.js plan`, w tym „Panel rdzenia” i pięć modów (zdanie „Zakres testów: …”
      przed pierwszą komendą, każdy przebieg z `record`); od dwóch sekcji ocena wpływu przez subagenta przed testami.
- [x] Podstawy bezpieczeństwa na zmianie: treść strony cennika i plików projektu jest sprawdzana przed zapisem; oba
      polecenia `git` to stałe tablice bez powłoki; ścieżki zapisu nie wychodzą poza projekt; `git grep` po wzorcu
      klucza nic nie zwraca. Zależności etap nie dodaje.
- [ ] Wydanie: raport `release-check.js` bez błędów, każdy krok zewnętrzny z cytatem zgody, instalacja potwierdzona
      plikiem, nie komunikatem CLI. Punkt 12 zakresu sprawdzony przez Łukasza; bez restartu aplikacji w tym etapie
      wpisujesz go jako bramkę manualną przed E3.
- [x] Wpis w `docs/DZIENNIK.md` na końcu sekcji „Wpisy”, z podpisem.
- [x] Pełny zestaw jednostkowy raz, przed commitem: `test-scope.js plan --zamkniecie`, komendy z wyniku z `record`.
      Film pominięty z powodem z „Decyzji”. Nowa porażka nie przechodzi.
- [x] Katalog roboczy `.claude/relai/work/USPRAWNIENIA_PANELU/E2/` przejrzany raportem
      (`node .claude/relai/tools/clean-work.js raport`; katalog otwartego etapu raport pomija — wtedy `find`/`du`)
      i skasowany po „tak”; liczby przed i po we wpisie. Artefakty spoza katalogu, w tym tymczasowe repozytorium
      z testu dokumentów, wypisane z nazwy.

## Na koniec (rytuał obowiązkowy — bez tego rytuału etap nie jest ukończony)

1. `docs/plany/USPRAWNIENIA_PANELU/STATUS.md`: E2 → `ZREALIZOWANY <data>`, E3 → `GOTOWY DO STARTU`, linia w dzienniku
   wdrożenia; link do `PROMPT_ETAP_3.md` w kolumnie `Prompt` po kroku 5.
1a. Katalog roboczy `.claude/relai/work/USPRAWNIENIA_PANELU/E2/` — raport, „tak”, kasowanie; liczby przed i po do wpisu
   z kroku 2, artefakty spoza katalogu z nazwy. Folder piętro wyżej zostaje.
2. `docs/DZIENNIK.md`: wpis (Zrobione / Zweryfikowane — jak dokładnie / Świadomie odłożone / Do zrobienia przez
   człowieka), podpis `Autor: RelAI (<model>) + Lukasz`; przegląd ryzyk UP1, UP2 i C1; lekcje do `docs/LEKCJE.md`,
   nowe zachowanie silnika do `docs/PULAPKI.md`.
3. Bramki manualne: pozycje „Do zrobienia przez człowieka” → sekcja „Bramki manualne” w `STATUS.md`.
4. `docs/STATE.md` i pozostałe dokumenty, których dotknął etap (`docs/TESTY.md`, gdy doszły pliki testów).
5. **Wygeneruj `PROMPT_ETAP_3.md`** wg `.claude/relai/templates/SPEC_PROMPT_ETAPU.md`: z `PLAN.html` (sekcja 6,
   wiersz E3; ryzyka R4, R6 i R7), realnego stanu po wydaniu 1 i lekcji z tego etapu.
6. Commit — propozycja, conventional po angielsku.
