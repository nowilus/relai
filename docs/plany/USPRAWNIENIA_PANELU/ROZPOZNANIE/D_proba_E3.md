# D — próba na żywo i wzór (E3)

Stan na: 2026-12-22 · Aplikacja: Claude Code 2.1.353, desktop, Windows, ekran 125 % · Panel: 0.25.1 (tag
`relai-panel-v0.25.1`), sprawdzany kopią z logiem (sonda) · Starsza wersja: CLI 2.1.295, tylko `plugin test`.

Skróty: [ŻYWE] zmierzone w aplikacji, [SILNIK] wynik `plugin test` albo odmowa silnika, [ŁUKASZ] sprawdzone przez
Łukasza na ekranie. Minimalne wersje spoza pomiaru pochodzą z [raportu A](A_mozliwosci.md) i są tak oznaczone.

## 1. Wybór Łukasza

**Odmiana A („kafle z opisem”).** Dosłownie, 2026-12-22: „a no i wybeiram odmiane A”. Jasny wygląd: „Tak, obejrzane”.

Pozostałe uwagi, dosłownie:

- O przejściu do nowej sesji linkiem: „po nacisnieciu przycisku pokaz sesje przelacza mnie na te nowa sesje, a jak mam
  otwarte split view to zamyka mi te sesje po prawej stronie(jakis inny projekt i jego sesja) i w jego miejsce odpala
  ten podglad. jak mam tylko 1 okno otwarte to podmienia mi aktualna sesje na ten podglad.”
- O dwóch następnych przyciskach: „jeżeli chodzi o otwórz obok, to działa. Jeżeli chodzi o otwórz w nowym oknie, to
  niestety nie działa.”
- O wyniku w dzisiejszym panelu: „ten tekst pojawia się na samym dole i powiem szczerze, że nie ma autoscrolla na dół,
  więc ja nawet nie wiem, że tam się coś pojawia. (…) gdzieś właśnie tutaj do potwierdzenia, czy tam nad polecane
  teraz, no tak bym to raczej widział (…) gdybym nie wiedział, że tam się ma coś pojawić, to bym tam nigdy nie zajrzał.”

Ostatnia uwaga potwierdza zasadę wzoru: pytanie, „Pracuję nad tym” i wynik stoją w **jednym** miejscu, pod zakładkami.

## 2. Karta, która zostaje po „Tak” (UP3)

**Przyczyna nieznana.** Usterki z E2 nie udało się odtworzyć: cztery naciśnięcia „Tak” na sondzie zdjęły kartę od razu,
z panelu i z paska, i otworzyły po jednej sesji.

| Podejrzenie | Wynik | Dowód |
|---|---|---|
| Zapis „brak karty” cofa się przy niezgodnej wersji | odrzucone | `confirm=null` po 2 ms i przez następne 20 s [ŻYWE] |
| Przeszkadza `start_session` wołane z kliknięcia | odrzucone | odpowiedź po 224–237 ms, karty już nie ma [ŻYWE] |
| Przeszkadza `/reload-plugins` | odrzucone | druga i trzecia próba po przeładowaniu, wynik ten sam [ŻYWE] |
| Rysunek na ekranie starszy niż stan | możliwe, bez dowodu dla E2 | stara sesja E2 ma stan bez karty, a na ekranie stała karta |
| Pierwsze uruchomienie sesji po pełnym restarcie aplikacji | **niesprawdzone** | proces aplikacji przez cały etap ten sam (start 20:57:16) |

**Co zmierzono przy okazji:** po **600 s** bez ruchu myszy i klawiatury aplikacja przestaje na bieżąco odświeżać panel,
pasek i rozmowę. Silnik rysuje dalej (nr 61, na ekranie nr 55), a po ruchu myszy ekran nadgania w ok. 2 s. To dowód, że
ekran bywa starszy niż stan, ale nie wyjaśnia E2: Łukasz klikał wtedy na bieżąco.

**Decyzja Łukasza 2026-12-22: „Zabezpiecz teraz (Rekomendowane)”.** Klik na karcie, która już nie czeka, był niemy. Teraz
panel i pasek rysują się od nowa, a linia mówi „Ta karta jest już nieaktualna, to kliknięcie nic nie wysłało.” Dwa testy
w `panel/hooks/clicks.test.ts` padają bez poprawki. Jeżeli w E2 aplikacja nie odbierała rysunków w ogóle, zabezpieczenie
by nie pomogło; ryzyko UP3 zostaje otwarte do obserwacji.

**Próba poprawki na żywo (sonda z poprawionego kodu, 23:06).** Łukasz nacisnął „Tak” dwa razy szybko: „stworzyła się
jedna nowa sesja”. Log sondy ma jedno naciśnięcie i jedno `start_session`, bo karta znikła przed drugim kliknięciem.
Nowego komunikatu nikt więc na ekranie nie widział; dowodzą go tylko testy.

## 3. Pomiary

| | Pytanie | Wynik na 2.1.353 | Najniższa wersja |
|---|---|---|---|
| a | Ile elementów zniesie panel | 8000 `Text` (ok. 16 000 węzłów, tekst liczy się osobno) rysuje się; przy 16 000 odmowa „a tree Pane refuses: more than 20000 nodes”. 600 `Svg` po ok. 1,5 tys. znaków (ok. 900 tys. znaków) rysuje się [ŻYWE] | 1200 elementów i 280 tys. znaków z kodu zostają dla 2.1.295 |
| b | `Button` z `Box` i `Svg` jako kafel | tak: 3 z 3 kliknięć myszą w różne miejsca kafla; `hover` na wewnętrznym `Box` z kluczem działa; dymka nie ma [ŻYWE] | 2.1.337 (raport A); na 2.1.295 odmowa „JSX element \<Button\> holds strings and Text, not \<Box\>” [SILNIK] |
| c | `$.ui.scroll` do pasa | `to: 'start'` przewija 66 → 0, do klucza przycisku 66 → 4; klucz `Box` odrzucony. Sam klik nie przesuwa listy (66 → 66) [ŻYWE] | działa na 2.1.295 [SILNIK] |
| d | Rozmiary i grubości tekstu | `title` wyraźnie większy, `heading` prawie jak `body`; `medium`, `semibold` i `bold` prawie nie do odróżnienia; `tabular` równa liczby [ŻYWE]; jasny wygląd obejrzany na wzorze [ŁUKASZ] | 2.1.299 (raport A); na 2.1.295 odmowa „Text prop "size" is not allowed” [SILNIK] |
| e | Wynik przy pasku, `place: 'bar'` | widać przy zamkniętym i przewiniętym panelu, ok. 8 s, ale jako dymek aplikacji w prawym górnym rogu okna, z nazwą moda [ŻYWE] | 2.1.333 (raport A) |
| f | Przejście do nowej sesji | link `claude://` podmienia sesję na ekranie [ŁUKASZ]. `$.mcp.call('ccd_window', 'open_session_in', { session_id, target: 'split' })` dokłada kolumnę w 163–173 ms i nic nie zamyka [ŻYWE, ŁUKASZ]. `target: 'window'` otwiera okno **za** głównym, więc wygląda na zepsute | bez narzędzia (terminal, starsza aplikacja): zdanie, gdzie sesja jest |

Pas przyklejony na stałe jest niemożliwy: `Box` z własnym przewijaniem działa tylko w terminalu. „Stały” znaczy więc:
zawsze to samo miejsce pod zakładkami i przewinięcie do niego, gdy pojawia się karta.

**Nagłówki panelu znikły w aplikacji.** `HEADING_ART` osadza krój Kalam jako `@font-face data:`; dzisiejsza aplikacja nie
rysuje takiego `Svg` i pokazuje sam opis (pierwsze ostrzeżenie w logu 2026-12-13). To część uwagi „wszystko się
rozjechało”. Kalam zamieniony na krzywe rysuje się poprawnie; generator wzoru: [naglowki.py](D_wzor/naglowki.py).
Ten sam sposób trzeba zastosować w `core/tools/panel-headings.py`, czyli także w nagłówkach pozostałych modów.

## 4. Wzór

Źródło odmiany A i B: [D_wzor/](D_wzor/) (`view.tsx`, `data.ts`). To szkic na przykładowych danych, nie kod produkcyjny.

![Odmiana A: pytanie, praca, wynik, Komendy i pytanie przy 31 kolumnach](D_wzor/odmiana-A.png)

Dlaczego A: Łukasz wybrał ją po przeklikaniu obu odmian. Nazwa z krótkim opisem mówi, co zrobi komenda, bez otwierania
formularza; odmiana B pokazuje więcej komend naraz, ale samymi nazwami.

**Układ policzony, nie oceniony na oko.** `D_wzor/uklad.ps1` czyta prostokąty elementów z działającej aplikacji i zgłasza
element za krawędzią, dwa na sobie i słowo złamane w środku. Kontrola pozytywna na podłożonych usterkach wykryła
wszystkie trzy rodzaje. Wynik końcowy: 20 widoków (dwie odmiany × pełna szerokość i 31 kolumn × Teraz, karta, wynik,
Komendy, formularz), **0 usterek**. Pomiar biegł w ciemnym wyglądzie; jasny zmienia kolory, nie wymiary, i obejrzał go
Łukasz. Pierwszy przebieg wykazał ucięte opisy i złamane nazwy; `maxLines={2}` łamie długie słowo w środku.

## 5. Materiał dla E4: pas i wersje

1. Jedno miejsce pod zakładkami. Stany: pusty (jedno zdanie), pytanie, „Pracuję nad tym”, wynik, niepowodzenie.
2. Wynik **zostaje do schowania** przyciskiem, nie znika po 10 s.
3. Karta i praca przewijają panel na początek: `$.ui.scroll({ to: 'start', in })`.
4. Wynik mówi, co się stało, gdzie szukać i co dalej: „Znajdziesz ją na liście po lewej, wcięta pod tą sesją. Zapyta
   jeszcze raz, czy zaczynać.”
5. „Otwórz obok” woła `open_session_in` z `target: 'split'`. Identyfikator sesji jest w odpowiedzi `start_session`
   (`session_id: local_…`). Bez przycisku „w nowym oknie” i bez linku `claude://` do przełączania.
6. Naraz jeden przycisk główny: gdy pas pyta o etap, karta etapu traci swoje przyciski.
7. Nowa sesja startuje na modelu domyślnym (dziś Sonnet 5.6 przy wymaganym Opus 5.6) i bez znacznika zgody (P-084).

| Element | Od wersji | Na starszej |
|---|---|---|
| `Text size`, `weight`, `tabular` | 2.1.299 | `bold` i zwykły tekst |
| `maxLines` | 2.1.326 | `wrap="truncate"` |
| `Button` z `Box` i `Svg` | 2.1.337 | dzisiejszy wiersz z przyciskiem |
| `$.ui.toast` z `place` | 2.1.333 | wynik tylko w pasie |
| `$.ui.scroll` do początku i do przycisku | 2.1.295 | — |
| `ccd_window.open_session_in` | zależy od aplikacji, sprawdzać na liście narzędzi | zdanie, gdzie jest sesja |

## 6. Materiał dla E5: budżet kafli

- Kolumna to ok. 10,3 px fizycznych (8,2 px CSS). Panel Łukasza ma zwykle 46–67 kolumn.
- Opis najwyżej **27 znaków**, nazwa najwyżej 25: wtedy jeden wiersz bez ucinania przy 31 i 67 kolumnach. Dzisiejsze
  opisy komend są dłuższe i trzeba je skrócić.
- **Usterka wzoru do poprawy w E5:** dwa kafle w rzędzie zaczynają się od 54 kolumn, a to za wcześnie. Przy ok. 60
  kolumnach (zrzuty wyżej) ucięło się kilka opisów i nazwa „Bezpieczeństwo zależności”, a ścieżka na karcie złamała się
  w środku. Pomiar obejmował tylko 31 i 67 kolumn. Dwa kafle dopiero od ok. 66 kolumn albo krótsze teksty; układ mierzyć
  także przy 46, 54 i 60 kolumnach.
- Pole wpisu tylko przy komendach, które przyjmują tekst; przycisk pola wysyła, osobnego „Wyślij” wtedy nie ma.
- Ikona 28–32 px, ramka `promptBorder`, wybrany kafel `claude`, `hover` zmienia tło i ramkę.
- Teksty wewnątrz przycisku są niewidoczne dla pomiaru układu, więc pomiar potrzebuje trybu z kaflem jako zwykłym `Box`.
