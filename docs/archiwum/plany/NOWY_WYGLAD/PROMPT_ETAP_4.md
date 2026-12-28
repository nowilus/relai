# PROMPT_ETAP_4 — pozostałe mody w stylu Szlaku

Plan: NOWY_WYGLAD • Etap: **E4 z E7** • Wygenerowano: 2026-12-24 (autor: Opus 5.6, w rytuale „Na koniec” etapu E2) • Wykonawca: **Opus 5.6 w Claude Code** (klasa `strong`), świeże sesje — `/effort high`

> **Kontrola modelu:** ten etap wymaga modelu klasy **strong**; w tym narzędziu: **Opus 5.6** (lista
> modeli z dnia `2026-12-21`). Zanim cokolwiek zapiszesz, sprawdź klasę modelu tej sesji na liście
> `.claude/relai/MODELE-claude-code.md` (kolejność klas: `cheap` < `balanced` < `strong`). Model
> słabszej klasy → zatrzymaj się przed pierwszym zapisem i poproś użytkownika o przełączenie; ta sama
> albo wyższa klasa → pracuj i powiedz o różnicy jednym zdaniem; modelu nie ma na liście → napisz
> jego nazwę, wymaganą klasę i datę listy, bez blokady — decyzja należy do użytkownika. Zalecany
> poziom `/effort`: `high` (siedem modów, w tym dwa sterujące modelem i narzędziami, i zgodność ze starą wersją silnika).

## Co przeczytać na start (w tej kolejności)

| Plik | Po co |
|---|---|
| `CLAUDE.md` i wyjście `node .claude/relai/tools/start-digest.js` | reguły procesu, stan, ryzyka, indeks „Zasad aktywnych” |
| `docs/plany/NOWY_WYGLAD/PLAN.html` | sekcje 5, 6 (wiersz E4), 7, 8 i 10 (Aneks B). Pierwsze linie to osadzone pismo: szukaj `id="s5"` |
| `docs/zasoby/PANEL_RELAI/DESIGN.md` | 4.1b (gotowe części, droga zapasowa), 5, 6, 8, 9, 12 |
| `docs/plany/NOWY_WYGLAD/WZOR.md` | uwagi Łukasza dosłownie, kolejność elementów, progi |
| `panel/hooks/trail-draw.tsx` i jego test, `panel/hooks/{bar-draw.tsx,since.ts,drawn-fixture.ts}` | części Szlaku jako elementy, pytanie o rysunek w przycisku, tabela wersji, czytnik słów w testach |
| `core/panel/{trail.mjs,trailkit.mjs,icons-mods.mjs,icons-panel.mjs,theme.mjs}` | rysunki i ikony; `MOD_ICON_NAMES` mówi, która ikona należy do którego moda |
| `core/tools/sync-panel-core.js`, `core/panel/tests/mods-parity.test.js` | kto dostaje kopie i jak pilnowany jest wspólny plik `.tsx` |
| `progress/hooks/pane-agents.tsx`, `mods/hooks/{views.tsx,cockpit.ts,register.tsx}` | dwa największe panele tego etapu |
| `effort/hooks/pane.tsx`, `{input-router,model-router,browser,research}/hooks/register.tsx` | pięć małych paneli; rysowanie stoi w hookach `ui.render` |
| `docs/LEKCJE.md` | pełne brzmienie zasad 4, 5, 13 i 15 oraz L-0400, L-0402, L-0404, L-0406, L-0409 |
| `docs/PULAPKI.md` | P-024, P-064, P-089, P-091, P-092, P-094 |

W trakcie etapu doczytujesz to, czego zadanie wymaga; lista wyżej to lektura startowa.

## Decyzje już podjęte — nie otwierasz ich ponownie

- Wygląd to **Szlak**; części i ikony są przyjęte przez Łukasza („przyjmuje”, 2026-12-24). Nie rysujesz własnych.
- Postacie agentów i trzy paski nad polem są przyjęte i zostają bez zmian. Zmieniają się same panele.
- Każde ustawienie i każda akcja mają przycisk albo kartę; komenda zostaje drogą zapasową.
- Działanie modów się nie zmienia: te same dane, przyciski, komendy, zapisy i reguły decyzji.
- Trzy etapy idą równolegle, każdy na własnej gałęzi (D-99, Aneks B). Scala je sesja prowadząca.
- **Granica:** `relai-panel` buduje E5 planu USPRAWNIENIA_PANELU, `relai-cache-keeper` nie ma panelu i nie jest w zakresie. Logo,
  README i wydanie to E5 tego planu. Numerów wersji modów nie podbijasz.

## Stan wyjściowy (co realnie zastajesz)

Wydane wersje: progress 0.9.1, mods 0.5.0, effort 0.4.0, input-router 0.3.0, model-router 0.2.0, browser 0.1.1, research 0.1.2.
Szlak jest we wspólnym kodzie od E2 (2026-12-24, niewydany). Testy z 2026-12-24 na 2.1.355: progress 30, mods 92, effort 83,
input-router 93, model-router 104, browser 33, research 67 i 7, wszystkie bez porażek. Na 2.1.295: mods 92 z 92, progress 29 z 30
(znana: „the bars of RelAI stand plan, agents, cache”); pozostałych pięciu na tej wersji E2 nie uruchamiał.

```
progress/hooks/pane-agents.tsx     # 380 linii: lista agentów z postaciami, zadanie, kroki, koszt
mods/hooks/views.tsx, cockpit.ts   # kokpit: mody, hooki, przełączniki; STACK_BELOW = 49 od E2
effort/hooks/pane.tsx              # karta podpowiedzi wysiłku
input-router/hooks/register.tsx    # 519 linii, panel od ok. 456
model-router/hooks/register.tsx    # 629 linii, dwa panele: od ok. 490 i 583
browser/hooks/register.tsx, research/hooks/register.tsx   # panele od ok. 312 i 272
panel/hooks/trail-draw.tsx         # importuje ./core/trail.mjs, trailkit.mjs, drawnbutton.mjs; w tych modach ścieżka jest ta sama
```

**Czego jeszcze nie ma (zakres tego etapu):** części Szlaku w żadnym z siedmiu modów, kopii `trail-draw.tsx` poza panelem, testu
zgodności tych kopii, wspólnego nagłówka i przycisków w małych panelach.

**Zasady do doczytania z `docs/LEKCJE.md` (pełne brzmienie):** 4, 5, 13, 15.
**Ryzyka etapu:** NW2 i UP1 (tabela w dzienniku); R2, R3 i R7 z sekcji 7 planu.

## Zakres etapu

> **Katalog roboczy tego etapu: `.claude/relai/work/NOWY_WYGLAD/E4/`.** Wszystko tymczasowe — skrypty pomiarowe, zrzuty,
> wyjścia narzędzi — powstaje tam. Artefakt, który z natury musi leżeć **poza** projektem (`%TEMP%`, katalog domowy),
> wpisujesz do wpisu etapu **z nazwy**, a jego nazwę zaczynasz od `relai-`.

**Praca równoległa:** jesteś na własnej gałęzi w osobnym folderze roboczym. Zmieniasz `progress/**`, `mods/**`, `effort/**`,
`input-router/**`, `model-router/**`, `browser/**`, `research/**`, `core/panel/tests/mods-parity.test.js` i ten prompt. W `core/panel/`
możesz dodać nowy plik albo eksport, a istniejący zmieniasz tylko przy usterce i wypisujesz to we wpisie. **`panel/**` nie ruszasz**:
`trail-draw.tsx` należy do E5 panelu, Ty bierzesz jego kopię bez zmian. Kopie rdzenia robi `node core/tools/sync-panel-core.js`. Claude Code 2.1.295 do testów zgodności leży tylko w głównym folderze projektu, nie w Twojej gałęzi:
`<główny folder>/.claude/relai/work/USPRAWNIENIA_PANELU/cli-2.1.295/node_modules/.bin/claude`; tylko uruchamiasz, nic tam nie zapisujesz.

1. **Wspólny plik** — `trail-draw.tsx` skopiowany bajt w bajt do modów, które go używają; `mods-parity.test.js` pilnuje zgodności
   z `panel/hooks/`. Tabela wersji silnika w modzie ma tylko cechy, których ten mod używa.
2. **Panel agentów** — `progress/hooks/pane-agents.tsx`: nagłówki, karta wybranego agenta i lista w stylu Szlaku, z postaciami
   jak dziś.
3. **Kokpit `relai-mods`** — `mods/hooks/views.tsx`: nagłówki, lista modów i hooków jako przystanki, karta oczekującej zmiany.
4. **Effort, Input Router, Model Router, Browser, Research** — panele z ikoną moda, kartą stanu, kaflami liczb i przyciskami
   rysowanymi; w Model Routerze oba panele.
5. **Droga zapasowa** — terminal, VS Code, telefon i 2.1.295 mają te same dane i akcje słowami.
6. **Waga** — każdy panel ≤ 280 tys. znaków i waga ≤ 1 200 na najcięższych danych; test najpierw potwierdza, że program je widzi.
7. **Tester i recenzent** — dwa osobne subagenty: pierwszy pisze testy i podkłada defekty, drugi czyta diff tylko do odczytu.
   Znaleziska WYSOKIE i ŚREDNIE poprawiasz przed zamknięciem.

Kolejność: 1, potem 3 i 2, potem małe panele. Brak czasu albo limitu → kończysz na całych modach i zapisujesz, które zostały.
Rzecz potrzebna spoza listy → sygnał odchylenia: zapisujesz ją we wpisie jako „świadomie odłożone” albo pytasz. Nigdy „przy okazji”.

## Weryfikacja (wszystkie punkty muszą przejść)

Każdy punkt Weryfikacji, który przeszedł, odhaczasz w `PROMPT_ETAP_4.md` (`- [ ]` → `- [x]`)
zaraz po jego sprawdzeniu, nie na końcu etapu; punkt, który nie przeszedł, zostaje pusty.

- [x] Model sesji ma klasę `strong` albo wyższą, a E2 ma status `ZREALIZOWANY`.
- [x] Każdy z siedmiu modów rysuje swój panel częściami Szlaku; test na mod sprawdza dane przed i po zmianie widoku.
- [x] Każdy przycisk sprzed etapu dalej jest i robi to samo: lista przycisków przed i po, porównana skryptem albo testem.
- [x] Wersja słowna każdego panelu ma te same dane i akcje co rysunek.
- [x] Panele przy szerokościach 31, 46, 60 i 94 kolumny: nic nie wychodzi za krawędź; podgląd w Edge, ciemny i jasny; kontrast
      napisów co najmniej 4,5 : 1.
- [x] Najcięższe dane każdego panelu: program je widzi, rysunek < 131 072 znaków, panel ≤ 280 tys. znaków, waga ≤ 1 200.
- [x] Kopie `trail-draw.tsx` są zgodne z `panel/hooks/trail-draw.tsx`; test pada po podłożonej różnicy.
- [x] Testy: jednostkowe sekcji „Mod progress”, „Mod mods”, „Mod effort”, „Mod input-router”, „Mod model-router”, „Mod browser”,
      „Mod research” i „Panel rdzenia” z `test-scope.js plan` (zdanie „Zakres testów: …” przed pierwszą komendą, każdy przebieg
      z `record`); te same mody na 2.1.295, po bieżącej wersji (P-092). Porażki pięciu małych modów na 2.1.295 porównujesz
      ze stanem `main`: nowej nie ma.
- [x] `sync-panel-core.js --check` bez różnic; `claude plugin validate` siedmiu modów bez błędów.
- [x] Raport testera i recenzenta we wpisie: co znaleźli, co poprawione, co zostaje i dlaczego.
- [x] Dowód negatywny: `git diff --stat main` nie pokazuje `panel/` ani `cache-keeper/` poza kopiami generatora; reguły decyzji Input
      Routera i Model Routera bez zmian w diffie.
- [x] Podstawy bezpieczeństwa na zmianie: wzorzec klucza nic nie zwraca, nazwy zadań, plików i stron trafiają do rysunku jako tekst.
      Zależności etap nie dodaje.
- [x] Plik `docs/plany/NOWY_WYGLAD/WPIS_ETAP_4.md` z gotowym wpisem dziennika, lekcjami i listą dla sesji prowadzącej.
- [x] Pełny zestaw jednostkowy raz, przed commitem: `test-scope.js plan --zamkniecie`, komendy z wyniku z `record`. Film i strona
      pominięte (D-97). Nowa porażka nie przechodzi.
- [x] Katalog roboczy `.claude/relai/work/NOWY_WYGLAD/E4/` przejrzany raportem i zmierzony (`find`/`du`); kasuje go sesja prowadząca
      po „tak” Łukasza. Artefakty spoza katalogu wypisane z nazwy.

Obejrzenie w żywej aplikacji i odbiór przez Łukasza robi sesja prowadząca po scaleniu: okno aplikacji jest jedno dla trzech etapów.

## Na koniec (rytuał obowiązkowy — bez tego rytuału etap nie jest ukończony)

Etap idzie równolegle z dwoma innymi, więc wspólne dokumenty zmienia tylko sesja prowadząca. Ty zostawiasz jej komplet w jednym pliku.

1. `STATUS.md` zmienia sesja prowadząca. We `WPIS_ETAP_4.md` podajesz gotową linię statusu i dziennika wdrożenia.
1a. Katalog roboczy: raport z liczbami do wpisu; kasowanie po scaleniu.
2. `WPIS_ETAP_4.md`: wpis wg `SPEC_DZIENNIK.md` (Zrobione / Zweryfikowane — jak dokładnie / Świadomie odłożone / Do zrobienia przez
   człowieka), podpis `Autor: RelAI (<model>) + Lukasz`; pod nim lekcje, pułapki, zmiany do `DESIGN.md` i wpływ na UP1.
3. Bramki manualne: propozycje linii w tym samym pliku.
4. `docs/STATE.md`, `docs/DZIENNIK.md`, `docs/LEKCJE.md`, `docs/PULAPKI.md`, `docs/DECYZJE.md`, `docs/ARTEFAKTY.md`,
   `docs/zasoby/PANEL_RELAI/DESIGN.md`, `CLAUDE.md` i `AGENTS.md`: nie ruszasz ich.
5. Prompt E5 tego planu generuje sesja prowadząca po scaleniu; Ty dopisujesz we wpisie, co E5 zastanie.
6. Commit na własnej gałęzi, conventional po angielsku, z linią `Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>`.
   Zgodę na commity w gałęziach etapów Łukasz dał 2026-12-24. Niczego nie wypychasz i nie scalasz.
