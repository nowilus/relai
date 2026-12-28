# WPIS_ETAP_4 — komplet dla sesji prowadzącej

Gałąź: `claude/wyglad-e4-mody-548e47`, baza `258f66f`. Nic nie wypchnięte, nie scalone i nie wydane.

## Linia do `STATUS.md`

| E4 | Pozostałe mody | ZREALIZOWANY 2026-12-24 | [PROMPT_ETAP_4.md](PROMPT_ETAP_4.md) | siedem modów ma panele w Szlaku, osiem paneli razem; niewydany, w aplikacji jeszcze nieobejrzany |

Dziennik wdrożenia:

- 2026-12-24 — E4 zamknięty na gałęzi: panel agentów, kokpit modów i sześć małych paneli w Szlaku, te same dane i przyciski
  co przed etapem. Obejrzenie w aplikacji po scaleniu.

## Wpis do `docs/DZIENNIK.md`

### 2026-12-24 — NOWY_WYGLAD E4: siedem modów w Szlaku

Autor: RelAI (Opus 5.6) + Lukasz

**Zrobione:**

- Panele siedmiu modów rysują się częściami Szlaku: `relai-progress` (agenci), `relai-mods` (kokpit), `relai-effort`,
  `relai-input-router`, `relai-model-router` (dwa: wybory i modele załogi), `relai-browser`, `relai-research`.
- W agentach i w kokpicie stary widok zostaje dla VS Code, terminala i starszej aplikacji. Pięć małych modów ma jedną
  definicję panelu na wszystkie powierzchnie: gdzie nie ma rysunku, te same części mówią słowami. Kolejność słów i nagłówki
  w terminalu i VS Code trochę się tam zmieniły, dane i przyciski nie.
- Wspólne pliki, takie same w każdym modzie i pilnowane testem: `trail-draw.tsx`, `bar-draw.tsx`, `drawn-fixture.ts` (kopie
  z panelu), `trail-how.ts` (szerokość, wersja, budżet), `trail-rows.tsx` (lista z kilkoma przyciskami w wierszu),
  `trail-fixture.ts` (ławka testowa).
- Ciężkie listy schodzą stopniami. Małe panele: najpierw znika światło pod kursorem, potem rysunki starszych wierszy, na końcu
  wszystkie; nic z treści nie ginie. Agenci: mniej postaci, potem sześciu na grupę z licznikiem „jeszcze N starszych”, na
  końcu stary widok. Kokpit: ponad 30 pozycji dzieli się na strony z przyciskami „Poprzednie” i „Następne”.
- Dwie poprawki po recenzji: wiersz kokpitu mówi „przełączam…”, dopóki CLI pracuje, a karta decyzji pokazuje, co się zmieni,
  nad przyciskami „Tak” i „Nie”.

**Zweryfikowane — jak dokładnie:**

- Mody na 2.1.355, przed etapem → po etapie, 0 porażek: progress 30 → 43, mods 92 → 112, effort 83 → 89, input-router 93 → 101,
  model-router 104 → 111, browser 33 → 39, research 67 → 71. Test na mod porównuje listę przycisków i dane na trzech
  powierzchniach: aplikacja, VS Code i terminal.
- Pełny zestaw jednostkowy: 19 komend, 2437 testów. W przebiegu po trzy komendy naraz trzy testy Mod panel przekroczyły limit
  5 s; Mod panel puszczony sam: 459 z 459. Panelu etap nie zmienił. Strona i film pominięte (D-97).
- 2.1.295, po bieżącej wersji: mods 112 z 112, effort 89 z 89, input-router 101 z 101, model-router 111 z 111, progress 42 z 43
  (porażka „the bars of RelAI stand plan, agents, cache” sprzed etapu). browser 29 z 39 i research 39 z 71: oba mody nie ładują się
  tam w całości, tak samo jak przed etapem, więc padają też ich nowe testy (6 i 4). Innej przyczyny w tych porażkach nie ma.
- Szerokości 31, 46, 60 i 94 kolumny: test liczy najmniejszą szerokość drzewa w każdym stanie panelu, nic nie wychodzi za krawędź;
  model szerokości ma kontrolę pozytywną. Podgląd w Edge bez okna, ciemny i jasny, dla wszystkich ośmiu paneli.
- Najcięższe dane: 50 agentów z krokami 247 023 znaki i waga 985; kokpit ze 135 wierszami, 28 przekazań z jednym otwartym,
  28 wyborów modelu, 12 zadań załogi i 50 obrazów mieszczą się w 280 000 znaków i wadze 1200. Największy rysunek ma około
  15,6 tys. znaków. Test najpierw liczy pozycje, które program widzi.
- Kontrast: panele biorą wyłącznie odcienie słów Szlaku, a te mają co najmniej 4,5 : 1 w stałym teście rdzenia
  (`core/panel/tests/trail.test.js`).
- `sync-panel-core.js --check`: 46 plików zgodnych; `claude plugin validate` siedmiu modów: kod 0, bez błędów, ostrzeżenia
  jak przed etapem.
- `git diff --stat main...HEAD` nie pokazuje `panel/` ani `cache-keeper/`. W routerach diff rusza rysowanie, importy, odczyt wersji
  silnika w `session.start`, podział `summaryOf`/`figuresOf` i dwie nieużywane już stałe; sędzia, progi, trasy i zapisy bez zmian
  (sprawdził też recenzent).
- Wzorzec klucza w pełnym diffie nic nie zwraca, zależności bez zmian. Nazwy zadań, plików i komend idą do rysunku jako kształty
  liter, nigdy jako znaczniki; znak spoza kroju przenosi wiersz do słów.

**Ocena wpływu, tester i recenzent (trzy osobne subagenty):**

- Ocena wpływu przed testami: `core/panel/tests/sync.test.js` wymagał, żeby progress i mods nie miały ikon. Test opisywał stan
  sprzed etapu, dostał nową listę. Sprawdzenie surowych kolorów w kartach agentów objęło teraz trzy powierzchnie zamiast jednej.
- Recenzent: 0 krytycznych, 1 wysokie, 1 średnie, 8 niskich. Poprawione: brak znaku trwającej zmiany w wierszu kokpitu (wysokie),
  przyciski decyzji nad faktami (średnie), ucinany dopisek „named by the caller”, ucinana „suma częściowa”, komenda Bash
  powtórzona w wersji słownej, niejasny komentarz. Zostaje: patrz „Świadomie odłożone”.
- Tester: 27 nowych testów i 62 podłożone wady. 22 z nich nie łapał wcześniej żaden test (np. zaznaczony zły filtr, „Copy path”
  ze złą ścieżką, „Wróć” wyłączający mod); teraz łapie je dopisany test. Niezłapana zostaje jedna: odwrócony kierunek układu karty
  decyzji, bo test widzi kolejność elementów, nie ułożenie. Wady w granicach kryteriów: brak.

**Świadomie odłożone:**

- Napis „Ramka: rysunek” w panelu agentów: w Szlaku „rysunek” oznacza drogę bez ramki. Napis i działanie są z dawnego panelu;
  zmiana słowa to decyzja Łukasza.
- Agent od jedenastego w panelu miał w zwiniętej karcie trzy ostatnie kroki (dawny panel przechodził tam na karty słowne).
  Szlak pokazuje je po rozwinięciu, tak samo dla wszystkich agentów.
- Podział stron kokpitu po równo między grupy: przy jednej długiej grupie stron jest więcej, niż musi.
- Poniżej około 30 kolumn przycisk może wyjść za krawędź, bo pojedynczy rysunek się nie zawija (effort od 30 kolumn w dół,
  model-router od 22). Kryterium etapu zaczyna się od 31.
- Funkcje dłuższe niż 50 linii (`trailAgents`, `trailRows`, `drawPane` w input-router, `drawChoices`): to jeden układ czytany
  od góry do dołu, podział nic by nie uprościł.
- Kokpit słowny z około 130 wierszami w VS Code i w 2.1.295 może przekraczać wagę 1200. Tak było przed etapem.
- browser i research nie ładują się w 2.1.295 (silnik nie zna zdarzenia `agent.report`), więc ich nowych testów tam nie ma jak
  sprawdzić. Stan sprzed etapu.
- Każdy mod niesie własną kopię ikon. Źródła urosły (bajty w gicie, z testami): progress 535 537 → 866 472, mods 245 878 →
  604 166, effort 132 032 → 498 632, input-router 277 133 → 658 456, model-router 281 740 → 662 843, browser 88 527 → 453 420,
  research 107 177 → 295 432. Podział pliku ikon panelu według użycia zmniejszyłby to najbardziej; to zmiana we wspólnym kodzie.

**Do zrobienia przez człowieka:**

- Obejrzenie ośmiu paneli w aplikacji i odbiór (lista niżej).
- Zgoda na scalenie gałęzi. Otwarta od 2026-12-24 (E2).
- Zgoda na skasowanie katalogu roboczego `.claude/relai/work/NOWY_WYGLAD/E4/`.

---

## Lekcje do `docs/LEKCJE.md` (numery nadaje sesja prowadząca)

1. **Ciężar listy mierz przy realnej liczbie wierszy na tej maszynie, zanim wybierzesz układ wiersza.** Kokpit miał 132 pozycje
   (114 instalacji i 18 hooków), a jeden wiersz z przyciskami kosztuje 14–17 tys. znaków, więc budżet kończył się przy 14.
   Zasada: najpierw policz pozycje i znaki jednego wiersza, potem ustal stopnie zapasowe, w których nic z treści nie znika.
2. **Test, który porównuje same klucze przycisków, nie widzi, że przycisk przestał mówić, co się dzieje.** Przełącznik bez słowa
   miał ten sam klucz i skutek, ale trwająca zmiana była niewidoczna. Zasada: dla każdego stanu przejściowego (kolejka, czekanie, błąd)
   test sprawdza słowo, które czyta człowiek.
3. **Zmiana tego, co mod importuje, dotyka testów rdzenia spoza jego folderu.** `sync.test.js` pilnował listy ikon na mod.
   Zasada: przed testami szukasz w `core/panel/tests` nazw plików, które mod zaczął importować.

## Pułapki do `docs/PULAPKI.md` (numery nadaje sesja prowadząca)

- **`Svg` o szerokości 0 odrzuca cały panel:** komunikat „Svg width and height are pixels, at most 4096”, czyli mowa o górnej
  granicy, a powodem jest zero. Pusty rysunek podtrzymujący wysokość ma mieć 1 px. (2.1.355)
- **Zmienna o nazwie `on` w hooku wyłącza cały mod:** „"on" is declared again (shadowed)”. Dotyczy też stałej w środku
  funkcji. Pole obiektu `on:` jest w porządku. (2.1.355; ta sama rodzina co `h`)
- **`ui.press` w teście naciska tylko przyciski moda, nie hooka zapisanego w teście:** drzewo narysowane przez próbny hook można
  czytać i mierzyć, skutek naciśnięcia sprawdza się przez prawdziwy panel moda. (2.1.355)
- **Pierwsze użycie `$` w teście zamyka rejestrację hooków:** `on(...)` po nim rzuca błąd, więc `holdsHere` i `benchOf`
  wołasz na samym początku.

## Zmiany do `docs/zasoby/PANEL_RELAI/DESIGN.md`

- 4.1b, „Gotowe części”: lista z więcej niż jednym przyciskiem w wierszu to `trailRows` z `mods/hooks/trail-rows.tsx`. Przyciski
  stoją obok wierszy, a gdy na sam wiersz zostałoby mniej niż 180 px, schodzą pod nie w całej liście naraz.
- 4.1b, „Droga zapasowa”: rysunek, szerokość i światło ustala jedno miejsce, `howOf` w `trail-how.ts`; budżetu pilnuje
  `withinBudget` (stopnie: światło, rysunki od 13., 9. i 5. wiersza, wszystkie rysunki).
- 5 i 7: wybrana wartość w rysunku ma znak ptaszka i jasny przycisk, w słowach zostaje kropka `●`. Nagłówek grupy ustawień
  mówi po prawej, co jest wybrane.
- 5: strzałki `→` nie ma w kroju. W rysunku stoi „to”, w słowach strzałka.
- 6: karta zawija tytuł do dwóch linii i notatkę do trzech, resztę ucina. Długie zdanie, ścieżka i powód uśpienia idą zwykłym
  tekstem pod kartą.
- 9: lista ponad 30 wierszy dostaje strony (kokpit) albo wiersze słowne w tej samej drodze (routery).

## Ryzyka

- **UP1**, dopisek do „Mitygacja”: NOWY_WYGLAD E4 (2026-12-24): siedem modów bierze rysunek w przycisku i światło pod kursorem tylko
  tam, gdzie silnik je trzyma (`howOf`, próg 2.1.353 dla światła). Na 2.1.295 progress 42 z 43, mods, effort i oba routery bez
  porażek, browser i research nie ładują się jak przed etapem. Otwarte: wygląd na prawdziwej starszej aplikacji.
- **NW2**, dopisek: E4 dodaje w `core/panel/` tylko testy (lista niżej). `trail-draw.tsx`, `bar-draw.tsx` i `drawn-fixture.ts` mają
  teraz kopie w siedmiu modach: jeśli E5 panelu zmieni którykolwiek z nich, test `mods-parity` padnie po scaleniu. To ma się
  stać: kopiujesz plik z `panel/hooks/` do siedmiu modów i puszczasz test.

## Zmiany w `core/panel/` (osobna lista)

- `core/panel/tests/mods-parity.test.js`: siedem modów na liście wspólnych plików, osobna lista plików Szlaku, wyjątek dla
  starszego `drawn-fixture.ts` w cache-keeper, test „każdy mod z kopią jest na liście”, podłożona różnica w ostatnim modzie.
- `core/panel/tests/sync.test.js`: lista ikon na mod zgodna z tym, co mod rysuje.
- Kodu w `core/panel/*.mjs` etap nie zmienił.

## Czego brakuje w `trail-draw.tsx` (plik należy do E5 panelu, nie zmieniałem go)

- Lista nie przyjmuje wiersza z dwoma przyciskami ani treści pod wierszem; dlatego powstał `trail-rows.tsx`.
- Pomocnicze funkcje (światło, pole do kliknięcia) nie są eksportowane, więc `trail-rows.tsx` ma ich krótkie odpowiedniki.
- Przycisk z rysunkiem nie przyjmuje informacji „wybrany” w etykiecie dla czytnika; mówi to nagłówek grupy.
- Komentarze w `bar-draw.tsx` i `drawn-fixture.ts` mówią o trzech kopiach, jest ich więcej.

## Scalenie

- W trakcie etapu na `main` wszedł E3. Scalenie na sucho (`git merge-tree`) tej gałęzi z `main`: bez konfliktów. Testów po scaleniu
  nie uruchamiałem.

## Co zastanie E5 (logo, README i wydanie)

- Siedem modów do wydania, numery wersji nieruszone. Wszystkie urosły o ikony (liczby wyżej).
- Zrzuty paneli modów w README są stare: kokpit, agenci i pięć małych paneli wyglądają inaczej.
- Nowe przyciski dla człowieka: tylko strony w kokpicie, przy ponad 30 pozycjach.

## Bramki manualne (propozycje linii)

- **Obejrzenie paneli siedmiu modów w aplikacji, ciemny i jasny wygląd** · źródło: wpis dziennika 2026-12-24 (E4) · **OTWARTA**
- **Słowo na przełączniku ramki w panelu agentów („Ramka: rysunek”)** · źródło: wpis dziennika 2026-12-24 (E4) · **OTWARTA**

## Lista dla sesji prowadzącej: co sprawdzić w aplikacji

1. Kokpit (`/relai-mods`): przełączenie moda w wierszu pokazuje „przełączam…”, potem zmianę; strony przy pełnej liście; karta
   decyzji ma fakty nad przyciskami; droga nie rwie się przy rozwiniętym wierszu.
2. Agenci (`/relai-agents`): trzy grupy, rozwinięcie kroków, zmiana ramki, ruch tylko u pracujących.
3. Effort, Input Router, Model Router, modele załogi, Browser, Research: każdy przy wąskim i szerokim panelu.
4. Światło pod kursorem i kliknięcie w wiersz kokpitu na całej szerokości.
5. Przełączenie wyglądu aplikacji z ciemnego na jasny przy otwartym panelu.
6. Prostokąty przez UI Automation, jak w E2: podgląd w Edge i test szerokości nie zastępują pomiaru w aplikacji.

## Katalog roboczy

`.claude/relai/work/NOWY_WYGLAD/E4/`: 201 plików, 26 MB. W środku: podglądy z Edge (html i png), dzienniki przebiegów, wycinki diffu
i małe skrypty zapisujące zmiany. Nic nie jest w gicie. Do skasowania po „tak” Łukasza.

Poza katalogiem:

- `C:/Users/Lukasz/AppData/Local/Temp/claude/s/470688473144/scratchpad/`: skrypt testera podkładający wady i jego wyniki, 361 KB.
- Katalogu `cli-2.1.295` tylko używałem, niczego tam nie zapisywałem.
