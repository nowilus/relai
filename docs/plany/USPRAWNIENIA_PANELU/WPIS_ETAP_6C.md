# WPIS_ETAP_6C — komplet dla sesji prowadzącej

Plan USPRAWNIENIA_PANELU, etap E6, część C „Mapa i Pomoc”. Gałąź `claude/panel-e6c-mapa-pomoc-dba455`, baza `2e6f2b7`.
Wspólnych dokumentów i statusu ta część nie ruszała; wszystko, co mają dostać, jest niżej.

## 1. Linia dziennika wdrożenia (`STATUS.md`)

- 2026-12-24 — E6, część C zamknięta na własnej gałęzi: Mapa i Pomoc w stylu Szlaku, start etapu z Mapy, test wagi mapy w częściach
  poniżej sekundy. Mod panel 662/662 na 2.1.355; na 2.1.295 pięć znanych porażek i żadnej nowej. Niewydane.

## 2. Wpis do `docs/DZIENNIK.md`

### 2026-12-24 — USPRAWNIENIA_PANELU E6, część C: Mapa i Pomoc w stylu Szlaku

Autor: RelAI (Opus 5.6) + Lukasz

**Zrobione:**

- Mapa ma scenę z całą drogą planu, kartę pracy tej sesji i kartę aktywnego planu. Etapy, inne plany, przebiegi załogi, koszty
  poza etapem i archiwum to sekcje zwinięte do nagłówka z liczbą, a etapy i plany są wierszami Szlaku.
- „N z M zamkniętych” stoi na karcie planu przy każdej szerokości. Flaga sceny pokazuje je od około 435 px, więc przy 420–430 px
  mówi to karta.
- Odnoga etapu, który nie mieści się na scenie, ma znak na kafelku liczącym ukryte etapy.
- Etap `GOTOWY DO STARTU` uruchamia się z Mapy przyciskiem „Uruchom etap E…”, tą samą kartą i tymi samymi sprawdzeniami co „Teraz”.
  Główny przycisk stoi na pierwszej karcie; po rozwinięciu etapów każdy gotowy ma też własny, spokojny. Gdy ta sesja nie pracuje nad aktywnym planem, przycisku nie ma, a zdanie mówi dlaczego.
- U21: nazwa, status, postęp i koszt planu są tylko na jego karcie. Pod rozwiniętą sekcją ich nie ma.
- Archiwum pokazuje osiem planów zamkniętych ostatnio, starsze po „Pokaż starsze: N”. Gdy rozwinięte sekcje przekroczyłyby budżet
  rysunku, listy przechodzą na słowa, zaczynając od archiwum. Żaden wiersz nie ginie.
- Pomoc ma scenę z tablicą fraz, a frazy są kaflami z dopiskiem „od razu” albo „po „Tak””. „Co robi każda fraza”, ściąga komend
  i opisy modów (U16) są zwinięte. Wyszukiwanie otwiera wszystkie trzy.
- Opis moda w Pomocy mówi, do czego i kiedy go użyć, i prowadzi do formularza na Komendach. Brakujący mod prowadzi do linii instalacji.
- Usterki dawnej Pomocy poprawione przy okazji przebudowy: dwa wiersze `/relai-stage` w `docs/KOMENDY.md` dawały dwa przyciski
  o jednym kluczu, a `/relai-release` (komenda projektu, bez formularza) miała przycisk donikąd. Teraz mówi „wpisujesz w czacie”.
- Aktywny plan, którego nie da się odczytać, ma na Mapie własną kartę z powodem. Dotąd Mapa mówiła wtedy, że planu nie ma.
- Test wagi mapy (ok. 3 s przy limicie 5 s) to sześć testów po 0,2–0,7 s, każdy z kontrolą, że program widzi najcięższe dane.

**Zweryfikowane — jak dokładnie:**

- Mod panel: 662/662 na 2.1.355. Na 2.1.295 (po bieżącej wersji) 657 z 662; pada pięć znanych testów: trzy „the band order”,
  „the plan bar, calm” i „the bar in the tool's own colors”. Po tym przebiegu zmieniły się już tylko dwa pliki testów (nazwa nagłówka
  „Archiwum”); powtórzone na 2.1.295 osobno, 113/113. W pierwszym przebiegu na 2.1.295 test „every one of the 15 commands” przekroczył 5 s
  przy trzech sesjach naraz; sam trwa 1,5 s i w drugim pełnym przebiegu przeszedł.
- Panel rdzenia 377/377 (z `mods-parity.test.js` i `sync.test.js`), Spójność adapterów 3/3. Kopie rdzenia zgodne (46 plików),
  `claude plugin validate panel` przechodzi z ostrzeżeniami. Przebiegi zapisane przez `test-scope.js record`.
- Testy wagi mapy, każdy osobno: 0,2–0,65 s w spokoju, do 0,7 s w pełnym zestawie. Raz, przy obciążonym komputerze, jeden trwał 1,2 s.
- Podgląd prawdziwych danych tego projektu (30 planów, 199 etapów) w Edge bez okna: osiem stanów przy 31, 38, 46, 58, 75 i 94
  kolumnach. Najcięższy (wszystko rozwinięte) ma 277 tys. znaków i wagę 600; żadna zakładka nie oddała sceny. Każdy stan
  obejrzany w ciemnym albo jasnym wyglądzie, Mapa i Pomoc w spoczynku w obu; kontrast policzony dla obu. Po ostatniej poprawce
  ponownie obejrzana Mapa w spoczynku, z całym archiwum i ze wszystkim rozwiniętym.
- Kontrast słów narysowanych: 363 rysunki, 2988 par. Dwa wyniki poniżej 4,5 : 1 to kreda na tablicy Pomocy, którą narzędzie
  porównuje z tłem panelu, a nie z ciemną tablicą, na której stoi.
- Ocena wpływu (osobny subagent): zdanie o braku przycisku kłamało, gdy praca sesji nie była jeszcze wybrana. Poprawione.
  Wzmocniony test przejścia list na słowa i pomocnik `unfoldAll` w `narrow.test.ts`, który przy czterech etapach kończył za wcześnie.
  Dostał ścieżki do pełnego diffu i wyniku planu zamiast wklejki, bo diff ma 170 tys. znaków; pracował obok testera, a pierwsze przebiegi
  robocze były przed nim. Oficjalne przebiegi poszły po jego raporcie.
- Recenzent (osobny subagent, tylko odczyt): 0 wysokich, 4 średnie, 5 niskich. Średnie: powtórzone klucze przy dwóch planach
  z odnogami spoza etapów, stan paczki niewypowiedziany w wąskim panelu, kafel zadania i karta ucinające treść bez pełnej wersji.
  Wszystkie poprawione i mają testy. Niskie też poprawione; jedna (opisy komend modów) jest w spisie „przed → po”.
- Tester (osobny subagent): 40 podłożonych defektów, 20 złapały testy autora, pozostałe łapią testy testera
  (`map-help-edges.test.ts`, 49). Znalazł 0 wysokich, 3 średnie i 5 niskich. Średnie poprawione: `/relai-browser` z ukośnikiem nic nie
  znajdowało, nieczytelny plan był pokazany jako brak planu, a zakładka na skrajnych danych miała 281 tys. znaków przy limicie 280.
  Z niskich poprawione: plan o tej samej nazwie w archiwum i liczba planów ginąca w nagłówku przy 31 kolumnach.
- Podstawy bezpieczeństwa: wzorzec klucza nic nie zwraca, zależności bez zmian. Nazwy i treść dokumentów idą do rysunku jako kształty
  liter albo `Text`; do komendy trafia tylko numer etapu, przez tę samą kartę co z „Teraz”.

**Świadomie odłożone:**

- `pane-frame.tsx`: nowy eksport `viewOf` (lista albo `TabView`). Jest poza listą plików wspólnych z promptu, bo bez niego
  `register.tsx` urósłby ponad 798 linii. Części A i B mogą mieć własną wersję; przy scaleniu zostaje jedna.
- Przyciski „Otwórz” w ściądze i przy modach są zwykłymi przyciskami aplikacji: narysowany kosztuje ok. 4,5 tys. znaków, a wyszukanie
  jednej litery otwiera 25 wierszy naraz.
- Funkcja `endOf` (wysokość elementu w panelu) stoi teraz w `map-fixture.ts` i w `now-tab.test.ts`. Połączenie dotknęłoby testu
  zakładki „Teraz”; do zrobienia przy domknięciu E6.
- Karta wycina nazwę planu dłuższą niż dwie linie przy 31 kolumnach (tak samo „Teraz”). Pełna nazwa jest w opisie dostępności.
- Z raportu testera, niskie: po zamknięciu ostatniego gotowego etapu poza panelem klik słusznie odmawia, ale Mapa pokazuje go do
  odświeżenia; dwa wiersze o tym samym numerze w jednym `STATUS.md` dają dwa przyciski o jednym kluczu; bez pluginu relai Mapa,
  tak jak „Teraz”, pokazuje przycisk startu; 120 zadań załogi i 40 etapów przy 31 kolumnach kończy się „Zwiń wszystko”.
- Mapa proponuje start gotowego etapu także wtedy, gdy inny jest w toku. Tak pracuje ten plan (E6 i E7), a karta mówi, który etap rusza.
- Osierocone po starej Mapie: `segmentText` i `hoverSegments` w `core/panel/charts.mjs` oraz wpisy `map-*` i `phrases-*` w `HEADINGS`
  (`theme.mjs`). Do usunięcia przy domknięciu razem z `headingArt`.
- `README.md` (sekcja „Mody” w Pomocy) i `docs/KOMENDY.md` (brak startu etapu z Mapy) opisują stary układ: krok 3 domknięcia E6.

**Do zrobienia przez człowieka:**

- Obejrzeć obie zakładki w aplikacji po scaleniu (lista w sekcji 7).

## 3. Weryfikacja części C

- [x] Model sesji ma klasę `strong` albo wyższą (Opus 5.6), a E5 ma status `ZREALIZOWANY`.
- [x] Spis „przed → po”: sekcja 4; testy `map-help.test.ts`, „before → after”, z podłożonym przypadkiem, który musi paść.
- [x] Każdy punkt zakresu ma test zachowania: start z Mapy, U21, „N z M”, odnoga ukrytego etapu, U16, wyszukiwanie, waga.
- [x] Przy 31 kolumnach pytanie i pierwszy przycisk stoją bez przewijania, ze sceną (obie zakładki, próg 480 px).
- [x] Najcięższe dane: program je widzi, rysunek < 131 072 znaków, zakładka ≤ 280 tys. znaków, waga ≤ 1 200.
- [x] Stan z 0.26.1 (zapisana zakładka, rozwinięcia) otwiera się bez błędu; te zakładki nie miały filtra. Kształt
      czekającej karty się nie zmienił, pilnują go dotychczasowe testy (`clicks`, `pane-strip`).
- [x] Podgląd w Edge przy sześciu szerokościach od 31 do 94 kolumn, ciemny i jasny; kontrast napisów co najmniej 4,5 : 1.
- [x] Testy: „Mod panel” i „Panel rdzenia” z `test-scope.js plan`, każda sekcja z `record`; panel także na 2.1.295, bez nowej porażki.
- [x] `sync-panel-core.js --check` bez różnic; `claude plugin validate panel` bez błędów; `mods-parity.test.js` przechodzi.
- [x] Raport testera i recenzenta we wpisie (sekcja 2).
- [x] Dowód negatywny: `git diff --stat main...HEAD` pokazuje tylko `panel/`, `core/panel/` i ten wpis, bez zakładek innych części.
- [x] Podstawy bezpieczeństwa na zmianie.
- [x] Wpis części z kompletem dla sesji prowadzącej.
- [x] Katalog roboczy zmierzony, artefakty spoza niego wypisane (sekcja 12).

## 4. Spis „przed → po”

| Mapa 0.26.1 | Dziś |
|---|---|
| Karta „Ta sesja” z nazwą, stanem i kosztem | `map-session`, karta Szlaku; przy planie ma też start etapu |
| Paczki odnogi | sekcja „Paczki odnogi”, zwinięta; w wąskim panelu słowami, z pełną nazwą |
| Plan: nazwa, status, postęp, koszt, odnogi | `map-plan`, jedna karta, raz |
| Pasek segmentów planu z dymkiem | zastąpiony sceną i listą etapów (te same stany słowem i ikoną) |
| Etap: nazwa, status, koszt, „Rozwiń” | wiersz listy; naciśnięcie rozwija |
| Etap rozwinięty: koszt modeli, odnogi, zadania załogi | bez zmian, pod wierszem |
| Odnogi spoza etapów planu | bez zmian, pod listą etapów |
| Inne plany, archiwum | wiersze; archiwum po osiem, starsze przyciskiem |
| Przebiegi załogi: fale, zadania, „Zaznacz” | kafle; naciśnięcie zaznacza, zaznaczone zadanie ma pełny opis |
| Scal, Rozdziel, Usuń przypisanie, Przypisz do etapu, Wyczyść | bez zmian, te same klucze |
| Edytuj skład, rola, narzędzie, model, Zatwierdź, Porzuć | bez zmian, te same klucze |
| Poza etapem: dwie grupy, koszt, liczba wywołań | bez zmian, zwinięte |
| Ostrzeżenie o uszkodzonym pliku scaleń | bez zmian |
| Skąd koszty i z kiedy cennik | stopka |
| (nie było) | start etapu, znak odnogi ukrytego etapu |

| Pomoc 0.26.1 | Dziś |
|---|---|
| Wyszukiwanie | to samo pole; otwiera wszystkie sekcje |
| Podpowiedź o klawiszach 1–7 | ostatnia linia zakładki |
| Fraza jednym kliknięciem | kafel z „od razu” albo „po „Tak”” |
| Fraza do uzupełnienia: pole, podgląd, „Przygotuj…” | bez zmian |
| Co robi fraza | skrót na kaflu, całość w „Co robi każda fraza” |
| Ściąga komend z „Formularz” | sekcja zwinięta, „Otwórz” |
| Mod: do czego, kiedy, komendy | sekcja zwinięta, jeden „Otwórz” na mod |
| „Formularz” osobno dla każdej komendy moda | kafle modów na Komendach; w Pomocy mod otwiera pierwszą albo wyszukaną |
| Opis każdej komendy moda | Komendy; wyszukiwanie w Pomocy dalej po nim trafia |
| Linia instalacji brakującego moda | „Jak go dodać” prowadzi do formularza z linią i „Kopiuj polecenie” |

## 5. Lekcje i pułapki (propozycje)

- **Nazwa zmiennej w `register.tsx` nie może powtórzyć nazwy atomu stanu.** `const view` przesłoniło atom `view`, a walidator odrzucił cały
  mod. Objaw: `claude plugin validate` pada, choć testy przechodzą. Dotyczy każdej części, która dotyka tej linii.
- **Rysunek ucina po cichu.** Karta ma trzy linie faktów, kafel dwie, wiersz jedną. Element, którego nie da się nacisnąć, nie ma jak
  pokazać reszty. Zasada: gdy treść się nie mieści (`measure`, `wrap`), pełne słowa stoją pod rysunkiem.
- **Pierwszy przycisk mierz na każdej zakładce, nie tylko na wzorze.** Mapa miała go na 544 px, Pomoc na 564 px przy progu 480,
  bo nad nim stały zdania objaśniające i druga karta.
- **Dane testu muszą mieć formę, którą czyta program.** Plik `STATUS.md` w teście archiwum miał status w linii, której parser nie zna,
  więc plany sortowały się po nazwie, a test wyglądał na usterkę kodu.
- Wiersz listy Szlaku to ok. 5,7 tys. znaków rysunku, słowami 0,8 tys. Lista ponad ok. 20 wierszy potrzebuje drogi słownej.
- **Klikanie po stanie podanym przez `on('state.set')` wymaga `ui.redraw()`.** Podstawiony stan się zmienia, ale panel w teście o tym nie wie.
- **Silnik dokłada do drzewa ok. 1–1,5 tys. znaków.** Zakładka zmierzona na 279,9 tys. dochodzi do 281 tys. `wholePane` zostawia teraz 2 tys.
  wolnych znaków, także dla „Teraz” i Komend.
- **`isDrawingEngine` nie działa bez planu.** Poznaje silnik po słowach paska planu; bez planu trzeba pytać badaną kartę.
- Powtórka L-0116: kilka skryptów z backslashem poszło heredokiem mimo ostrzeżeń strażnika. Tekst doszedł bez zmian.

## 6. Zmiany do `docs/zasoby/PANEL_RELAI/DESIGN.md` (4.1b)

- Sekcje Mapy są domyślnie zwinięte, z liczbą w nagłówku; główny przycisk stoi na pierwszej karcie, nie w rozwiniętej liście.
- Zakładka, która nie mieści się w budżecie, najpierw oddaje scenę, potem przechodzi listami na słowa (najdalsze od pracy najpierw).
  Komunikat „za dużo sekcji” zostaje na sam koniec.
- Fakt ucięty przez kartę stoi w całości pod nią; ucięty wiersz mówi całość po rozwinięciu, ucięty kafel po zaznaczeniu.
- Odnoga ukrytego etapu: znak na kafelku, który liczy ukryte etapy.
- Kafel frazy mówi „od razu” albo „po „Tak””; barwa jest dodatkiem.

## 7. Co sprawdzić w aplikacji (propozycje linii bramek manualnych)

- **Mapa: start gotowego etapu z karty i z listy, „Tak” i „Nie”** · źródło: wpis dziennika 2026-12-24 (E6C) · **OTWARTA**
- **Mapa: rozwinięcie wielu planów naraz, płynność i przejście list na słowa** · źródło: wpis dziennika 2026-12-24 (E6C) · **OTWARTA**
- **Mapa: znak odnogi na kafelku liczącym ukryte etapy jest zrozumiały** · źródło: wpis dziennika 2026-12-24 (E6C) · **OTWARTA**
- **Pomoc: wyszukiwanie jednej litery, płynność pisania** · źródło: wpis dziennika 2026-12-24 (E6C) · **OTWARTA**
- **Obie zakładki: jasny i ciemny, wąski panel i trzy panele obok siebie** · źródło: wpis dziennika 2026-12-24 (E6C) · **OTWARTA**

## 8. Ryzyka

- **NW1** — zostaje otwarte do obejrzenia w aplikacji. Obie zakładki mają test 31 kolumn ze sceną: pierwszy przycisk i „Tak” nad 480 px.
- **UP1** — zostaje otwarte. Test porównuje listę przycisków na desktopie, w terminalu i w VS Code; na każdej powierzchni jest ta sama.

## 9. Zmiany w `core/panel/`, wypisane osobno

- `scene-map.mjs` (istniejący): odnoga dostaje opcjonalne `at`, numer etapu w planie; znak staje na kafelku liczącym ukryte etapy.
  Usterka: odnoga ukrytego etapu nie miała na scenie żadnego śladu. Bez `at` scena rysuje to samo co dotąd.
- `tests/scene-map-hidden.test.js` (nowy).
- Kopie w `panel/hooks/core/`: nowe `scene-map.mjs` i `scene-help.mjs`.

## 10. Wybory rozstrzygnięte bez Łukasza (D-100)

- Napis „Uruchom etap E…”, ten sam co na „Teraz”, zamiast „Start etapu…”: jedna akcja ma jedną nazwę.
- Etapy zostają zwinięte jak dotąd (Z14), dlatego start stoi na karcie.
- Wykres udziału kosztu w wierszach odrzucony: chorągiewka zachodzi na notkę, a koszt jest liczbą.
- „Formularz” przy każdej komendzie moda przeniesiony na Komendy, żeby Pomoc nie powtarzała tej zakładki (U16).
- Tytuł „Gotowe frazy” zamiast „Jednym kliknięciem”: część fraz po kliknięciu czeka na „Tak”.

## 11. Scalanie

- `register.tsx` ma 798 linii. Wspólne linie: import `viewOf`, wyrażenie `shownTab` i `...viewOf(shownTab)`. Propozycja dla trzech części
  leży w notatce `E6C-register-wspolne-linie.md` we wspólnym folderze sesji.
- `pane-frame.tsx`: poza `viewOf` także zapas 2 tys. znaków (`isFree`) przy sprawdzaniu, czy zakładka się zmieści.
- `narrow.test.ts` i `skin.test.ts`: linie Mapy i Pomocy oraz limit rund w `unfoldAll` (4 → 12). Lista `TRAIL` w `skin.test.ts` po scaleniu ma objąć wszystkie zakładki.
- Kopie rdzenia po scaleniu: `node core/tools/sync-panel-core.js`, potem `--check`.

## 12. Katalog roboczy

`.claude/relai/work/USPRAWNIENIA_PANELU/E6/C/`: ok. 1470 plików, 95 MB. Są w nim strony i zrzuty podglądu (38 MB), dwa profile Edge
(26 MB), kopie moda do szybkich przebiegów, skrypty edycji `ed*.mjs` i katalog `tester/` (3 MB). Nic nie jest potrzebne po scaleniu;
kasowanie po „tak” Łukasza.

Artefakty spoza katalogu:

- `C:\Users\Lukasz\AppData\Local\Temp\claude\s\376904587465\scratchpad\`: wyniki przebiegów (`p1`–`p7.txt`, `p295*.txt`, `core*.txt`,
  `adapt.txt`, `val.txt`, `base.txt`), `diff.txt`, `plan*.txt`, `m.png`,
- `E6C-register-wspolne-linie.md` we wspólnym folderze notatek sesji.
