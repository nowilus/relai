# DESIGN — panel RelAI i paski nad promptem (Claude Code, aplikacja desktopowa)

Wersja: **1.14** · Data: 2026-12-25 (1.14: §8.1 — logo i ikona RelAI; 1.13: §3.4 i §3.6 — wąskie okno: słowa i przyciski schodzą pod spód; 1.12: §5.1 — język projektu; 1.11: §4 — wszystkie zakładki w Szlaku, kartka jest historią, §4.1c — zasady zakładek po E5 i E6, §5–§7 i §9 uzgodnione z kodem; 1.10: §4.1b — Szlak we wspólnym kodzie, sześć scen, droga zapasowa, §5 — nagłówki literami Nunito; 1.9: §4.1b — Szlak, wygląd wybrany w NOWY_WYGLAD E1; 1.8: §4.1a — pas pod zakładkami, słowa i klawisze, §3.4 — „Panel” na pasku planu; 1.7: §3.6 — słój kontekstu pokazuje drogę do auto-compactu; 1.6: §3 — drogowskaz w każdym
stanie, model agenta jako obiekt; 1.5: §3 — trzy paski rysowane od nowa: plan ze szlakiem etapów
i następnym krokiem, agenci, cache z sześcioma obiektami; plan USPRAWNIENIA_PANELU E8, Aneksy B i C;
1.4: §3 — przyciski paska postępu jako duchy z odstępem `xs`, krótkie etykiety poniżej 48 kolumn; 1.3: E5 — natywny dymek, siatka baterii, wiersz kontekstu
z progiem auto-compactu, kształt stanu segmentu; 1.2: odbiór E4 — budżet znaków, rysunek bez tła) · Powstał w planie WYGLAD_PANELU, E3 (Aneks F), na prośbę
Łukasza: „spiszesz te wszystkie zasady, wszystkie te lekcje, wszystkie te nasze tutaj poprawki […]
jak każę Ci dodać coś nowego, to już będziesz wiedział w jakim stylu, z jakim formatowaniem, jak
z responsywnością, jak obsłużyć problemy z rozjeżdżaniem się tekstu, nierównością przycisków,
wyjeżdżaniem przycisków za swoje obrysy”.

**Jak czytać.** Ten dokument obowiązuje **przed** każdą zmianą wyglądu `relai-panel`,
`relai-progress` i `relai-cache-keeper`. Mówi, jak ma być i dlaczego. Szczegóły i historia
poszczególnych decyzji leżą w briefie [STYL_PASKOW_CLAUDE.md](STYL_PASKOW_CLAUDE.md) (paski,
kalibracje rund) i w [PULAPKI.md](../../PULAPKI.md) (zachowania silnika). Przy sprzeczności
wygrywa nowsza decyzja Łukasza zapisana w dzienniku. Lista kontrolna z sekcji 12 jest obowiązkowa
przed pokazaniem czegokolwiek.

---

## 1. Charakter

- **Paleta „Warsztat”** (wybrana 2026-08-08): papier, glina, musztarda, szałwia. Źródło barw:
  `ROOT` w `plugin/core/panel/theme.mjs`, wierna kopia `:root` szablonu planów HTML.
- **Odrzucone na stałe:** konsola monospace, panel administracyjny, blueprint, plakat
  brutalistyczno-szwajcarski. Nie proponujesz ich nawet jako inspiracji.
- **Czego Łukasz szuka:** „wigor”, zaokrąglenia, typografia z charakterem (dawniej odręczny
  Kalam, od 2026-12-23 Nunito), spokój zamiast krzyku. Z trzech propozycji wybiera zwykle najprostszą i najczytelniejszą.
- **Najpierw przegląd, treść na żądanie** — ikony, stany kolorem i znakiem, liczby; szczegół po
  kliknięciu („Rozwiń”, podgląd dokumentu pod nim).
- **Ustawienie z przycisku, nie z komendy.** Komenda zostaje drogą zapasową.
- **Desktop jest miejscem kalibracji smaku.** Terminal to odpowiednik tekstowy: ma działać, nie
  musi zachwycać.

## 2. Dwa wyglądy aplikacji — skąd kolor

Mod **nie wie**, czy aplikacja jest jasna czy ciemna (P-042): wiersz `theme` stoi na `dark`,
zdarzenie zmiany nie przychodzi. Funkcje CSS (`light-dark()`, `var()`, `Canvas`, `color-mix()`)
w `Box`/`Text` desktop odrzuca (P-044). Dlatego **nic w panelu nie wybiera palety** — wszystko
przełącza się samo, trzema drogami:

| Co | Droga | Gdzie w kodzie |
|---|---|---|
| tekst (`Text color`) | klucz motywu narzędzia | `TONE_OF` / `TONE_ROLES` |
| ramka (`borderColor`) | klucz motywu | `EDGE_OF` |
| tło w `Box` | brak (kartka prześwituje) albo klucz | `FILL_OF`, `HOVER_FILL` |
| rysunek (`Svg`: nagłówki, ikony, wykresy, znaczniki) | obie palety w CSS, jasna pod `@media (prefers-color-scheme: light)` | `twoTone()`, `SVG_LIGHT`, `inkCss()` |
| kartka Warsztatu pod zakładką | „kanapka” `Svg` (sekcja 4.2) | `sheetSvg()`, `parts.sheet` |

Kod zakładek **może** pisać surowe role `THEME.*` — `retone()` w `panel/hooks/skin.ts` zamienia je
na klucze w gotowym drzewie, a każdy `Svg` dostaje jasną paletę. Nowy kolor bez decyzji w
`TONE_OF`/`EDGE_OF`/`FILL_OF`/`SVG_LIGHT` łapie test rdzenia („no raw color … without a decision”).

### 2.1 Role tekstu → klucz (kontrast zmierzony na kartce, 4,5 : 1)

| Rola | Klucz | Ciemna / jasna kartka |
|---|---|---|
| tytuł, wartość | `text` | 13,9 / 19,4 |
| opis, podpis | `inactive` | 8,9 / 7,8 |
| akcent musztardy, nagłówek tekstem | `warning` | 6,0 / 8,3 |
| sukces | `success` | 4,9 / 7,3 |
| uwaga, błąd, akcent gliny w tekście | `error` | 5,6 / 9,0 |

**Nie dla tekstu:** `claude` (glina, 3,7 / 4,2) — tylko ramka zaznaczenia i drobne znaczniki;
`subtle` (4,5 / 3,5) — tylko ramki; `inverseText` — w jasnym biały na białym. Wartości kluczy
mierzysz z pikseli zrzutu sondy (pola koloru), nie z pamięci (`KEY_SAMPLE`).

### 2.2 Ramki i tła

- Ramka spoczynkowa `subtle`, wyłączona `promptBorder`, zaznaczenie `claude`, wyróżnienie i
  wciśnięcie `warning`.
- Najechanie: tło `promptBorder` (tekst i opis czytelne na nim ≥ 5 : 1).
- `transparent` jako kolor ramki desktop rysuje **kolorem tekstu** — nie używać.

### 2.3 Jasna paleta rysunków

Ciemniejsza musztarda `#9a6a12` i glina `#a8502e` (zwykła musztarda na białym ma ~2 : 1), papier
`#fffdf7` zamiast ciemnej karty, linie `linia`/`linia-2`. Pełna tabela: `SVG_LIGHT`.

## 3. Paski nad promptem

Zasada z briefu zostaje: pasek jest spokojny, gdy nic się nie dzieje, a akcja pojawia się tylko
z powodem i znika razem z nim. **Najpierw funkcja i czytelność, potem ozdoba** (Łukasz, 2026-12-23).
**Pasek wydaje szerokość okna, nigdy wysokość** (Łukasz, 2026-12-23: „fajnie jak będzie właśnie taki
niski i na pełną szerokość będziemy wykorzystywać przestrzeń”). Paski stoją bez tła i ramki. Owijacz z `next(e)`
nigdy z `width` (P-017).

**Oddziela je cienka kreska jak od ręki** (`pathRule`, Łukasz, 2026-12-23): ciut grubsza niż zwykła
linia (1,3–3,2 px), nierówna, z jedną trawką albo kamykiem co 150–300 px, cichsza niż wszystko na
paskach. Ma oddzielać, a nie przyciągać wzrok: brukowana ścieżka o wysokości 28 px odpadła, bo
„za bardzo to rozprasza” i wyglądała jak element panelu. Kreska jest rysowana w prawdziwych pikselach
dla szerokości paska, bez rozciągania. Stoi tylko między paskami RelAI, a kładzie ją hook
`AbovePromptList` (`stackBars`), bo tam znika własna linia aplikacji (P-088). W panelu zostaje linia gasnąca `RULE`.

### 3.1 Trzy paski

| Pasek | Mod | Co pokazuje |
|---|---|---|
| plan | `relai-panel` | szlak etapów, wybrany etap słowami, następny krok |
| agenci | `relai-progress` | figurki agentów w sekcjach, wybranego agenta słowami i obiektami |
| cache | `relai-cache-keeper` | sześć obiektów: cache, limit 5 h, reset, limit tygodnia, kontekst, koszt sesji |

Kolejność jest stała: plan, agenci, cache. Paska postępu nie ma (D-96), bo powtarzał listę zadań
aplikacji. Punkty etapu pokazuje rurka na pasku planu i sekcja „Teraz” w panelu.

### 3.2 Szlak etapów

- Kręta, nieregularna droga: zakręty, mostki, brody, drzewa i kamienie. Droga jest **ciągła**. Mostek
  i bród leżą na styku kafli, po połowie w każdym, więc nic nie wygląda na ucięte.
- Ozdoby są cichsze od etapów. Etap w toku ma pulsujący pierścień i pinezkę, gotowy do startu
  pinezkę w bursztynie, zamknięty zielony znak, ostatni stoi przy fladze.
- Każdy etap jest przyciskiem: kliknięcie zmienia słowa obok, a sam szlak się nie rusza.
- Liczba etapów jest dowolna, a szlak ma **zawsze jeden rząd**. Gdy cały plan się nie mieści, widać
  okno wokół etapu, przy którym jest sesja, a każdy schowany koniec liczy jeden kafel („+9”).
  Kliknięcie takiego kafla przesuwa okno do najbliższego schowanego etapu.
- **Drogowskaz stoi zawsze**, także bez planu i bez wybranej pracy; wtedy zdanie i przycisk stoją obok niego. Długa
  nazwa najpierw maleje, a ucina się dopiero, gdy najmniejsze litery się nie mieszczą.
- **Drogowskaz przed szlakiem** (`signpost`, Łukasz, 2026-12-23: „w ramach tego moda, a nie jako dodatek, który jest
  nad”): na większej deseczce nazwa folderu projektu, na mniejszej gałąź gita. Kolor deseczki jest stały dla projektu,
  więc przy kilku oknach obok siebie widać od razu, które jest które. Ma wysokość szlaku i 60–132 px szerokości, zależnie
  od okna; za długa nazwa kończy się wielokropkiem. Folder bez gita ma jedną deseczkę, a pasek bez planu mówi to samo
  słowami. To napis, nie przycisk.

### 3.3 Układ w każdej szerokości

- Pasek planu ma wysokość jednego rzędu szlaku. Słowa obok mieszczą się w trzech liniach: nazwa planu,
  etap z rurką postępu, następny krok. Nie ma karty z ramką ani etykiety „plan”.
- Trzy układy, od najszerszego okna: szlak, etap i krok obok siebie → szlak i jeden blok słów →
  słowa pod szlakiem. Trzeci dopiero wtedy, gdy obok słów nie zmieściłoby się pięć etapów.
- **Gdy brakuje miejsca, coś ustępuje, a nic nie rośnie.** Kolejność: odległe etapy, linia z nazwą
  planu, rurka postępu, koniec nazwy etapu, podpowiedź przy karcie. Przyciski, stan i powód zostają.
- Zwężanie okna niczego nie powiększa, a układ raz zmieniony nie wraca przy dalszym zwężaniu.
- Układ liczą czyste funkcje `placeBar` (`panel/hooks/plan-road.ts`) i `openLayout`
  (`progress/hooks/agents-layout.ts`), sprawdzane testem w każdej szerokości i przy każdej liczbie
  etapów i agentów.

### 3.4 Następny krok

Jeden powód naraz, w tej kolejności: karta czekająca na odpowiedź → „Zaczynamy” → gotowy etap
i niezapisane zmiany (dwa przyciski obok siebie) → inna sesja czeka na odpowiedź → nic. „Wybierz
pracę…” stoi pierwszy, a „Otwórz E… obok” zaraz za nim. W trakcie pracy Claude nowych propozycji nie
ma; zostają karta i wybór pracy. Wynik i błąd kliknięcia stoją w tym samym miejscu, nie na dole
panelu. Słowa obok przycisku mówią, czego przycisk dotyczy („w folderze”, model sesji), a ostrzeżenie
o słabszym modelu stoi przed kliknięciem. Decyduje czysta funkcja `nextStep`
(`panel/hooks/next-step.ts`), rysują `plan-bar.tsx` i, w wersji tekstowej, `band.tsx`.
„Zaczynamy” stoi tylko do pierwszej odpowiedzi człowieka na kartę startu; potem wraca „Otwórz E… obok”.

**„Panel”** stoi na pasku zawsze, jako cichy przycisk „Znaczek”, i otwiera `/relai-panel`. Nie dokłada wiersza: na wąskim
pasku idzie na koniec linii z nazwą etapu, a gdy się tam nie mieści, do przycisków następnego kroku (`placeUnder`).

**Wąskie okno.** Nic nie wychodzi poza okno ani nie zachodzi na „Panel”, od 31 kolumn w górę. Bez drogi etapów (brak planu, praca
niewybrana, poza planem) słowa i przyciski stoją obok drogowskazu, dopóki się tam mieszczą. Potem schodzą pod niego na całą
szerokość, a przyciski się zawijają. Wzmianka o innym planie znika z linii tytułu przed nazwą własnego planu. Aplikacja zawija
rząd tylko w ramce o podanej szerokości, więc ramka z przyciskami dostaje szerokość. Pilnuje tego `plan-bar-width.test.ts`.

### 3.5 Agenci

- Zwinięty pasek mówi, ilu agentów pracuje, ilu skończyło i ilu stanęło. Rozwinięty to też jeden rząd
  figurek w sekcjach. Obok stoi wybrany agent: imię i rola, co robi teraz, a pod tym pięć
  obiektów: czas, kroki, kontekst, koszt i model (robot). Gdy brakuje miejsca, model zostaje najdłużej. W węższym oknie te słowa schodzą pod figurki.
- „Zwiń” i „Panel” stoją zawsze po prawej.
- Sekcja ma limit figurek. Reszta stoi jako „+N” i otwiera panel `/relai-agents` z tymi samymi figurkami.
- Pasek nie zmienia sekcji ani kolejności pod ręką człowieka, a tekst nigdy nie wchodzi na figurki.

### 3.6 Cache

- Stoper (czas cache), fiolki (limity i kontekst), budzik (reset), moneta (koszt sesji) stoją w jednym
  rysunku na całą szerokość. W wąskim oknie zawijają się całymi obiektami, mniejszymi, żeby drugi rząd
  był niski.
- Płyn pokazuje, ile **zostało**. Barwa zmienia się przy 30 % i 10 %, a dla limitów od progu
  z ustawień.
- **Kontekst to droga do auto-compactu** (wybór Łukasza z trzech wersji, 2026-12-23): słój „do compactu” jest pełny
  na początku, a pusty mówi „zaraz”. Liczba to tokeny i procent, które zostały, a mała linia pod nią „zajęte 440k z 510k”.
  Strzałka progu przy słoju całego okna odpadła, bo miała ok. 4 px, a słój stał w połowie pełny tuż przed kompaktowaniem.
  Próg obejmuje `CLAUDE_AUTOCOMPACT_PCT_OVERRIDE` (rozbicie silnika go pomija — PULAPKI). Bez progu słój pokazuje wolną
  część okna i podpis „kontekst”. Okno pochodzi z sesji, nigdy z tabeli modeli.
- Pełne słowa stoją w natywnym dymku (`<title>`), a liczba zawsze obok obiektu.
- Wiersz pod obiektami, także podpowiedź o nowej sesji, jest rysowany tym samym krojem: rada i liczby jasno, reszta
  przygaszona. W wąskim oknie łamie się między słowami. Przyciski tego wiersza stoją obok słów, a schodzą pod nie dopiero
  poniżej 57 kolumn (w terminalu 46), gdzie obok już by się nie zmieściły.

### 3.7 Litery i przyciski

- Słowa pasków rysuje własny krój: Nunito zamieniony na kształty (`letters.mjs`), bo `Text` nie ma
  rozmiaru ani kroju. Znak spoza zestawu → cały napis idzie zwykłym `Text` (`isDrawable`).
- Przycisk to „znaczek”: okrągły symbol z płynem i słowa obok (`drawnButton`). Rola `main` dla akcji
  głównej, `calm` dla pozostałych, `stop` dla rezygnacji.

### 3.8 Gdzie paski są tekstem

Paski planu i agentów są rysowane tylko na desktopie, który przyjmuje rysunek w przycisku
(`e.surface === 'desktop'` i `holdsDrawing`). Starsza aplikacja (zmierzone na 2.1.295) odrzuca taki
przycisk razem z całym paskiem, a VS Code i telefon pokazują samą etykietę. Tam i w terminalu stoi
pasek tekstowy z tymi samymi danymi i akcjami. Pasek cache nie ma rysunków w przyciskach, więc rysuje
się też w starszej aplikacji i w VS Code; terminal i telefon dostają tekst. Każda nowa treść musi
trafić do obu wersji.

## 4. Panel — kompozycja

**Obowiązują 4.1a, 4.1b i 4.1c.** Od E6 planu USPRAWNIENIA_PANELU (2026-12-24) każda zakładka stoi na samym panelu, bez kartki.
Sekcje 4.1 i 4.2 opisują układ wydany do `relai-panel` 0.26.1 i zostają jako historia; kodu kartki w panelu już nie ma.

### 4.1 Szkielet kartki — historia (do 0.26.1)

```
Panel RelAI (Nunito)  [Komendy] [Koszty] [Dokumenty] [Mapa] [Pomoc]     ← nagłówek, poza kartką
╭──────────────────────────── kartka ─────────────────────────────╮
│  Teraz / karta decyzji                                          │
│  ───────────── linia gasnąca ─────────────                      │
│  Sekcja (nagłówek Nunito)                                       │
│    ikona  Nazwa /komenda · opis                      [Otwórz]   │
│    ikona  Nazwa /komenda · opis                      [Otwórz]   │
│  ───────────── linia gasnąca ─────────────                      │
│  Sekcja …                                                       │
╰─────────────────────────────────────────────────────────────────╯
```

- **Jedna kartka na zakładkę.** W środku **sekcje, nie karty**: bez ramek, bez teł. Sekcje
  rozdziela linia gasnąca `RULE` (ta sama co między paskami), jej 22 px powietrza to cały odstęp.
- **Wiersze w sekcji** rozdziela odstęp (wiersz komórki), nie linia.
- **Ramka wewnątrz kartki tylko dla rzeczy, która czeka na decyzję człowieka:** karta „Tak / Nie”,
  otwarty formularz pod wierszem. Kafle, sumy, sekcje zwijane — bez ramek.
- Kierunek pierwszy dla list i wierszy pod sobą: **przygaszone linie gasnące**, ramki tylko jako
  alternatywa (Łukasz: „niech to będzie taki pierwszy kierunek”).
- Ramka kartki: `subtle`; w jasnym ma być wyraźna, w ciemnym miękka — nigdy biała.

### 4.1a Nowy układ — odmiana A „kafle z opisem” (wybór Łukasza 2026-12-22)

Pas działa od E4 planu USPRAWNIENIA_PANELU (2026-12-23), kafle od E5. Wygląd kafli i list opisuje 4.1b.
Wzór i pomiary: [D_proba_E3.md](../../plany/USPRAWNIENIA_PANELU/ROZPOZNANIE/D_proba_E3.md).

- **Jedno miejsce na pytanie, „Pracuję nad tym” i wynik:** pas pod zakładkami (`panel/hooks/pane-strip.tsx`), taki sam na
  każdej zakładce. Nic po kliknięciu nie pojawia się na dole panelu. Pasa nie da się przykleić, więc karta, praca i wynik
  przewijają panel do początku.
- **Stany pasa:** pusty (jedno zdanie, co się tu pojawi), pytanie (karta „Tak / Nie”), „Pracuję nad tym”, „Zrobione” albo
  „Informacja”, „Nie udało się”. Każdy poza pustym ma ramkę; barwa ramki i znak `✓` / `✗` mówią to samo co nagłówek.
- **Wynik zostaje** do „Schowaj” albo następnej akcji i mówi, co się stało, gdzie to jest i co dalej. Otwarta sesja dostaje
  tu „Otwórz obok”. Praca przerwana przeładowaniem zamienia się w zdanie „Nie wiem, czy się udało…”.
- **Słowa przycisków:** „Rozwiń / Zwiń” dla sekcji, „Otwórz / Zamknij” dla rzeczy (formularz, dokument, sesja). Status
  etapu ma jeden zapis (`statusWords`), a miejsce rozmowy nazywa się „sesja”; „czat” to pole, do którego idzie wiadomość.
- **Klawisze 1–6** przełączają zakładki po kliknięciu w panel. „Tak” celowo nie ma klawisza.
- **Nowsza cecha silnika** wchodzi tylko przez tabelę `panel/hooks/since.ts`, z rysunkiem bez niej (P-091).
- Scena stoi pod pasem, nad treścią zakładki (4.1b).
- **Kafel i wiersz listy klika się w całości:** rysunek leży w `Box`, a na nim przezroczysty `Button` (P-094). Ramki nie mają.
- Przycisk ani kafel nie podmienia sesji, na którą człowiek patrzy. Nową sesję otwiera „Otwórz obok”.
- Układ sprawdza pomiar prostokątów w aplikacji (`D_wzor/uklad.ps1`), także przy szerokościach pośrednich.

### 4.1b Szlak — wygląd wybrany w NOWY_WYGLAD E1 (2026-12-23), w panelu od E5 i E6

Rysunki są we wspólnym kodzie, a wszystkie sześć zakładek i panele siedmiu modów z niego korzystają. Wzór, uwagi Łukasza, progi i kod: [WZOR.md](../../archiwum/plany/NOWY_WYGLAD/WZOR.md).

- **Kolejność zakładki:** zakładki z ikoną, pytanie, scena, karta tego, co trwa, kafle, listy. Barwy spokojne, ikony mniejsze.
- **Scena** ma 100 px od 420 px szerokości, 84 px od 300 i 66 px od 200; niżej jej nie ma. Pokazuje tylko dane, które
  zakładka już ma, i ustępuje pierwsza: najpierw maleje, potem pokazuje mniej rzeczy, na końcu znika. Granice (wysokość,
  131 072 znaki, budżet zakładki w `most`) pilnuje jedno miejsce, `sceneIn` w `plugin/core/panel/scene.mjs`:

  | Zakładka | Plik | Co pokazuje | Co odchodzi najpierw |
  |---|---|---|---|
  | Teraz | `scene-now.mjs` | drogowskaz (projekt, gałąź), szlak etapów, Claude i agenci przy pracy | dalsze figury, potem dalsze etapy; reszta agentów jako `+N` |
  | Koszty | `scene-costs.mjs` | koszt sesji (moneta), limity (słoje), udział tekstu z cache (stoper) | ostatni obiekt w kolejności ważności |
  | Dokumenty | `scene-docs.mjs` | regał: książka to dokument, wysunięta to zmieniona | książki z końca grupy, liczone jako `+N` |
  | Komendy | `scene-commands.mjs` | warsztat: narzędzie to komenda, polecana z przodu, niedostępna przygaszona | podpisy grup, potem ostatnie grupy jako `+N` |
  | Mapa | `scene-map.mjs` | cały szlak planu, odnogi jako ścieżki w bok, „N z M zamkniętych” | licznik, potem etapy dalekie od bieżącego |
  | Pomoc | `scene-help.mjs` | tablica z pięcioma frazami; kółko czyta, romb idzie przez kartę | wielkość liter, potem frazy jako `+N` |
- **Gotowe części** są w `plugin/core/panel/trail.mjs` (`tile`, `list`, `heading`, `card`, `tabBar`, `grid`, `aura`), a jako elementy
  z polami do kliknięcia w `panel/hooks/trail-draw.tsx`. Zakładki i mody biorą je stamtąd i nie rysują własnych. Lista dłuższa niż
  24 wiersze idzie w kilku rysunkach, bo silnik nie pokazuje rysunku od 131 072 znaków (P-089).
- **Droga zapasowa:** każda część ma wersję słowami i zwykłym przyciskiem. Staje ona w terminalu, VS Code, na telefonie,
  w 2.1.295 i wtedy, gdy nazwa ma znak spoza kroju. Dane i akcje są te same. Światło pod kursorem wchodzi przez `hoverReveal`
  w `since.ts`.
- **Element to przystanek:** ikona w kole, obok słowa. Droga łączy przystanki jednej grupy, zaczyna się na pierwszym
  i kończy na ostatnim. Bez ramek i kart w kartach.
- **Lista jest wykresem:** przebyta droga z chorągiewką pokazuje udział w największej pozycji. Gdy opis wiersza sięga chorągiewki,
  staje niska, pod nim. Lista bez udziału (dokumenty, etapy) nie ma jej wcale.
- **Wiersz z więcej niż jednym przyciskiem** to `trailRows` z `mods/hooks/trail-rows.tsx`: przyciski stoją obok, a gdy na wiersz
  zostałoby mniej niż 180 px, schodzą pod wiersze w całej liście naraz.
- **W modach** rysunek, szerokość i światło ustala `howOf` w `trail-how.ts`, a budżetu pilnuje `withinBudget` (najpierw odchodzi
  światło, potem rysunki od 13., 9. i 5. wiersza, na końcu wszystkie).
- **Nagłówek sekcji** to kamień milowy i linia trawy na całą szerokość; liczba po prawej.
- **Każda funkcja ma własną ikonę** (48, arkusze `GRAFIKI/panel-1.webp` do `panel-4.webp`; kształty w `plugin/core/panel/icons-commands.mjs`,
  `icons-mods.mjs` i `icons-panel.mjs`). Mod bierze tylko plik, którego używa. Do 34 px i w listach wersja uproszczona.
- **Pod kursorem** nic nie zmienia miejsca: dochodzi światło, iskry i podskok ikony. Rysunek leży w `Box`, przezroczysty
  `Button` na nim (P-094).
- **Słowa** rysowane Nunito najpierw się zmniejszają, dopiero potem dostają wielokropek. Kontrast co najmniej 4,5 : 1.
- **Szerokość liczysz z 7,5 px na kolumnę** (P-024, sprostowanie 2026-12-23) i sprawdzasz prostokątami w aplikacji.

### 4.1c Zakładki po E5 i E6 (2026-12-24) — zasady, które wyszły z budowy

- **Najpierw koszt części, potem układ.** Kafel to ok. 21 tys. znaków rysunku, nagłówek 10, lista 13 i 5 na wiersz, same zakładki 48,
  a zakładka ma 280 tys. Wiersz słowami kosztuje 0,8 tys.
- **Jedna duża grupa otwarta naraz:** grupy Komend, części Kosztów, grupy Dokumentów. Zamknięta mówi w nagłówku swoją główną liczbę.
  Sekcje Mapy i Pomocy są zwinięte i mogą być otwarte razem.
- **Kolejność ustępowania, gdy brakuje budżetu:** scena maleje i pokazuje mniej, potem znika; potem lista przechodzi na wiersze słowami
  (`lean` w `TabView`, na Mapie od archiwum); dopiero na końcu stoi „za dużo sekcji” ze „Zwiń wszystko”. Żaden wiersz nie ginie.
  `wholePane` zostawia 2 tys. znaków wolnych, bo silnik dokłada do drzewa 1–1,5 tys.
- **Pasek zakładek:** jeden rząd, gdy wszystkie słowa mieszczą się przy 8,6 px, inaczej dwa rzędy pełnych słów (próg ok. 55 kolumn).
- **Główny przycisk stoi na pierwszej karcie**, powyżej 480 px przy 31 kolumnach, razem ze sceną. Sprawdza to test każdej zakładki.
- **Karta pytająca w wąskim panelu:** ostrzeżenia, początek tekstu dla czatu, pytanie, przyciski, a szczegóły pod nimi. Karta, która zapisuje
  na dysku, ma wszystkie fakty nad „Tak”; karta, której „Tak” tylko czyta, może mieć je pod.
- **Ucięty fakt ma gdzieś całość:** karta trzyma tytuł w dwóch liniach i notatkę w trzech, a resztę mówi zwykłym tekstem pod sobą; ucięty
  wiersz mówi całość po rozwinięciu. Nazwa pliku skraca się w środku i zachowuje numer oraz rozszerzenie, folder oba końce.
- **Kafel frazy** mówi „od razu” albo „po „Tak””; barwa jest dodatkiem. Kafel niedostępnej komendy jest kamienny, mówi dlaczego
  i nadal się otwiera.
- **Odnoga ukrytego etapu** ma znak na kafelku, który liczy ukryte etapy.
- **Nagłówek poniżej 270 px** bierze krótką nazwę zamiast wielokropka.

### 4.2 Kartka z wypełnieniem („kanapka”, P-044) — historia (do 0.26.1)

Tło w `Box` nie idzie za wyglądem, więc wypełnienie rysuje `Svg`, a `Svg` maluje się **nad**
zwykłą treścią — także nad treścią z `position="relative"` stojącą po nim (sonda 0.7.0). Każda
zakładka stoi na wypełnionej kartce (Łukasz 2026-10-15: „zawsze wypełnione, nie może być nawet
jednego piksela między borderem a wypełnieniem”). Układ:

1. pudełko `position="relative" overflow="hidden"` **bez ramki `Box`** (ramka `Box` przycina
   wypełnienie do swojego wnętrza i zostawia szczelinę 1–5 px) →
2. **ukryta kopia** treści w toku (nadaje wysokość; klucze z sufiksem `~u`, rysunki wydrążone,
   bez kolorów) →
3. `Box` absolutny `top/left/right={0} bottom={1}`, **w kolumnie** (w wierszu rysunek bierze
   ~375 px zamiast szerokości), z rysunkami `width="100%" height="100%"` po **4000 px** (silnik
   przyjmuje najwyżej 4096): góra kartki i odcinki środkowe →
4. `Box` absolutny `bottom={0} height={1}`, kolumna z `justifyContent="flex-end"`: dół kartki →
5. ta sama treść w `Box` absolutnym `top/left/right={0}`.

**Ramka jest w rysunku razem z wypełnieniem** (`sheetTopSvg`/`sheetMiddleSvg`/`sheetEndSvg`,
geometria w CSS: `calc(100% - 1px)`, `rx` 10 px): góra ma krawędź górną i boki, dół — dolną; styk
jest niewidoczny co do piksela. Kolor ramki: `subtle` zmierzony w obu wyglądach.

**Waga:** kopia podwaja zakładkę. Desktop rysuje do ~1 260 elementów (pomiar 2026-10-15,
P-023 pkt 7: liczą się elementy, nie znaki; rysunek z treścią waży ×5). `register.tsx` liczy
`treeWeight` całego panelu z kartką; powyżej `DRAW_LIMIT` (1 200) zakładka stoi w samej ramce
`Box` bez wypełnienia — **nigdy nie znika**. Nigdy kanapka w kanapce. Terminal: bez kartki.

**Margines kartki:** `paddingX` 2 (1, gdy wiersze stoją pod sobą — wąski panel), `paddingY` 1 —
jeden dla wszystkich zakładek (Łukasz: „brakuje w ogóle jakichś paddingów w środku”).

### 4.3 Wiersz

`ikona (flexShrink 0) | słowa (rosną, zawijają) | przycisk (flexShrink 0)` przez `textAndAct`.

- **Jedna kolumna przycisków na całą zakładkę:** każdy wiersz ten sam margines (`paddingX={1}`),
  także „Teraz” i Polecane. Różny margines = przyciski „się nie wyrównują” (live 2026-10-15).
- Każdy przycisk w **swoim** wierszu, po prawej — nie w osobnej kolumnie obok bloku tekstu.
- Słowa jako osobne kawałki zawijanego wiersza z `columnGap`, nigdy ze spacją na początku
  kawałka (P-043 pkt 2: spacja otwierająca nie łamie, skleja z poprzednim słowem).
- Ikona komendy 24 px w wierszu, 44 px w Polecanych; nazwa polska pogrubiona, obok `/komenda`,
  opis po `·`.

## 5. Typografia i słowa

- Nagłówki sekcji i liczby kosztów — literami Nunito jako `Svg` (`wordArt` w `plugin/core/panel/drawntext.mjs`; spis nagłówków to
  `HEADINGS` w `theme.mjs`, rysuje je `headings.mjs`). Generatora nie ma: nowy nagłówek to jeden wiersz w `HEADINGS`.
  Słowa bez cyfry („brak ceny”) i dłuższy tekst zmienny w czasie — krojem powierzchni.
- Strzałki `→` nie ma w kroju: w rysunku stoi „to”, w słowach strzałka. Wybrana wartość w rysunku ma ptaszka i jasny
  przycisk, w słowach kropkę `●`.
- `Text` nie ma rozmiaru (Claude Code 2.1.295): małe podpisy rysuje `Svg`, słowa pasków litery z 3.7.
- Stan słowem **i** znakiem (`✓ zrealizowany`, `● w toku`), nigdy samym kolorem.
- Procenty w kosztach bez setnych; kwoty `usd()`; „x/y” tylko gdy y jest celem.
- Hover **dodaje** (karta obok celu), nigdy nie zamienia widocznego tekstu.
- Element graficzny stoi **przy swoim napisie**, nie między napisami.

### 5.1 Język projektu (USPRAWNIENIA_PANELU E7)

- Panel, pasek planu, agentów i cache mówią językiem projektu, nie aplikacji. Polskie zdanie stoi w kodzie i jest kluczem pary w
  `plugin/core/panel/words-<moduł>.mjs`; mówi je `tr` z `lang.mjs` w miejscu rysowania, nigdy przy ładowaniu modułu.
- Klucze, stany i porównania biorą wartość polską albo techniczną, nigdy przetłumaczone słowo. Komendy i linie czytane przez programy zostają.
- To samo polskie zdanie ma wszędzie to samo angielskie. Słowniczek: `docs/plany/USPRAWNIENIA_PANELU/WPIS_ETAP_7_1.md`, sekcja 5.
- Po angielsku: cudzysłów “…”, kropka dziesiętna, procent bez spacji, data `RRRR-MM-DD`. Słowo, które po polsku mieści się przy 31 kolumnach, mieści się też po
  angielsku; w razie potrzeby zdanie jest krótsze.
- Pozostałe sześć modów mówi po polsku.

## 6. Układ i responsywność (desktop liczy jak CSS — P-043)

- Element flex nie zwęża się poniżej najdłuższego słowa ani etykiety przycisku. Przycisk i ikona:
  `Box flexShrink={0}`. Wiersz bez `flexWrap`, który się nie mieści, wychodzi poza rodzica.
- **Jedna decyzja układu na panel**: poniżej `STACK_BELOW = 48` kolumn (`bodyColumns`) każdy
  przycisk schodzi **pod** swoje słowa, od 48 stoi obok. Nigdy wiersz po wierszu.
- Tekst do ucięcia: pudełko o **bazie zerowej** `width={0}` + `flexGrow` (`minWidth={0}` i
  `wrap="truncate"` nie wystarczą — P-043 pkt 6).
- Zawijany rząd przycisków: `rowGap` (natywny przycisk 28 px, bez odstępu się styka).
- `Svg` obok przycisku we własnym `Box` (wtedy skaluje się do pudełka).
- Wiersz desktopu ~24 px, komórka ~9,8 px, tekst ~6,8 px na znak (P-024). Nad polem kolumna ma
  7,5 px CSS (pomiar 2026-12-23, ekran 125 %).
- Mieści się: **40 kolumn** każda zakładka (test), Komendy ≤ **1313 px** wysokości (test),
  wąski panel podziału okna (31, 44, 75, 94 kolumn — `narrow.test.ts`, model CSS).
- Próba wyglądu zawsze na **najdłuższych realnych danych** (najdłuższa nazwa, ścieżka, opis).

## 7. Przyciski

- **`primary` tylko dla zakładki wybranej i jednej akcji głównej** (Start etapu, Wyślij do czatu,
  Tak). Wartość wybrana w grupie (próg, filtr, widok) to `secondary` z kropką: `● 98 %`
  (przegląd 2026-10-15: biały przycisk w pięciu rolach nie mówił nic).
- **Kolor błędu (`error`) tylko dla tego, co nie działa** albo wymaga naprawy; liczby, nagłówki
  list i uwagi — `warning` (musztarda) albo `inactive`.
- Wyłącznie natywny `Button`: `primary` — jak wyżej;
  `secondary` — akcje wierszy; przycisk-duch to osobny prop `plain` (np. chevron `▾` karty agenta),
  nigdy `variant="plain"` — ten wywraca panel (P-051). Kolor etykiety, dzieci `Text` i
  obrys wokół desktop **ignoruje** (P-042).
- Kliknięcie tylko na `Button`. Efekt kliknięcia: błysk ramki karty (`pressed`) i etykieta „✓
  Wysłano” na chwilę — nigdy hover odwracający tekst („tragedia”).
- Jedna akcja główna na sekcję; reszta drugorzędna.

## 8. Rysunki (`Svg`)

- **Zawsze niepusty `alt`** — bez niego desktop rysunku nie rysuje (P-042, P-044).
- `width="100%"` w znacznikach daje ~375 px (domyślne 300 × 150); stały `width`/`height` skaluje
  się do szerokości miejsca z proporcją. Na tła: 1 : 100. `isInteractive` (hover, SMIL, `<title>`)
  ma ramkę stałego rozmiaru — nie na tła.
- Rysunek pod treścią (pasek z hoverem, wykres) **nie maluje własnego tła** (`fill="none"`): na
  zakładce w samej ramce tło w kolorze kartki stoi jako pas (E4).
- Obie palety w CSS rysunku; reguła tylko dla pary atrybut–kolor obecnej w rysunku (budżet).
- **Pełne słowa po najechaniu — natywny dymek z `<title>`, nigdy własna kapsuła** (E5, Łukasz:
  „dajmy po prostu ten natywny z caloscia i tyle, nie komplikujemy”). Własna kapsuła w `Svg`
  się ucina na krawędzi ramki, miga, łapie hover poza ikoną, a zawinięta podnosi wiersz
  w spoczynku. Element chwilowy nigdy nie zmienia geometrii spoczynku — test wysokości spoczynku
  stoi obok testu nowego zachowania.
- **Stan bez polegania na barwie** (E5): znacznik ≥ 3 : 1 do kartki w obu wyglądach, stany różni
  kształt — zrobiony pełny, w toku połowa w obrysie, czeka sam obrys, nie przeszedł pełny w glinie.
  Trzech wypełnień parami ≥ 3 : 1 i do białej kartki nie ma.
- Wykres to geometria; każde słowo stoi w pudełku, które liczy układ (tekst w `Svg` się nie
  zawija i jest szacunkiem metryki). Wyjątek: krótkie podpisy skali konturami liter Nunito, bo ich szerokość jest znana.
- **Warstwy na desktopie:** `Box` z `position="absolute"` jest malowany nad zwykłymi elementami, niezależnie od kolejności. Rysunek, który ma
  leżeć na takiej warstwie (postać na drodze), sam jest warstwą, później w drzewie.

### 8.1 Logo i ikona (NOWY_WYGLAD E5, zatwierdzone przez Łukasza 2026-12-25)

- **Znaczenie.** RelAI to przewodnik, który bezpiecznie prowadzi trudną trasą do celu: ma plan na tablecie, patrzy na chorągiewkę
  i pokazuje drogę. Plecak niesie słój kontekstu i stoper z paska cache, tablet pokazuje drogę etapów z paska planu.
- **Pliki** w `docs/zasoby/branding/`: `logo.webp` (z napisem, od 90 px szerokości), `logo.svg` (ikona, od 32 px), `logo-maly.svg`
  (16 i 24 px), `banner.webp` (README). Źródła bez strat: `GRAFIKI/{logo-zatwierdzone,ikona-zatwierdzona,ikona-najmniejsza}.webp`.
- **Logo z napisem jest obrazem, ikony są kształtami.** Duży rysunek przerysowany na kształty tracił szwy, twarz i znaki na tablecie.
- Tło: dowolne, czarny obrys trzyma rysunek na białym i na ciemnym. Nie dokładaj poświaty, cienia ani kafla.
- Napis to zawsze RelAI: „Rel” kremowe, „AI” pomarańczowe. Niczym go nie zasłaniaj, nie przerysowuj innym pismem.
- Ikona pokazuje całą dłoń, kapelusz i chorągiewkę. Nie wycinaj jej z dużego logo, bo kadr je ucina.

## 9. Wydajność

- Budżet drzewa: **waga ≤ 1 200** (`treeWeight`: element 1, `Svg` z treścią 5, pusty obrys 1) na
  najgorszych danych — `redraw.test.ts`, `map.test.ts`. Znaki nie są miarą: 250 tys. znaków w ~210
  elementach się rysuje, 1 344 elementy już nie (sonda 2026-10-15, P-023 pkt 7).
- **Drugi budżet — znaki drzewa ≤ 280 tys.** (`isDrawable` w `pane-parts.tsx`, SZACUNEK): wiele
  rysunków z hoverem waży więcej, niż liczy waga (E4: waga 1 045, 338 tys. znaków — pusty panel).
  Zakładka, która nie mieści się nawet w samej ramce, pokazuje zakładki, jedno zdanie i
  „Zwiń wszystko” — **nigdy pusty panel**, także po przeładowaniu z zapamiętanym rozwinięciem.
- Długie listy stronicowane: dokumenty po **12**, diff po **40** wierszy (przy 60 znikała scena), treść dokumentu częściami po ok.
  24 tys. znaków, kokpit modów po ok. 30 wierszy. Inne listy: 12 pozycji i jedno zdanie o reszcie.
- Sekcje ciężkie zwinięte domyślnie (stan w `$.state`), zwinięta sekcja nie rysuje treści.
- **Pojedynczy `Svg` ≤ 131 072 znaki** (granica silnika), a cały pasek nad polem mieści się w drugim
  budżecie: figurka agenta waży ~11 tys. znaków, dlatego sekcja ma najwyżej sześć w rzędzie, a panel
  agentów rysuje pierwsze dziesięć kart (`DRAWN_CARDS`), starsze słowami.
- Dane zakładki z pamięci (`remember`), nie przy każdym rysowaniu.

## 10. Klucze elementów

- Unikalne w całym drzewie (silnik odrzuca dwa `Button` o jednym kluczu). Przed nadaniem nowego
  klucza sprawdź istniejące (`sheet` to sekcja Ściąga, `tab-sheet` — dawna zakładka).
- Element JSX: `{ type, props: { key, … }, children }` — `children` na wierzchu, nie w `props`.

## 11. Proces pracy nad wyglądem

1. **Sonda przed projektem**, gdy nie wiesz, co nośnik umie — małe pola, kontrola pozytywna
   (surowy hex, `red`), zrzut obu wyglądów.
2. **Trzy warianty w prawdziwym nośniku** (mod z przełącznikiem), różne **kształtem** już w stanie
   domyślnym, na realnych danych; przełącznik wariantu — tak, symulacja jasnego/ciemnego — **nie**
   (Łukasz przełącza aplikację sam).
3. **Każde drzewo przez `claude plugin test` z montażem na desktopie** przed pokazem (pusty panel
   „has not drawn” = drzewo odrzucone przez walidator).
4. Po akceptacji przenosisz do produktu **kształt** wariantu, nie tylko barwy; przed oddaniem
   zrzut/model drzewa **obok zaakceptowanego zrzutu**, punkt po punkcie (karty? linie? ramki?
   kolumna przycisków?).
5. Pomiar na żywo: kopia zainstalowanego pluginu do katalogu roboczego, podłożenie, `/reload-plugins`;
   zła wersja — natychmiast przywrócić kopię.
6. **Zrzuty robisz sam** skryptami z `narzedzia/` (README tam): `zrzut-panelu.ps1` naciska
   zakładki i przyciski panelu przez UI Automation i fotografuje okno (PrintWindow, także
   zasłonięte), `-UnfoldAll` rozwija każdą sekcję, `lupa.ps1` powiększa szew ×10. Człowiek
   przełącza tylko wygląd aplikacji i `/reload-plugins`. Okno zminimalizowane — zrzutu nie będzie.
   Prośba o zrzut pasków — zwykły tekst, bez pola pytania (P-041).
7. Słowa Łukasza z każdej rundy do dziennika; zrzuty `docs/zasoby/PANEL_RELAI/zrzuty/<PLAN>_<E>_r<N>_*`.

## 12. Lista kontrolna przed oddaniem

- [ ] Kształt zgodny z zaakceptowanym wzorem (4.1b i 4.1c): scena, karta, kafle, listy; ramka tylko przy decyzji.
- [ ] Główny przycisk powyżej 480 px przy 31 kolumnach.
- [ ] Ciemny i jasny wygląd, pełne okno i wąski panel (< 48 kolumn), najdłuższe dane.
- [ ] Żaden tekst ani przycisk poza swoim obrysem (`narrow.test.ts`, 40 kolumn, wysokość).
- [ ] Tekst tylko w kluczach z tabeli 2.1; nowy kolor ma decyzję w `theme.mjs` (test rdzenia).
- [ ] Każdy `Svg` z niepustym `alt` i jasną paletą.
- [ ] Najechanie nie zmienia wysokości ani układu spoczynku (dymek tylko z `<title>`).
- [ ] Klucze unikalne; zakładka ≤ 280 tys. znaków i waga ≤ 1 200 na najgorszych danych, które test najpierw liczy.
- [ ] `claude plugin validate` i `plugin test` binarką aplikacji (P-024), rdzeń `node --test`,
      `sync-panel-core.js --check`.
- [ ] Terminal, VS Code i starsza aplikacja: odpowiednik tekstowy, testy zielone (3.8).
- [ ] Nowe słowo ma parę w `words-*.mjs`, a nowy stan ekranu stoi w `english*.test.ts` (`node plugin/core/tools/words-check.js`).
- [ ] Pasek: jeden niski rząd, szerokość wykorzystana, przy zwężaniu okna nic się nie powiększa (3.3).

## 13. Źródła

Brief [STYL_PASKOW_CLAUDE.md](STYL_PASKOW_CLAUDE.md) · pułapki P-017–P-024, P-041–P-044 ·
plan [WYGLAD_PANELU](../../archiwum/plany/WYGLAD_PANELU/STATUS.md) (Aneksy A–H) · zrzuty
`zrzuty/WYGLAD_PANELU_E1_*`, `_E2_*`, `_E3_*` · odnogi PANEL_WASKI, AUDYT_MODOW, SPLIT_VIEW.
