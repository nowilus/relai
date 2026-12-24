# WPIS_ETAP_5 — komplet dla sesji prowadzącej

Plan USPRAWNIENIA_PANELU, etap E5 „Teraz” i Komendy. Gałąź `claude/panel-e5-teraz-komendy-8fd33c`, baza `258f66f`.
Wspólnych dokumentów i statusu ten etap nie ruszał; wszystko, co mają dostać, jest niżej.

## 1. Linia statusu i dziennika wdrożenia (`STATUS.md`)

Wiersz tabeli:

| E5 | „Teraz” i Komendy | ZREALIZOWANY 2026-12-24 | [PROMPT_ETAP_5.md](PROMPT_ETAP_5.md) | „Teraz” pierwsza i domyślna, Komendy w kaflach, zakładki z ikoną, wszystko w Szlaku; niewydany, wyjdzie z wydaniem 2 (E6) |

Dziennik wdrożenia:

- 2026-12-24 — E5 zamknięty na własnej gałęzi: panel otwiera się na „Teraz”, komendy są kaflami, siedem zakładek ma ikony.
  Mod panel 558/558 na 2.1.355; na 2.1.295 pięć znanych porażek i żadnej nowej. Niewydany. Zostaje obejrzenie w aplikacji i odbiór po scaleniu.

## 2. Wpis do `docs/DZIENNIK.md`

### 2026-12-24 — USPRAWNIENIA_PANELU E5: „Teraz” na wejściu, komendy w kaflach

Autor: RelAI (Opus 5.6) + Lukasz

**Zrobione:**

- Panel otwiera się na nowej zakładce „Teraz”: scena drogi, karta etapu z punktami weryfikacji i jednym głównym przyciskiem,
  kafle kosztu, najbliższego limitu, zmienionych dokumentów i postępu planu. Każdy kafel prowadzi do swojej zakładki.
- Projekt bez planu ma pole „Co ma powstać” i „Przygotuj plan…”. Zdanie idzie do czatu dopiero po „Tak”, jako tekst w jednej linii.
- Scena pokazuje, kto teraz pracuje: Claude i agenci tej sesji. Agent zatrzymany z zewnątrz znika z niej po 20 minutach.
- Komendy: scena, trzy polecane, trzy grupy i mody jako kafle klikane w całości. Otwarta jest jedna grupa naraz, bo wszystkie
  razem przekroczyłyby budżet rysunku. Formularz stoi nad kaflami, także gdy otworzyła go Pomoc.
- Brakujący mod otwiera się na linię instalacji z „Kopiuj polecenie” i zdaniem, co zrobić potem.
- Formularz strażnika cache mówi po polsku, co zmienia, i pokazuje obecną wartość przy polu. Wartości komendy bez zmian.
- Pasek zakładek z ikonami, klawisze 1–7. Poniżej około 55 kolumn dwa rzędy z pełnymi słowami, więc żadne się nie ucina.
- W wąskim panelu karta pytająca pokazuje nad „Tak” ostrzeżenia i początek tekstu, który pójdzie do czatu (do 110 znaków,
  z dopiskiem „całość pod przyciskami”), a szczegóły i pełny tekst pod przyciskami. Karty zapisujące na dysku mają wszystkie
  fakty nad przyciskami.
- Gdy zakładka Komend jest pełna, scena oddaje kolejne półki, zaczynając od modów, i zostaje na miejscu. Układ nie skacze po
  otwarciu grupy „Mody” ani formularza.

**Zweryfikowane — jak dokładnie:**

- Mod panel: 558/558 na 2.1.355. Na 2.1.295 553 z 558; pada pięć znanych testów: trzy „the band order”,
  „the plan bar, calm” i „the bar in the tool's own colors”.
- Pełny zestaw jednostkowy zamknięcia, bez Strony i Filmu (D-97): 19 komend, 2461 testów, 0 porażek; w tym Panel rdzenia 360/360,
  Spójność adapterów 2/2.
- Kopie rdzenia zgodne (46 plików), `plugin validate panel` przechodzi z ostrzeżeniami. Uwagi typów w kodzie moda są te same co
  przed etapem, żadnej nowej.
- Podgląd prawdziwych drzew obu zakładek w Edge bez okna: sześć stanów (Teraz, pytanie, bez planu, Komendy, formularz, brak moda)
  przy 31, 38, 46, 60, 75 i 94 kolumnach, w ciemnym i jasnym wyglądzie. Znalezione i poprawione: ucięty nagłówek „Porządek
  i bezpieczeństwo” i ucięte zdanie o planie przy 31 kolumnach.
- Kontrast słów narysowanych w tych drzewach: 377 rysunków, 3344 pary barwy z podłożem, 0 poniżej 4,5 : 1.
- Przy 31 kolumnach ze sceną „Tak” i „Wróć do etapu…” kończą się powyżej 480 px (model układu w teście); kontrola z za wysoką
  sceną pada.
- Najcięższe dane: 40 etapów, 60 punktów, 24 agentów i 14 planów do wyboru; każda grupa komend z otwartym formularzem i czekającą
  kartą. Test najpierw liczy, co program widzi, potem sprawdza trzy granice.
- Czas rysowania zakładki przy 94 kolumnach: „Teraz” 22 ms, Komendy 18 ms, pozostałe 11–15 ms.
- Ocena wpływu (osobny subagent, przed testami): dwie sprawy średnie, obie poprawione. Agenci zatrzymani z zewnątrz zostawali
  na scenie, a z zakładki za ciężkiej po `/relai-clean` nie było wyjścia.
- Recenzent (osobny subagent, tylko odczyt): WARN, 0 wysokich, 1 średnia, 8 niskich. Średnia: w wąskim panelu tekst idący do czatu
  stał pod „Tak”; poprawiona. Z niskich dwie zostają (niżej), reszta poprawiona.
- Tester (osobny subagent): 35 podłożonych defektów, 18 złapały testy autora, 16 z pozostałych łapią testy testera, dziś w zestawie.
  Ostatni (przewinięcie do formularza) da się sprawdzić tylko na żywo. Znalazł 3 usterki wysokie: Pomoc bez ikon, lista
  `/relai-clean` niedziałająca od 18 grup i testy, które nie zauważyłyby wyłączonego rysunku. Wszystkie poprawione. Z pięciu
  średnich poprawione też wszystkie: „Tak” na karcie nowego planu poza ekranem, odnoga podpisana jak plan, limit po godzinie
  odnowienia, scena Komend znikająca po otwarciu „Modów” i za słaby test wagi.
- Dowód, że nowe testy pilnują: wyłączony rysunek pada w 8 testach, a Komendy bez oddawania półek w teście sceny (z podłożonym defektem pada).
- Wzorzec klucza w zmianie nic nie zwraca, zależności bez zmian.

**Świadomie odłożone:**

- „Z tego na ten etap” i liczba zmienionych dokumentów odświeżają się po turze, koszt sesji na bieżąco. Odświeżanie w trakcie
  tury pytałoby gita po każdym kroku.
- Bardzo wolny git (sekundy) opóźni otwarcie „Teraz”, tak jak dziś Dokumenty. Limit 8 s chroni panel przed zniknięciem.
- Po otwarciu listy planów przy bardzo wielu planach do wyboru (tester: 30, przy 20 jeszcze nie) „Teraz” pokazuje „za dużo
  sekcji” z przyciskiem zwinięcia. Panel nie znika, więc zostaje.
- Przewinięcie panelu do formularza po kliknięciu kafla nie ma testu: zestaw testowy nie widzi `ui.scroll`. Do obejrzenia
  w aplikacji.
- Dymki z treścią poszczególnych punktów etapu zniknęły razem ze starym paskiem. Karta pokazuje kółka i nazwę bieżącego albo
  następnego punktu.
- Sesja, która wybrała inny niż aktywny plan, nie dostaje na „Teraz” przycisku startu; zdanie obok mówi dlaczego (tak było dotąd).
- Świnka na zakładce „Oszczędności” dotyka nóżkami napisu. Rysuje to `trail-draw.tsx`, wspólny z siedmioma modami, więc bez zmiany.
- Zastane, poza zakresem: wysłanie z karty nie sprawdza, czy silnik odrzucił tekst (`drop`, P-090).
- Opisy panelu w `docs/KOMENDY.md`, `README.md` i manifestach mówią jeszcze o „Teraz” jako pasku: do wydania 2 (E6).

**Do zrobienia przez człowieka:**

- Obejrzeć obie zakładki w aplikacji po scaleniu (lista w sekcji 6).

## 3. Lekcje (propozycje do `docs/LEKCJE.md`)

- **Test, który szuka elementu po kluczu, nie widzi samego `Text`.** `ui.find` znajduje `Box`, `Button`, `Input` i `Svg`; `key` na
  `Text` jest dla niego niewidoczny. Trzy testy padły po zamianie `<Box key><Text>` na `<Text key>`, choć panel rysował dobrze.
  Zasada: element, do którego sięga test albo inny moduł, ma klucz na `Box`.
- **Zmiana zakładki domyślnej przesuwa liczniki w testach innych zakładek.** „Teraz” pyta gita i czyta cennik, więc testy
  liczące odczyty od otwarcia panelu widziały cudze. Zasada: licznik zeruje się tuż przed zdarzeniem, które mierzy.
- **Test z dziesiątkami szerokości dziel na części.** Limit silnika to 5 s na test; dwa testy przechodziły w spokoju, a padały
  przy obciążonym komputerze. Rysowanie trwało 11–22 ms, wolne było samo powtarzanie.
- **Pomiar szerokości po etykiecie przycisku kłamie, gdy przycisk jest rysunkiem.** Trzeba brać szerokość rysunku
  (`drawnCells` w `panel/hooks/drawn-fixture.ts`).
- **Test, który przyjmuje drugą postać słowami, nie zauważy, że rysunek przestał działać.** Tester wyłączył rysowanie w całości
  i wszystko przeszło. Zasada: obok testów, które ustępują przed słowami, stoi jeden, który na bieżącej wersji wymaga rysunku,
  a o wersji silnika dowiaduje się skądinąd niż z badanego kodu (`tabs-drawn.test.ts`).
- **Przed usunięciem części wspólnego obiektu szukaj też destrukturyzacji.** `icon` i `mark` wyglądały na nieużywane, bo
  szukałem `p.icon`; Pomoc brała je przez `const { icon } = p` i przestała się rysować. Złapał to tester.
- **Świat testowy nie może podawać nowszej wersji, niż ma silnik.** Panel wierzy podanej wersji i używa własności, których
  2.1.295 nie zna, więc silnik odrzuca całe drzewo. Wygląda to jak usterka panelu, a jest usterką testu (`versionFor`).
- Powtórka L-0116 i L-0130: dwa razy heredoc z backslashem w powłoce (ostrzeżenie strażnika, bez szkody). Raz zbłąkane `cat`
  bez wejścia zatrzymało polecenie na 120 s: polecenia czytające wejście dostają `</dev/null`.

## 4. Pułapki (propozycje do `docs/PULAPKI.md`)

- **`plugin test`: `find({ key })` nie zwraca `Text`.** Jak wyżej; objaw to `undefined` przy tekście widocznym na ekranie.
- **Obszar kliknięcia Szlaku leży w `position: absolute`.** Model układu w teście, który liczy takie dzieci do wiersza, zgłasza
  wyjście poza kafel, którego nie ma; trzeba je mierzyć osobno, względem rodzica (`narrow.test.ts`, `isOver`).
- **Kropka przed pierwszym commitem:** `git diff HEAD` w repozytorium bez commita kończy się kodem 128 i słowem `HEAD` w błędzie;
  to nie jest brak gita.

## 5. Zmiany do `docs/zasoby/PANEL_RELAI/DESIGN.md` (4.1b)

- „Teraz” i Komendy stoją na samym panelu, bez kartki: kartka rysuje treść dwa razy, a scena i kafle zjadłyby budżet.
- Pasek zakładek: jeden rząd, gdy wszystkie słowa mieszczą się przy 8,6 px, inaczej dwa rzędy pełnych słów (próg około 55 kolumn).
- Komendy: jedna grupa otwarta naraz. Zmierzone: siatka grupy 22–60 tys. znaków, wszystkie razem ponad 280 tys.
- Kolejność karty w wąskim panelu: karta etapu — ostrzeżenia, pytanie, przyciski, szczegóły; każda inna karta — treść nad „Tak”.
- Kafel niedostępnej komendy albo moda: barwa kamienna i słowa, dlaczego; nadal się otwiera.
- Nagłówek przy szerokości poniżej 270 px bierze krótką nazwę grupy zamiast wielokropka.

## 6. Co sprawdzić w aplikacji (propozycje linii bramek manualnych)

- **Kliknięcie kafla komendy przewija panel do formularza** · źródło: wpis dziennika 2026-12-24 (E5) · **OTWARTA**
- **„Teraz” i Komendy w aplikacji: wygląd, reakcja pod kursorem, jasny i ciemny, szeroki panel i trzy panele obok siebie** ·
  źródło: wpis dziennika 2026-12-24 (E5) · **OTWARTA**
- **Klawisze 1–7 na rysowanych zakładkach: czy działają i czy plakietki aplikacji ich nie zasłaniają (P-093)** · źródło: wpis
  dziennika 2026-12-24 (E5) · **OTWARTA**
- **„Przygotuj plan…” w projekcie bez planu: pole, karta, „Tak”** · źródło: wpis dziennika 2026-12-24 (E5) · **OTWARTA**
- **Postać agenta na scenie „Teraz” pojawia się i znika z prawdziwym subagentem** · źródło: wpis dziennika 2026-12-24 (E5) ·
  **OTWARTA**
- **Formularz strażnika cache pokazuje prawdziwe obecne ustawienie** · źródło: wpis dziennika 2026-12-24 (E5) · **OTWARTA**

## 7. Ryzyka

- **NW1** — zostaje otwarte do obejrzenia w aplikacji. Nowe zabezpieczenie: stały test całej zakładki przy 31 kolumnach, z kartą
  i bez niej, nie tylko samych części.
- **NW2** — bez zmian.
- **UP1** — zostaje otwarte. Obie zakładki mają drugą postać słowami, z tymi samymi kluczami i klawiszami; na 2.1.295 zostaje pięć
  znanych porażek, żadnej nowej.

## 8. Zmiany poza `panel/`, wypisane osobno

- `core/panel/commands.mjs`: wyłącznie polskie etykiety formularza strażnika cache (U22). Wartości, wzorce i komendy bez zmian.
- `core/panel/tests/sync.test.js`: lista plików ikon panelu ma też `icons-panel.mjs`, bo panel zaczął go rysować.
- `panel/hooks/trail-draw.tsx` i `core/panel/trail.mjs`: **bez zmian**, kopia w drugiej sesji zostaje zgodna.
- Kopie generatora w `panel/hooks/core/`: nowe `agentart`, `agentfigure`, `icons-panel`, `mascots`, `scene-commands`, `scene-now`;
  zmienione `commands`.

## 9. Co zastanie E6

- `TabView { scene, body }` (`pane-parts.tsx`): zakładka oddaje scenę jako funkcję budżetu, a `wholePane` (`pane-frame.tsx`) rysuje ją
  na końcu i opuszcza pierwszą. Przeniesienie kolejnej zakładki to zwrócenie `TabView` zamiast listy.
- `Parts` ma `draw` (części Szlaku), `act` (przycisk rysowany albo zwykły), `stripHead` i `px`. `icon()` i `mark()` zostają, bo rysuje nimi Pomoc.
- Wzory: `pane-now.tsx` (karta i kafle), `pane-commands.tsx` (siatki i grupy), `command-form.tsx` (formularz).
- Pamięć zakładek: slot `figures` (koszt etapu, dokumenty) obok `now`; `keeper` trzyma ustawienia strażnika.
- Stara kartka (`sheet`) i nagłówki `headingArt` służą już tylko pięciu zakładkom, które przerabia E6; potem można je usunąć.
- `register.tsx` ma 798 linii przy limicie 800: nowe rzeczy w osobnych plikach.
- Testy: `commands-fixture.ts` (`pressCommand`, `showCommand`), `drawn-fixture.ts` (`tileSays`, `drawnCells`, `wordsOf`),
  `tabs-fixture.ts` (cały świat projektu i sesji, `isDrawingEngine`, `versionFor`).
- Połączenie Kosztów z Oszczędnościami zmieni liczbę zakładek: `tabRows` liczy rzędy sam, klawisze idą po kolei.

## 10. Katalog roboczy

`.claude/relai/work/USPRAWNIENIA_PANELU/E5/`: około 420 plików, 41 MB. Są w nim zrzuty i strony podglądu, wyniki testów, skrypty `drzewa.mjs`
i `kontrast.mjs` oraz katalog `tester/`. Nic nie jest potrzebne po scaleniu; kasowanie po „tak” Łukasza.

Artefakty spoza katalogu:

- `C:\Users\Lukasz\AppData\Local\Temp\claude\s\759375949884\scratchpad\`: skrypty edycji `ed1.mjs`–`ed22.mjs`, `codemod.mjs`,
  `bench.mjs`, `fix4.mjs`, `s5.mjs`, `wpis1.mjs`–`wpis4.mjs`,
- `/tmp/relai-ed.mjs` (katalog tymczasowy Git Bash, 510 bajtów).

## 11. Scalanie

Próba na sucho (`git merge-tree`) z `main` na `3413aa3`: **jeden konflikt**, `core/panel/tests/sync.test.js`, test „a mod carries only
the icons it draws”. Rozwiązanie: wersja z `main`, a w linii panelu dopisane `'icons-panel.mjs'`:

```js
assert.deepEqual(icons('panel/hooks/core'), ['icons-commands.mjs', 'icons-mods.mjs', 'icons-panel.mjs']);
```

Po scaleniu: `node core/tools/sync-panel-core.js --check` i cały `plugin test panel`. Na `main` doszła poprawka `3413aa3` (model etapu
otwieranego obok), która rusza `next-step.ts` i `stage-session.ts`; pliki scalają się same, ale razem nie były testowane.
