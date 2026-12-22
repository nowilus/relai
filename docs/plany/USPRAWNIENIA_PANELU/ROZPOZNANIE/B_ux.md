# B. Przegląd UI i UX moda `relai-panel`

Data: 2026-12-22. Zakres: tylko rozpoznanie, bez zmian w kodzie.

**Podstawa.** Kod widoków `panel/hooks/*`, teksty w `core/panel/*`, `DESIGN.md`, lokalny przewodnik silnika (`ROZPOZNANIE/reference.md`), zrzuty. Pełne zrzuty panelu pochodzą z 2026-10-15, zrzut Oszczędności z 2026-11-11. Nie pokazują więc grupy „Mody”, sekcji modów w Pomocy ani późniejszych formularzy. Panelu nie uruchamiałem i testów nie puszczałem. Strony code.claude.com nie czytałem, wystarczył lokalny przewodnik. Sformułowanie „fakt” oznacza, że rzecz wynika z kodu albo zrzutu; ocena jest oznaczona jako opinia.

Skróty ścieżek: `register`, `pane-*`, `band`, `pane-io` to pliki w `panel/hooks/`; `phrases.mjs`, `plan-state.mjs` to pliki w `core/panel/`.

## B1. Mapa panelu

Panel otwiera komenda `/relai-panel` (register:846) albo przycisk „Wybierz pracę…” na pasku planu, widoczny tylko przy niewybranej pracy sesji (band:38–39). Nad każdą zakładką stoją tytuł i sześć zakładek. Czekająca karta potwierdzenia zajmuje górę arkusza, a linia wyniku („Wysłano…”, błąd) stoi pod arkuszem.

| Zakładka | Co pokazuje | Akcje |
|---|---|---|
| Komendy (domyślna) | „Teraz” (plan, etap, segmenty, „Ta sesja”), dwie polecane komendy, trzy grupy, zwinięta grupa „Mody” | Start etapu…, Zmień pracę, Otwórz → formularz → Wyślij / Przygotuj; Kopiuj prompt; lista sprzątania |
| Koszty | suma sesji, trzy kafle, progi limitów, zwinięte: Etapy, Wywołania, Agenci, Modele, Cennik | próg limitu, Rozwiń, Odśwież cennik (karta) |
| Oszczędności | filtr, „zmierzone” i „szacowane”, bilans, wiersze per mod | Ten czat / Dziś / Wszystko |
| Dokumenty | zmienione na górze, grupy albo drzewo, okno dokumentu (diff, podgląd) | filtry, układ, Otwórz, Zmiany / Podgląd |
| Mapa | „Ta sesja”, aktywny i inne plany, przebiegi załogi, poza etapem, archiwum | Rozwiń, Szczegóły, scal / przypisz / edytuj skład |
| Pomoc | szukaj, frazy, ściąga 16 komend (zwinięta), mody | wyślij frazę, Formularz |

Stany poza normą: projekt bez RelAI daje jedno zdanie (register:417); brak pluginu `relai` daje ostrzeżenie nad arkuszem (register:415); zbyt ciężka zakładka daje „Zwiń wszystko” (register:981–989); wyjątek rysowania daje komunikat z zakładkami (register:990–1005); telefon dostaje jedno zdanie.

## B2. Co działa dobrze i ma zostać

- **Przegląd przed treścią.** Koszty (duże liczby, zwinięte sekcje z kluczową liczbą w nagłówku) i Mapa (jedna linia na sekcję) czytają się w kilka sekund (zrzuty E4_po_poprawkach_koszty i _mapa).
- **Karta potwierdzenia** z faktami (model, etap, katalog, liczba punktów weryfikacji) przed startem etapu (`decisions.mjs:341–372`) i dwustopniowy cennik.
- **Dokładny tekst przed wysłaniem** („Do czatu pójdzie: …”) i błędy z instrukcją, co zrobić (`failure()`).
- **Panel nie znika po cichu**: drabina pełny arkusz → sama ramka → zakładki z „Zwiń wszystko” oraz `.catch`.
- **Uczciwe braki danych**: „bez pomiaru”, „brak ceny”, „sprzed znacznika”, „częściowo”.
- **Stany nie są samym kolorem**: znaki na Mapie, `alt` i dymki na segmentach.
- **Zwijanie pamiętane**, czytelne limity list z linią „jeszcze N”, układ wąski (przyciski pod tekstem poniżej 48 kolumn).
- **Spójny rytm** kart, linii gasnących i przycisków po prawej w Komendach.

## B3. Problemy

| Nr | Miejsce | Co widzi użytkownik | Dlaczego przeszkadza | Waga | Propozycja | Zgodność |
|---|---|---|---|---|---|---|
| 1 | register:964–968 (kolejność drzewa); pane-parts:190 | Linia wyniku stoi pod całym arkuszem. Błąd „Nie przygotowano karty” po „Start etapu…”, „Nie otwarto…”, brak keepera przy progu (register:524–540), wynik frazy w Pomocy lądują na dole długiej zakładki. | Klik u góry wygląda na martwy. Sukces znika po 10 s, czyli często niezauważony. (Położenie to fakt; skalę przewijania potwierdzić na żywo.) | wysoka | Linię postawić pod nagłówkiem albo przy klikniętej sekcji; rozważyć `$.ui.toast`, którego panel nie używa. | nie |
| 2 | register:953; pane-commands:114; pane-map (Zatwierdź skład); pane-costs:300 | Karta potwierdzenia pojawia się na **górze** arkusza, a przyciski „Przygotuj…” leżą nisko: formularze, lista sprzątania, skład załogi, „Odśwież cennik” na samym dole Kosztów. | Po kliknięciu jest tylko 900 ms podświetlenia. Człowiek może nie wiedzieć, że coś czeka na „Tak”. | wysoka | Kartę rysować w miejscu przycisku albo dać tam zdanie „Karta czeka na górze” i sprawdzić `autoFocus` na „Tak”. | nie |
| 3 | register:946 | „Formularz” w Pomocy przełącza na Komendy, rozwija formularz i nic więcej. Formularze modów leżą na samym dole zakładki. | Po przełączeniu widać „Teraz” i „Polecane”, nie ten formularz. | wysoka | Otwarty formularz rysować u góry (szuflada „Otwarta komenda”) albo przenieść na niego fokus. | nie |
| 4 | pane-io:54–56; register:427; phrases.mjs:17–18; plan-state.mjs:78 | Panel czyta tylko `docs/USTAWIENIA.md`, `docs/KOMENDY.md`, nagłówki „## Komendy” / „## Frazy…” i linię „Aktywny plan:”. Szablony mówią, że projekt angielski ma `docs/SETTINGS.md` i `docs/COMMANDS.md` (`SPEC_USTAWIENIA.md:6`, `SPEC_KOMENDY.md:6`). | Projekt angielski dostaje po polsku „Ten folder nie jest projektem RelAI” i radę „napisz zacznijmy projekt”. Cały interfejs jest tylko po polsku. | wysoka, jeśli są użytkownicy angielscy | Najpierw parsery obu wariantów plików i nagłówków, potem słownik etykiet PL/EN. Zweryfikować na prawdziwym projekcie angielskim. | nie (rozszerzenie) |
| 5 | band:98–109 | Pasek nad promptem pokazuje „Karta czeka: …” z „Tak”/„Nie” bez faktów. | Start etapu można potwierdzić, nie widząc ostrzeżenia „sesja ma inny model niż plan” (`decisions.mjs:356–361`). | wysoka | Na pasku dać „Zobacz” zamiast „Tak” dla kart z faktem `warn`, albo wypisać to ostrzeżenie w wierszu. | drobna zmiana zachowania |
| 6 | pane-docs:87 (kafel) wobec pane-docs:237 (drzewo) | Kafel pokazuje samą nazwę pliku. Na zrzucie stoją obok siebie dwa kafle „STATUS.md”. | Nie da się wybrać właściwego bez otwierania. Drzewo dopisuje folder, kafle nie. | wysoka | Pod nazwą krótki folder (temat planu), przynajmniej dla powtórzonych nazw. | nie |
| 7 | register:278; pane-docs:200–204 | Okno otwiera się zawsze na „Zmiany”. Dokument bez zmian pokazuje „Bez zmian od ostatniego commita”. | Przy przeglądaniu grup każdy dokument to dwa kliknięcia. Nowy, nieśledzony plik też jest pusty. | średnia | Domyślnie „Podgląd”, gdy brak diffu; wybór ręczny dalej obowiązuje. | nie |
| 8 | pane-docs:244, 263 | „Zmienione / Wszystkie” niczego nie filtruje. Oba widoki mają te same grupy, różni je tylko to, czy są rozwinięte. | Nazwa obiecuje co innego. „Zmienione” stoi też jako nagłówek górnej półki. | średnia | Albo prawdziwy filtr, albo „Zwiń grupy / Rozwiń grupy”. | zmiana znaczenia przełącznika |
| 9 | register:959; pane-commands:277–279 | Gdy otwarty jest formularz moda i ktoś zwinie grupę „Mody”, `picked` zostaje. Linia wyniku jest wtedy ukryta na dole (`isSentInDrawer`), a szuflady nie ma. | Wszystkie komunikaty zakładki Komendy, także błędy, znikają. Wniosek z kodu, niesprawdzony uruchomieniem. | średnia | Zwinięcie grupy czyści `selected`, albo warunek sprawdza, czy szuflada jest rysowana. | nie |
| 10 | pane-now:75, 95; pane-map:43 | Bez aktywnego planu „Teraz” mówi „brak aktywnego planu” i nic nie proponuje. Gdy „Start etapu…” znika (praca sesji poza aktywnym planem), brak wyjaśnienia. | Ślepy zaułek w pustym projekcie. Fraza „przygotuj plan…” jest schowana w Pomocy. | średnia | Przycisk „Przygotuj plan” (otwiera pole frazy) i jedno zdanie, gdy start jest niedostępny. | nie |
| 11 | register:846; band:38–39 | Do panelu prowadzi tylko komenda, poza przypadkiem niewybranej pracy. Opis komendy (register:835) wymienia formularze, ściągę i frazy, bez kosztów, dokumentów i mapy. | Sprzeczne z zasadą „akcja z przycisku, komenda zapasowo”; słaba odkrywalność. | średnia | Mały przycisk „Panel” na pasku planu; aktualny opis komendy. | nie |
| 12 | pane-commands:255; pane-help:124 | Niezainstalowany mod: szary wiersz i polecenie `claude plugin install …` jako zwykły tekst. | Trzeba przepisać albo zaznaczyć ręcznie, a panel ma już „Kopiuj”. Brak słowa, że po instalacji trzeba przeładować pluginy i otworzyć panel ponownie (listę komend czyta się raz, register:420–423). | średnia | Przycisk „Kopiuj polecenie” i jedno zdanie o przeładowaniu. Decyzja z 2026-12-03 dotyczy braku „Wyślij”, kopiowanie jej nie łamie. | nie |
| 13 | pane-help:53–66 wobec pane-commands:118 | Fraza idzie do czatu jednym kliknięciem, także „kończymy na dziś” i „zapisz pracę” (ta robi commit). Komendy tylko czytające wymagają „Otwórz” i „Wyślij”. | Przypadkowy klik uruchamia długi rytuał. „Jednym kliknięciem” to świadoma decyzja, więc to opinia o ryzyku. | średnia | Karta „Tak/Nie” tylko dla fraz zmieniających projekt. | zmienia przyjęte zachowanie, pytać właściciela |
| 14 | pane-commands:216, 262; pane-map:181 (karta etapu z `hover`) | Cały wiersz komendy podświetla się pod kursorem, ale klik w wiersz nic nie robi; działa tylko „Otwórz”. | Fałszywa obietnica klikalności; cel kliknięcia jest mały i daleko od nazwy przy szerokim panelu. | średnia | Albo wiersz jako `Button` z `Box` w środku (przewodnik mówi, że to „karta”), albo bez podświetlenia. | nie |
| 15 | pane-parts:157; pane-docs (foldHead); pane-map:196; pane-commands:220; pane-help:105, 128 | To samo nazywa się: „▸ Rozwiń”, „Rozwiń” bez strzałki (plan), „Pokaż” (grupy dokumentów), „Szczegóły” (etap). „Otwórz” w Komendach to „Formularz” w Pomocy. | Niespójne słownictwo między zakładkami. | średnia | „Rozwiń/Zwiń” dla sekcji, „Otwórz/Zamknij” dla rzeczy; „Formularz” może zostać jako nazwa celu. | nie (testy szukają po kluczach, do sprawdzenia) |
| 16 | pane-help:136–155 wobec pane-commands:270–283 | Pomoc powtarza listę komend i pełną, zawsze rozwiniętą listę modów z zakładki Komendy. | Długa zakładka; dwa miejsca na to samo, dwa różne przyciski. | średnia | W Pomocy mody zwinięte jak ściąga; wyszukiwanie je rozwija. | nie |
| 17 | pane-costs:302, 352; pane-savings:74, 87, 99 | „helperów z ich usage”, „SZACUNEK:”, „(LEFT OUT)”, „rekordów”, „Środowisko: … przez start_session aplikacji”, „Jedyny odczyt sieciowy panelu…”. | Słowa programisty, sprzeczne z zasadą „mało słów”. | średnia | Skrócić, szczegóły do dymka; usunąć linię „Środowisko”. Rozdział zmierzone/szacowane zostaje. | nie |
| 18 | pane-commands:147; register:737–746 | „Wczytaj listę” (limit 120 s) i przygotowanie cennika nie mają stanu „wczytuję”. | Po 900 ms nic nie wskazuje, że trwa praca; ponowny klik. | średnia | Ustawić linię „Wczytuję…” przy przycisku przed startem. | nie |
| 19 | pane-costs:~318 (`stagesSummary`); zrzut kosztów | „2 pozycji”. | Błąd odmiany; obok jest `plural()`. | niska | `plural(n, 'pozycja', 'pozycje', 'pozycji')`. | nie |
| 20 | pane-map:167 wobec pane-now, band | Mapa pisze „w toku”, „zrealizowany”; „Teraz” i pasek „W TOKU”. Sesja bywa „sesją” (Teraz, Koszty), „czatem” (Oszczędności) i „rozmową” (teksty startu). | Drobna niespójność. | niska | Jeden zapis statusu, jedno słowo. | nie |
| 21 | pane-map:350 i nagłówek planu pod spodem | Po rozwinięciu „Aktywny plan” nazwa, status, postęp i koszt stoją dwa razy, jedno pod drugim (zrzut mapy). | Szum w miejscu, które miało być przeglądem. | niska | Po rozwinięciu skrócić linię sekcji. | nie |
| 22 | formularz `relai-cache-keeper` (`commands.mjs:~230–255`) | Ustawienia jako surowe słowa: „straznik”, „prog”, „progi”, „zwrot”, „on/off”; formularz nie pokazuje obecnych wartości. | Ustawienie w ciemno. Progi limitów w Kosztach są pokazane wzorowo, reszta nie. | niska | Polskie etykiety (wartości komendy bez zmian), obecny stan przy polu. | nie |
| 23 | cały `panel/` | Brak `hotkey`, `autoFocus`, `closeOnEscape` (wyszukiwanie nie daje trafień). | Klawiaturą zostaje tylko chodzenie Tab/strzałkami po wielu przyciskach. | niska | Cyfry 1–6 dla zakładek, `y/n` na karcie; najpierw sonda, czy desktop je honoruje. | nie |

Nie uznaję za błąd: przycisków drzewa wyglądających jak tekst (świadome „jak w VS Code”, pane-docs:125) i różnicy „● filtr” wobec wypełnionej zakładki (DESIGN §7).

## B4. Większe pomysły na układ

1. **Stały pas „co się dzieje” pod zakładkami.** Jedno miejsce na kartę, linię wyniku i „wczytuję”, na każdej zakładce tak samo. Załatwia problemy 1, 2, 9 i 18. Ryzyko: przy przewiniętym panelu pas nadal może być poza ekranem; bez przyklejania trzeba go sprawdzić na żywo albo wesprzeć toastem.
2. **Komendy jako kafle z ikonami i szuflada u góry.** Siatka ikona + nazwa (jak w Dokumentach), opis w dymku, formularz zawsze w jednym miejscu nad siatką. Skraca zakładkę, pasuje do „najpierw przegląd” i załatwia problem 3 oraz 14. Ryzyko: odwraca przyjęty wariant 3 (wiersze), wymaga mockupu i zgody właściciela; `Box` w `Button` i limit elementów trzeba sprawdzić sondą.
3. **Pierwsza zakładka „Teraz”.** Plan i etap, główna akcja, zmienione dokumenty, koszt sesji i etapu, najbliższy limit; każdy kafel prowadzi do swojej zakładki. Komendy zostają jako druga zakładka. Ryzyko: czwarte miejsce powtarzające pasek i Mapę; dodatkowy odczyt danych przy rysowaniu.
4. **„Koszty” i „Oszczędności” jako jedna zakładka z dwiema sekcjami.** Pięć zakładek zamiast sześciu i jedno miejsce na pieniądze. Ryzyko: pomieszanie dwóch miar, czego plan zabrania (R6); sekcje muszą być wyraźnie rozdzielone i bez wspólnej sumy.
5. **Akcje z Mapy i pulpit modów.** W wierszu etapu „GOTOWY DO STARTU” przycisk „Start etapu…”, a w sekcji modów kafle z ikoną, stanem (jest / brak), „Otwórz” albo „Kopiuj instalację”. Ryzyko: druga droga startu musi iść tą samą kartą; pulpit modów częściowo dubluje kokpit `relai-mods`.

## B5. Do potwierdzenia na żywym ekranie

- Czy aplikacja sama przewija panel po kliknięciu (karta u góry, formularz z Pomocy, linia na dole) i czy `autoFocus` przewija.
- Problem 9: otworzyć formularz moda, zwinąć „Mody”, wywołać błąd.
- Czy zrzuty z października odpowiadają obecnemu wyglądowi: grupa „Mody”, sekcja modów w Pomocy, sześć zakładek w wąskim panelu (31 kolumn), jasny motyw.
- Czytelność `dimColor` w szarych wierszach modów i stopkach, w obu motywach.
- Czy desktop honoruje `hotkey` i `Button` z `Box` w środku.
- Czy panel wraca po restarcie aplikacji i co widać przy pierwszym rysowaniu przy dużym projekcie (brak stanu ładowania).
- Projekt angielski i świeży projekt bez planu, pomiarów i `KOMENDY.md`.
- Terminal: czy nagłówki i ikony zastępcze (`[MD]`) są czytelne; droga Tab po zakładce Komendy.
- Spójność z panelem „Postęp i agenci” i kokpitem `relai-mods` obejrzanymi obok siebie (porównałem tylko jeden zrzut kokpitu: ma inny nagłówek, przełączniki i „▸” bez słowa).
