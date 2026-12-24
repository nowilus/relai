# PROMPT_ETAP_3 — plany HTML i pakiet przekazania w stylu Szlaku

Plan: NOWY_WYGLAD • Etap: **E3 z E7** • Wygenerowano: 2026-12-24 (autor: Opus 5.6, w rytuale „Na koniec” etapu E2) • Wykonawca: **Opus 5.6 w Claude Code** (klasa `strong`), świeże sesje — `/effort high`

> **Kontrola modelu:** ten etap wymaga modelu klasy **strong**; w tym narzędziu: **Opus 5.6** (lista
> modeli z dnia `2026-12-21`). Zanim cokolwiek zapiszesz, sprawdź klasę modelu tej sesji na liście
> `.claude/relai/MODELE-claude-code.md` (kolejność klas: `cheap` < `balanced` < `strong`). Model
> słabszej klasy → zatrzymaj się przed pierwszym zapisem i poproś użytkownika o przełączenie; ta sama
> albo wyższa klasa → pracuj i powiedz o różnicy jednym zdaniem; modelu nie ma na liście → napisz
> jego nazwę, wymaganą klasę i datę listy, bez blokady — decyzja należy do użytkownika. Zalecany
> poziom `/effort`: `high` (szablon czytają ludzie w każdym projekcie RelAI, a błąd wychodzi dopiero u nich).

## Co przeczytać na start (w tej kolejności)

| Plik | Po co |
|---|---|
| `CLAUDE.md` i wyjście `node .claude/relai/tools/start-digest.js` | reguły procesu, stan, ryzyka, indeks „Zasad aktywnych” |
| `docs/plany/NOWY_WYGLAD/PLAN.html` | sekcje 5, 6 (wiersz E3), 7 (R7, R9), 8 i 10 (Aneks B). Pierwsze linie to osadzone pismo: szukaj `id="s5"` |
| `core/templates/SPEC_PLAN_HTML.md` | cała specyfikacja: repertuar, procedura, kierunek „Warsztat”, dostępność, waga |
| `core/templates/HTML_PLAN/{szablon.html,komponenty.html,zbuduj.js}` | szablon, komponenty i skrypt, który osadza pismo |
| `docs/zasoby/PANEL_RELAI/DESIGN.md` | 1, 4.1b, 5: charakter, Szlak, pismo |
| `docs/plany/NOWY_WYGLAD/WZOR.md` | uwagi Łukasza dosłownie: co przyjął i co odrzucił |
| `core/panel/{stageart.mjs,trail.mjs,trailkit.mjs,scene-map.mjs}` | rysunki etapów i części Szlaku, których szablon może użyć jako kształtów |
| `adapters/claude-code/skills/relai-planning/html-plan.md`, `adapters/codex/skills/relai-planning/html-plan.md`, `adapters/claude-code/commands/relai-handover.md` | kto i jak używa szablonu |
| `core/process/tests/esm-project.test.js` (od linii 100), `core/panel/tests/theme.test.js` (linia 18) | testy, które czytają szablon |
| `docs/LEKCJE.md` | pełne brzmienie zasad 1, 2, 5 i 15 |

W trakcie etapu doczytujesz to, czego zadanie wymaga; lista wyżej to lektura startowa.

## Decyzje już podjęte — nie otwierasz ich ponownie

- Wszędzie Nunito; Kalam i Hanken Grotesk znikają (Łukasz, 2026-12-23; D-98).
- Styl Szlaku, spokojne barwy, ikony jako przystanki. Kartki przypięte pinezkami i pozostałe odrzucone odmiany nie wracają.
- Plan to jeden samowystarczalny plik bez zasobów z sieci. Projekt z własnym szablonem w `docs/zasoby/HTML_PLAN/` zachowuje go.
- Stare plany HTML zostają bez zmian: mają osadzone pismo.
- Ruch tylko wtedy, gdy coś się dzieje; „ogranicz ruch” wyłącza go w całości.
- Trzy etapy idą równolegle, każdy na własnej gałęzi (D-99, Aneks B). Scala je sesja prowadząca.
- **Granica:** strona to E6, film to E7, logo i wydanie to E5. Nie ruszasz `site/`, `docs/zasoby/film/` ani modów.

## Stan wyjściowy (co realnie zastajesz)

Wydane: `relai` 3.13.1. Szlak jest we wspólnym kodzie od E2 (2026-12-24, niewydany). Szablon planów nie zmienił się od wersji
z Kalam i Hanken Grotesk. Pełny zestaw po E2: 19 komend, 2362 testy, 0 porażek.

```
core/templates/HTML_PLAN/szablon.html       # 20,8 KB; blok :root jest źródłem ROOT w core/panel/theme.mjs (test porównuje)
core/templates/HTML_PLAN/komponenty.html    # 23,5 KB; repertuar elementów
core/templates/HTML_PLAN/zbuduj.js          # osadza pismo w miejsce znacznika /*{{FONTY}}*/, zero zależności
core/templates/HTML_PLAN/fonty/             # sześć plików WOFF2: Kalam 400/700, Hanken Grotesk
core/templates/SPEC_PLAN_HTML.md            # opisuje kierunek „Warsztat” i sześć podzbiorów pisma
docs/zasoby/PANEL_RELAI/GRAFIKI/nunito.ttf  # pełne pismo i licencja nunito-OFL.txt; podzbiory zrobi fonttools (jest w Pythonie na tej maszynie)
```

**Czego jeszcze nie ma (zakres tego etapu):** szablonu w stylu Szlaku, Nunito jako WOFF2 w `HTML_PLAN/fonty/`, reguł druku
sprawdzonych na wydruku, specyfikacji zgodnej z nowym wyglądem.

**Zasady do doczytania z `docs/LEKCJE.md` (pełne brzmienie):** 1, 2, 5, 15.
**Ryzyka etapu:** NW2 (tabela w dzienniku); R7 i R9 z sekcji 7 planu.

## Zakres etapu

> **Katalog roboczy tego etapu: `.claude/relai/work/NOWY_WYGLAD/E3/`.** Wszystko tymczasowe — próbne plany, zrzuty, wydruki,
> wyjścia narzędzi — powstaje tam. Artefakt, który z natury musi leżeć **poza** projektem (`%TEMP%`, katalog domowy),
> wpisujesz do wpisu etapu **z nazwy**, a jego nazwę zaczynasz od `relai-`.

**Praca równoległa:** jesteś na własnej gałęzi w osobnym folderze roboczym. Zmieniasz `core/templates/HTML_PLAN/**`,
`core/templates/SPEC_PLAN_HTML.md`, oba pliki `html-plan.md`, `relai-handover.md` i ten prompt. W `core/panel/theme.mjs` wolno Ci
zmienić wyłącznie `ROOT` i `VERBATIM_ROOT`, jeśli zmieni się blok `:root` szablonu; piszesz o tym we wpisie, bo z `theme.mjs`
korzystają pozostałe etapy. Nie ruszasz modów (poza kopiami z generatora) ani wspólnych dokumentów z listy w „Na koniec”.

1. **Pismo** — Nunito jako podzbiory WOFF2 z licencją OFL w `HTML_PLAN/fonty/`; Kalam i Hanken wypadają z folderu i z `zbuduj.js`.
   Źródło to `nunito.ttf` z repo; niczego nie pobierasz z sieci.
2. **Szablon** — `szablon.html`: etapy jako szlak ze stanami, obiekty przy liczbach, przystanki zamiast kartek, jasny i ciemny
   wygląd, spis sekcji, zwijanie. Znaczniki i nazwy, których szukają skrypty, zostają albo zmieniasz je razem ze skryptem.
3. **Komponenty** — `komponenty.html`: każdy dotychczasowy element ma odpowiednik w nowym stylu, z symulatorem i diagramem.
4. **Druk** — jasne tło, wszystkie sekcje rozwinięte, bez ruchu, tabele niepocięte w pół wiersza.
5. **Pakiet przekazania** — `/relai-handover` budowany z tego samego szablonu, bez własnych stylów.
6. **Specyfikacja** — `SPEC_PLAN_HTML.md` i oba `html-plan.md` opisują nowy wygląd, pismo i wagę. Projekt z własnym szablonem dostaje
   jedno zdanie, że jest nowy wygląd (sekcja 8 planu).
7. **Sprawdzenie na trzech planach** — treść trzech istniejących planów różnej wielkości (np. NOWY_WYGLAD, USPRAWNIENIA_PANELU,
   LEKKA_INSTALACJA) przeniesiona do nowego szablonu w katalogu roboczym. Oryginałów nie zmieniasz.
8. **Tester i recenzent** — dwa osobne subagenty: pierwszy sprawdza trzy plany w przeglądarce i testy, drugi czyta diff tylko do
   odczytu. Znaleziska WYSOKIE i ŚREDNIE poprawiasz przed zamknięciem.

Rzecz potrzebna spoza listy → sygnał odchylenia: zapisujesz ją we wpisie jako „świadomie odłożone” albo pytasz. Nigdy „przy okazji”.

## Weryfikacja (wszystkie punkty muszą przejść)

Każdy punkt Weryfikacji, który przeszedł, odhaczasz w `PROMPT_ETAP_3.md` (`- [ ]` → `- [x]`)
zaraz po jego sprawdzeniu, nie na końcu etapu; punkt, który nie przeszedł, zostaje pusty.

- [x] Model sesji ma klasę `strong` albo wyższą, a E2 ma status `ZREALIZOWANY`.
- [x] `grep -ri` po `kalam` i `hanken` w `core/templates/HTML_PLAN/`, `SPEC_PLAN_HTML.md` i obu `html-plan.md` nic nie zwraca. Obok
      kontrola pozytywna tego samego wzorca.
- [x] Trzy plany z zakresu: żadna sekcja, tabela ani liczba nie zginęła (porównanie tekstu przed i po, skryptem).
- [x] Każdy z trzech plików działa bez sieci (zero adresów `http` w zasobach) i waży najwyżej 300 KB.
- [x] Zrzuty trzech planów: szerokości 360, 768 i 1280 px, ciemny i jasny; brak poziomego przewijania; kontrast co najmniej 4,5 : 1.
- [x] Obsługa klawiaturą: zwijanie, spis i symulator działają Tabem i Enterem, fokus widać.
- [x] Wydruk do PDF jednego planu: wszystkie sekcje rozwinięte, jasne tło, nic nie jest ucięte.
- [x] „Ogranicz ruch”: żadna animacja nie działa.
- [x] `zbuduj.js` działa w projekcie CommonJS i ESM, a drugie uruchomienie niczego nie zmienia.
- [x] Pakiet przekazania zbudowany z szablonu otwiera się i ma ten sam wygląd.
- [x] Testy: jednostkowe sekcji „Rdzeń procesu”, „Panel rdzenia” i „Spójność adapterów” z `test-scope.js plan` (zdanie
      „Zakres testów: …” przed pierwszą komendą, każdy przebieg z `record`).
- [x] Raport testera i recenzenta we wpisie: co znaleźli, co poprawione, co zostaje i dlaczego.
- [x] Dowód negatywny: `git diff --stat main` nie pokazuje plików spoza listy z „Pracy równoległej”; stare plany bez zmian.
- [x] Podstawy bezpieczeństwa na zmianie: wzorzec klucza nic nie zwraca, treść planu trafia do HTML z ucieczką znaków. Zależności etap
      nie dodaje; licencja Nunito leży obok pisma.
- [x] Plik `docs/plany/NOWY_WYGLAD/WPIS_ETAP_3.md` z gotowym wpisem dziennika, lekcjami i listą dla sesji prowadzącej.
- [x] Pełny zestaw jednostkowy raz, przed commitem: `test-scope.js plan --zamkniecie`, komendy z wyniku z `record`. Film i strona
      pominięte (D-97). Nowa porażka nie przechodzi.
- [x] Katalog roboczy `.claude/relai/work/NOWY_WYGLAD/E3/` przejrzany raportem i zmierzony (`find`/`du`); kasuje go sesja prowadząca
      po „tak” Łukasza. Artefakty spoza katalogu wypisane z nazwy.

Odbiór wyglądu przez Łukasza robi sesja prowadząca: zostaw w katalogu roboczym jeden gotowy plan i podaj jego ścieżkę.

## Na koniec (rytuał obowiązkowy — bez tego rytuału etap nie jest ukończony)

Etap idzie równolegle z dwoma innymi, więc wspólne dokumenty zmienia tylko sesja prowadząca. Ty zostawiasz jej komplet w jednym pliku.

1. `STATUS.md` zmienia sesja prowadząca. We `WPIS_ETAP_3.md` podajesz gotową linię statusu i dziennika wdrożenia.
1a. Katalog roboczy: raport z liczbami do wpisu; kasowanie po scaleniu.
2. `WPIS_ETAP_3.md`: wpis wg `SPEC_DZIENNIK.md` (Zrobione / Zweryfikowane — jak dokładnie / Świadomie odłożone / Do zrobienia przez
   człowieka), podpis `Autor: RelAI (<model>) + Lukasz`; pod nim lekcje, pułapki i wiersze do `ARTEFAKTY.md` (szablon, specyfikacja).
3. Bramki manualne: propozycje linii w tym samym pliku.
4. `docs/STATE.md`, `docs/DZIENNIK.md`, `docs/LEKCJE.md`, `docs/PULAPKI.md`, `docs/DECYZJE.md`, `docs/ARTEFAKTY.md`,
   `docs/zasoby/PANEL_RELAI/DESIGN.md`, `CLAUDE.md` i `AGENTS.md`: nie ruszasz ich.
5. Prompt następnego etapu generuje sesja prowadząca po scaleniu; Ty dopisujesz we wpisie, co zastanie.
6. Commit na własnej gałęzi, conventional po angielsku, z linią `Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>`.
   Zgodę na commity w gałęziach etapów Łukasz dał 2026-12-24. Niczego nie wypychasz i nie scalasz.
