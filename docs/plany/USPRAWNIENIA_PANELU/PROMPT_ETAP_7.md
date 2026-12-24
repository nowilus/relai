# PROMPT_ETAP_7 — panel i paski w projekcie angielskim

Plan: USPRAWNIENIA_PANELU • Etap: **E7 z E8** • Wygenerowano: 2026-12-24 (autor: Opus 5.6, w rytuale „Na koniec” etapu E6) • Wykonawca: **Opus 5.6 w Claude Code** (klasa `strong`), świeże sesje — `/effort high`

> **Kontrola modelu:** ten etap wymaga modelu klasy **strong**; w tym narzędziu: **Opus 5.6** (lista
> modeli z dnia `2026-12-21`). Zanim cokolwiek zapiszesz, sprawdź klasę modelu tej sesji na liście
> `.claude/relai/MODELE-claude-code.md` (kolejność klas: `cheap` < `balanced` < `strong`). Model
> słabszej klasy → zatrzymaj się przed pierwszym zapisem i poproś użytkownika o przełączenie; ta sama
> albo wyższa klasa → pracuj i powiedz o różnicy jednym zdaniem; modelu nie ma na liście → napisz
> jego nazwę, wymaganą klasę i datę listy, bez blokady — decyzja należy do użytkownika. Zalecany
> poziom `/effort`: `high` (odczyt dokumentów, od którego zależy cały panel, i około tysiąca napisów w wielu plikach).

Etap idzie w dwóch krokach. **Krok 1** robi jedna sesja: odczyt angielskich dokumentów i mechanizm słownika. **Krok 2** ruszają trzy sesje
naraz, po scaleniu kroku 1: **część A** (Teraz, Komendy, karty), **część B** (Koszty, Dokumenty), **część C** (Mapa, Pomoc, paski). Swój krok i część
znasz z polecenia startowego. Domknięcie etapu i planu robi sesja prowadząca.

## Co przeczytać na start (w tej kolejności)

| Plik | Po co |
|---|---|
| `CLAUDE.md` i wyjście `node .claude/relai/tools/start-digest.js` | reguły procesu, stan, ryzyka, indeks „Zasad aktywnych” |
| `docs/plany/USPRAWNIENIA_PANELU/PLAN.html` | sekcje 5, 7 (R8), 8 (język projektu) i Aneksy B, F; pierwsze linie to osadzone pismo, więc szukaj `id="s5"` i czytaj zakresami |
| `docs/plany/USPRAWNIENIA_PANELU/ROZPOZNANIE/C_kod.md` | C1-13: co panel dziś czyta tylko po polsku |
| `docs/plany/USPRAWNIENIA_PANELU/ROZPOZNANIE/B_ux.md` | B3.4 |
| `core/panel/{plan-state,phrases,progress,documents,decisions}.mjs`, `panel/hooks/pane-io.ts` | odczyt dokumentów i znacznik projektu |
| `core/process/session-signals.js` (funkcje linii „Aktywny plan” i statusów) i jego testy | jakie angielskie zapisy RelAI już rozumie; panel ma rozumieć te same |
| `core/templates/SPEC_{STATUS,PROMPT_ETAPU,USTAWIENIA,KOMENDY,CLAUDE_MD}.md` | jak wyglądają dokumenty w projekcie angielskim |
| `docs/zasoby/PANEL_RELAI/DESIGN.md` | 4.1b, 4.1c, 5, 12 |
| krok 2: `docs/plany/USPRAWNIENIA_PANELU/WPIS_ETAP_7_1.md` | mechanizm słownika, wzór przetłumaczonej zakładki, słowniczek pojęć |
| `docs/LEKCJE.md` | pełne brzmienie zasad 4, 5 i 13 oraz L-0416, L-0418, L-0419 |
| `docs/PULAPKI.md` | P-089, P-091, P-092, P-098, P-099 |

W trakcie etapu doczytujesz to, czego zadanie wymaga; lista wyżej to lektura startowa.

## Decyzje już podjęte — nie otwierasz ich ponownie

- Najpierw rozumienie angielskich dokumentów, potem napisy (sekcja 4 planu, „Język”).
- **Język bierze się z projektu, nie z aplikacji ani systemu:** linia „Wersja RelAI” to polski, „RelAI version” to angielski (sekcja 8 planu). Folder bez RelAI
  dostaje jedno zdanie w obu językach.
- Polski panel nie zmienia się wcale: te same słowa, rysunki, klucze i układ. Odczyt wszystkich planów tego repo przed i po ma być **identyczny** (R8).
- Do czatu i do komend idzie to, co rozumie projekt: komendy i ich wartości bez zmian, a frazy po angielsku w projekcie angielskim (`let's continue`, `status check`,
  `wrapping up`, `save my work`), zgodnie z jego ściągą.
- Rysunki nie mają słów na stałe; litery angielskie są w kroju od E2 planu NOWY_WYGLAD.
- Łukasza nie ma przy komputerze (D-100): nie pytasz i nie czekasz. Wybór z powodem wpisujesz do wpisu; sprawa spoza planu trafia do „Świadomie odłożone”.
- **Granica:** panel, pasek planu, pasek agentów z jego panelem (`progress/`) i pasek cache (`cache-keeper/`). Pozostałe sześć modów, strona, film, README i dokumenty po
  angielsku nie należą do etapu. Wydania w tym etapie nie robisz.

## Stan wyjściowy (co realnie zastajesz)

Wydane: `relai` 3.13.1, `relai-panel` 0.26.1. Na `main`, niewydane: E4, E5 i E6 tego planu oraz E2–E4 planu NOWY_WYGLAD. Panel ma sześć zakładek w Szlaku.
Liczby testów po E6 są we wpisie dziennika E6.

- `panel/hooks/pane-io.ts` uznaje „RelAI version” za znacznik, więc panel się otwiera, ale dalej rozumie tylko polskie nagłówki, statusy i linię „Aktywny plan:”.
- Hook startu (`session-signals.js`) zna już „Active plan”, „none” i „IN PROGRESS”, także z pogrubieniem.
- Polskie napisy z ogonkami stoją w około 1100 wierszach kodu, najwięcej w: `core/panel/commands.mjs` (113), `cache-keeper/hooks/register.tsx` (92), `core/panel/decisions.mjs` (43),
  `pane-costs.tsx`, `pane-map.tsx`, `pane-now.tsx`, `pane-savings.tsx` (po 26–29). Napisów bez ogonków („Tak”, „Teraz”, „Koszty”) ta liczba nie obejmuje.

**Czego jeszcze nie ma (zakres tego etapu):** odczytu angielskich dokumentów, wyboru języka, słownika, testu na polskie słowo w angielskim panelu.

**Zasady do doczytania z `docs/LEKCJE.md` (pełne brzmienie):** 4, 5, 13.
**Ryzyka etapu:** NW2, UP1 (tabela w dzienniku); R8 z sekcji 7 planu.

## Zakres etapu

> **Katalog roboczy tego etapu: `.claude/relai/work/USPRAWNIENIA_PANELU/E7/`.** Krok 1 ma w nim podfolder `1/`, części kroku 2 `A/`, `B/` i `C/`, każda w swoim folderze
> gałęzi. Wszystko tymczasowe powstaje tam. Artefakt, który z natury musi leżeć **poza** projektem (`%TEMP%`, katalog domowy), wpisujesz do wpisu **z nazwy**, zaczynając ją od `relai-`.

**Krok 1 — odczyt i słownik (jedna sesja)**

1. **Punkt odniesienia przed zmianą:** skrypt zapisuje wynik odczytu wszystkich planów tego repo (`docs/plany/`, `docs/archiwum/plany/`), promptów etapów, ściągi i ustawień. Po zmianie wynik
   ma być identyczny; to pierwszy test etapu.
2. **Odczyt:** linia „Active plan”, nagłówki tabeli etapów, statusy etapów i planów, punkty weryfikacji promptu, linia wykonawcy i modelu (`stageModel` w `decisions.mjs`), frazy i komendy
   ze ściągi (`docs/COMMANDS.md`), ustawienia (`docs/SETTINGS.md`), nazwy dokumentów rdzenia. Zapisy bierzesz z testów i kodu `core/process/`, nie z własnego pomysłu. Pogrubiona linia
   „**Aktywny plan:**” też ma działać (C1-13).
3. **Nierozpoznany dokument mówi o tym:** „nie rozpoznaję tabeli etapów” zamiast „nie ma planu”.
4. **Słownik:** jedno miejsce w `core/panel/` z parami polski–angielski, dostępne dla `panel/`, `progress/` i `cache-keeper/` przez generator kopii. Prostota przed wszystkim: funkcja biorąca
   polskie słowa i zwracająca słowa w języku projektu, z miejscami na wartości i odmianą liczby. Bez biblioteki. Każdy mod niesie tylko swoje pary (rozmiar kopii, L z E4 NOWY_WYGLAD).
5. **Strażnik:** test otwiera panel w świecie angielskim i wypisuje każde polskie słowo na ekranie, w etykietach przycisków i w `alt` rysunków; ma podłożony przypadek, który musi paść. Do końca
   kroku 2 działa z listą zakładek „jeszcze nieprzetłumaczonych”, która po nim jest pusta.
6. **Wzór:** przetłumaczona rama panelu (zakładki, pas, karta „Yes / No”, komunikaty pasa) i zakładka „Teraz” („Now”).
7. **Słowniczek pojęć** we wpisie: etap, odnoga, plan, zgoda, przebieg załogi, przekazanie i pozostałe, żeby trzy sesje pisały tak samo. Słowa bierzesz z angielskich fragmentów szablonów
   i opisów pluginu.

**Krok 2 — napisy (trzy sesje, każda na własnej gałęzi)**

- **Część A:** Komendy z formularzami (`commands.mjs`, `command-form.tsx`, `pane-commands.tsx`), karty decyzji i ich fakty (`decisions.mjs`, `card-answer.ts`, `launch.ts`, `focus.ts`,
  `pane-acts.ts`, `stage-session.ts`, `beside.ts`), sceny Komend.
- **Część B:** Koszty z „Zaoszczędzonymi”, limitami, „Kontekstem” i cennikiem (`pane-costs.tsx`, `cost-*.tsx`, `pane-savings.tsx`, `pane-context.tsx`, `limits.ts`, `pricing.mjs`, `savings-*.mjs`,
  `limit-threshold.mjs`, `context-use.mjs`, `measure.mjs`) i Dokumenty (`pane-docs.tsx`, `doc-window.tsx`, `docs-words.ts`, `documents.mjs`).
- **Część C:** Mapa i Pomoc (`pane-map.tsx`, `map-crew.tsx`, `pane-help.tsx`, `flow.mjs`, `phrases.mjs`), pasek planu (`plan-bar.tsx`, `bar-acts.ts`, `next-step.ts`, `signpost.mjs`), `progress/` i `cache-keeper/`.
  Komendy strażnika cache i ich wartości (`straznik`, `prog`, `zwrot`) zostają; zmieniają się tylko słowa na ekranie.
- Wspólne pliki (`register.tsx`, `pane-parts.tsx`, `pane-frame.tsx`, `pane-strip.tsx`) zmieniasz tylko w liniach swojej części. `register.tsx` ma limit 800 linii.
- Daty, liczby i kwoty: w projekcie angielskim kropka dziesiętna i `$` jak dotąd; format daty `RRRR-MM-DD` bez zmian.

**Wspólne**

- Angielski tekst bywa dłuższy: te same granice co w E6 (31 kolumn, główny przycisk nad 480 px, zakładka ≤ 280 tys. znaków, waga ≤ 1 200) sprawdzasz też w angielskim świecie.
- Tester i recenzent: dwa osobne subagenty. Pierwszy pisze testy i podkłada defekty, drugi czyta diff tylko do odczytu. WYSOKIE i ŚREDNIE poprawiasz przed zamknięciem.
- `trail-draw.tsx`, `bar-draw.tsx`, `drawn-fixture.ts`, `fmt.ts` i `bar-card.tsx` mają kopie w innych modach. Gdy któryś naprawdę trzeba zmienić, robi to krok 1, razem ze wszystkimi kopiami.

Rzecz potrzebna spoza listy → sygnał odchylenia: zapisujesz ją we wpisie jako „świadomie odłożone” z propozycją. Nigdy „przy okazji”.

## Weryfikacja (wszystkie punkty muszą przejść)

Każdy punkt, który przeszedł, odhaczasz (`- [ ]` → `- [x]`) w **swoim wpisie**; ten prompt odhacza sesja prowadząca.

- [ ] Model sesji ma klasę `strong` albo wyższą, a E6 ma status `ZREALIZOWANY` (krok 2: krok 1 jest scalony).
      *(nie przeszedł: części A–D pisał Sonnet 5.6; etap przyjęty decyzją Łukasza 2026-12-24)*
- [x] Odczyt wszystkich planów, promptów, ściągi i ustawień tego repo przed i po zmianie jest identyczny; test pada na podłożonej różnicy.
- [x] Polski panel bez zmian: wszystkie dotychczasowe testy przechodzą bez zmiany oczekiwanych słów; każda zmieniona linia testu ma powód we wpisie.
- [x] Krok 1: angielski projekt pokazuje plan, etap, punkty, statusy, frazy i komendy; start etapu wysyła właściwą komendę.
- [x] Strażnik nie znajduje polskiego słowa w angielskim panelu swojej części, na desktopie, w terminalu i w VS Code; podłożony przypadek pada.
- [x] Przy 31 kolumnach w angielskim świecie pytanie i pierwszy przycisk stoją bez przewijania, a słowa się nie ucinają tam, gdzie polskie się mieściły.
- [x] Podgląd w Edge przy 31, 46, 60 i 94 kolumnach, ciemny i jasny, w obu językach.
- [x] Testy: jednostkowe sekcji z `test-scope.js plan` (zdanie „Zakres testów: …” przed pierwszą komendą, każdy przebieg z `record`); panel i zmienione mody także na 2.1.295, po bieżącej
      wersji (P-092), bez nowej porażki.
- [x] `sync-panel-core.js --check` bez różnic; `claude plugin validate` zmienionych modów bez błędów; `mods-parity.test.js` przechodzi.
- [x] Raport testera i recenzenta we wpisie: co znaleźli, co poprawione, co zostaje i dlaczego.
- [x] Dowód negatywny: `git diff --stat main...HEAD` nie pokazuje plików innych części ani plików spoza zakresu.
- [x] Podstawy bezpieczeństwa na zmianie: wzorzec klucza nic nie zwraca, treść dokumentów idzie do rysunku jako kształty liter albo tekst. Zależności etap nie dodaje.
- [x] Wpis z kompletem dla sesji prowadzącej; katalog roboczy zmierzony, bez kasowania.

Claude Code 2.1.295 leży tylko w głównym folderze projektu: `<główny folder>/.claude/relai/work/USPRAWNIENIA_PANELU/cli-2.1.295/node_modules/.bin/claude`; tylko uruchamiasz, nic tam nie
zapisujesz. Przy kilku sesjach naraz test, który przekroczył 5 s, puszczasz jeszcze raz sam, zanim uznasz go za porażkę.

## Domknięcie (sesja prowadząca)

1. Scalenie kroku 1, potem części A, B i C po jednej; po każdej kopie i testy panelu, na końcu pełny zestaw i 2.1.295.
2. `docs/KOMENDY.md`, `README.md` i `DESIGN.md` mówią, że panel idzie za językiem projektu.
3. Plan zostaje otwarty do wydania 2 i odbioru przez Łukasza. Zamknięcie planu (`plan-closing.md`) dopiero po nich.

## Na koniec (rytuał obowiązkowy — bez tego rytuału etap nie jest ukończony)

Wspólne dokumenty zmienia tylko sesja prowadząca. Ty zostawiasz jej komplet w jednym pliku w `docs/plany/USPRAWNIENIA_PANELU/`: `WPIS_ETAP_7_1.md` (krok 1) albo `WPIS_ETAP_7A.md`, `7B`, `7C`.

1. `STATUS.md`, `docs/STATE.md`, `docs/DZIENNIK.md`, `docs/LEKCJE.md`, `docs/PULAPKI.md`, `docs/DECYZJE.md`, `docs/ARTEFAKTY.md`, `DESIGN.md`, `README.md`, `docs/KOMENDY.md`, `CLAUDE.md`, `AGENTS.md`
   i ten prompt: nie ruszasz ich.
2. Wpis wg `SPEC_DZIENNIK.md` (Zrobione / Zweryfikowane — jak dokładnie / Świadomie odłożone / Do zrobienia przez człowieka), podpis `Autor: RelAI (<model>) + Lukasz`; pod nim odhaczona Weryfikacja,
   lekcje, pułapki, wpływ na UP1, lista do obejrzenia w aplikacji.
3. Commit na własnej gałęzi, conventional po angielsku, z linią `Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>`. Zgoda na commity: D-100. Niczego nie wypychasz i nie scalasz.
