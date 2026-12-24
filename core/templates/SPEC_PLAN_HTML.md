# SPEC_PLAN_HTML — jak wygenerować plan główny w HTML

Zawartość: Szablon jest repertuarem, nie rusztowaniem · Skąd wziąć szablon · Procedura generowania · Wygląd „Szlak” (wybrany 2026-12-23) · Szlak etapów · Rysunki · Zakazy · Dostępność — wymagania, nie sugestie · Druk · Nadpisanie lokalne · Waga pliku · Przykład.

Dotyczy dokumentu: **`docs/plany/<TEMAT>/PLAN.html`**, gdy `docs/USTAWIENIA.md` (albo warstwa
globalna) mówi, że plany główne powstają w HTML. Z tego samego szablonu powstaje pakiet
przekazania (`/relai-handover`).

**Struktura treści jest ta sama co w [`SPEC_PLAN.md`](SPEC_PLAN.md)** — dziesięć sekcji w stałej
kolejności, etykiety FAKT/SZACUNEK, jawny werdykt przy każdym wariancie. Ta specyfikacja nie
zmienia ani jednej reguły merytorycznej; opisuje wyłącznie, **czym** te sekcje wypełnić i **jak**
złożyć plik. Gdy obie mówią co innego o treści, rozstrzyga `SPEC_PLAN.md`.

W HTML powstaje **wyłącznie plan główny**. `STATUS.md`, prompty etapowe i MINIPLAN-y zostają
w Markdown (D-32) — HTML jest dla ludzi, Markdown dla agentów.

## Szablon jest repertuarem, nie rusztowaniem

Stałe jest dwoje: **dziesięć sekcji merytorycznych** (`SPEC_PLAN.md` — plan bez wariantów, ryzyk
czy etapów przestaje być planem) i **wygląd** każdego elementu, żeby wszystkie plany w projekcie
czytało się tak samo. Wszystko poza tym jest do wyboru.

Komponenty z `komponenty.html` — uwaga na boku, diagram przepływu, miara, symulator ze skryptem —
wstawiasz **tylko wtedy, gdy niosą treść tego planu**. Plan bez wyliczeń nie ma symulatora; plan
o jednym przepływie nie potrzebuje diagramu; sekcja bez zaskoczeń nie potrzebuje uwagi. Każdy plan
składasz osobno pod jego własne potrzeby — pusty komponent wstawiony „bo szablon go ma” zabiera
uwagę i niczego nie mówi.

Sekcja, w której naprawdę nie ma treści (typowo 9 — decyzje dla człowieka), dostaje jedno zdanie
albo `—`; nie usuwasz jej i nie wypełniasz watą.

## Skąd wziąć szablon

| Plik | Co zawiera |
|---|---|
| `HTML_PLAN/szablon.html` | szkielet: design tokens, wszystkie komponenty w CSS, spis sekcji, szyld, dziesięć pustych sekcji, skrypt |
| `HTML_PLAN/komponenty.html` | gotowe fragmenty do wklejenia: uwaga, listy celów, tabela, tabela etapów, karta wariantu, diagram, miara, symulator, skrypt symulatora, szlak etapów |
| `HTML_PLAN/rysunki.html` | rysunki: kamień milowy, kafle szlaku, 30 ikon. **Nie czytasz go i nie wklejasz** — wpisujesz nazwę, resztę robi builder |
| `HTML_PLAN/zbuduj.js` | osadza w gotowym pliku pismo i te rysunki, których plan używa (Node, zero zależności) |
| `HTML_PLAN/fonty/` | `nunito.woff2` — jeden podzbiór pisma Nunito, grubości od 400 do 800; obok licencja `nunito-OFL.md` |

Kolejność jest wiążąca:

1. **`docs/zasoby/HTML_PLAN/`** — nadpisanie lokalne projektu (D-62). Istnieje → używasz go
   i nie zaglądasz dalej.
2. **`.claude/relai/templates/HTML_PLAN/`** — kopia z pluginu, utrzymywana przez hook
   `session-context`. Katalog samego pluginu jest dla sesji niedostępny (L-0012).
3. Nie ma ani jednego → powiedz o tym wprost i poproś o uruchomienie sesji z `--add-dir`
   na katalog pluginu — nie improwizuj własnego szablonu.

`komponenty.html` i `zbuduj.js` bierzesz **z tej samej lokalizacji**, z której wziąłeś szablon:
builder czyta pismo i rysunki z sąsiednich plików, a lokalny szablon ma swoje nazwy klas.

## Procedura generowania

1. **Skopiuj** `szablon.html` do `docs/plany/<TEMAT>/PLAN.html`.
2. **Wypełnij znaczniki nagłówkowe:** `{{JEZYK}}`, `{{TYTUL}}`, `{{PODTYTUL}}`, `{{DATA}}`,
   `{{STATUS}}`, `{{LICZBA_ETAPOW}}`, `{{PRACOCHLONNOSC}}`, `{{MODEL_WYKONAWCZY}}`, `{{PODPIS}}`,
   `{{TEMAT_PLANU}}`.
3. **Wstaw szlak etapów** (komponent 13) w miejsce komentarza `<!--{{SZLAK_ETAPOW}}-->` w szyldzie —
   zasady w sekcji „Szlak etapów” niżej.
4. **Wypełnij `{{SEKCJA_1}}`…`{{SEKCJA_10}}`** treścią wg `SPEC_PLAN.md`, składając ją z komponentów
   z `komponenty.html` — bierzesz te, które ten plan potrzebuje, resztę pomijasz. Gdzie `SPEC_PLAN.md`
   każe zrobić tabelę, a jest komponent zwijany (warianty, przypadki brzegowe), w HTML bierzesz
   komponent: treść ta sama, inna forma. `{{SZEPT_N}}`
   to półzdanie z prawej strony nagłówka sekcji — ma mówić, po co ta sekcja jest („gdyby ktoś
   czytał tylko jedno”, „2 wysokie, 2 średnie”). Znaki `&`, `<` i `>` w treści zapisujesz jako
   `&amp;`, `&lt;` i `&gt;`, także w `<code>` i w tekście wziętym z kodu albo od człowieka;
   w atrybucie (`aria-label`) dochodzi cudzysłów prosty: `&quot;`. Znacznik szablonu cytowany w treści
   piszesz przez `&#123;&#123;`, inaczej builder uzna go za własny.
5. **Symulator** — tylko gdy plan zawiera wyliczenia, którymi da się pokręcić.
   - **Ma wyliczenia:** wklej komponent 10 (karta z polami) oraz komponent 12 (skrypt) w miejsce
     `/*{{SKRYPT_SYMULATORA}}*/`, po czym wypełnij `{{KLUCZE_SYMULATORA}}`, `{{LOCALE}}`,
     `{{FUNKCJA_LICZ}}`, `{{FUNKCJA_ODSWIEZ}}` — a przy wykresie skumulowanym również
     `{{MIESIECY_WYKRESU}}`, `{{ZNACZNIKI_OSI}}`, `{{JEDNOSTKA_OSI}}`, `{{OPIS_PUNKTU}}`.
   - **Nie ma:** nie wklejasz nic i **nie wypełniasz żadnego z tych znaczników** — one istnieją
     wyłącznie wewnątrz komponentu 12, więc w Twoim pliku ich po prostu nie ma. Znacznik
     `/*{{SKRYPT_SYMULATORA}}*/` zostaw nietknięty: builder usunie go po cichu i napisze „Plan bez
     symulatora”. Żadnych wartości pustych, żadnego martwego kodu.
6. **Uruchom builder:** `node <katalog szablonu>/zbuduj.js docs/plany/<TEMAT>/PLAN.html`.
   Osadza pismo i rysunki, usuwa nietknięte znaczniki opcjonalne (symulator, szlak) i kończy kodem:
   - **0** — plan gotowy;
   - **1** — plan ma lukę: linia `UWAGA` wypisuje niewypełnione znaczniki, nazwy rysunków, których
     nie ma, Twoje `id` noszące nazwę rysunku (`id="etap-1"`) albo odnośniki donikąd (przystanek
     `#e3` bez wiersza `<tr id="e3">`). To błąd, nie ostrzeżenie. Poprawiasz plik i uruchamiasz
     builder jeszcze raz;
   - **2** — złe wywołanie albo niepełna kopia szablonu: nie ma pliku planu, pisma albo rysunków.

   Ponowne uruchomienie na gotowym planie niczego nie zmienia. Gdy aneks używa rysunku, którego
   w planie jeszcze nie było, uruchamiasz builder ponownie, a on dołoży tylko ten rysunek.
7. **Otwórz plik i sprawdź**, że symulator liczy, bloki się zwijają, a strona nie przewija się
   w poziomie. Bez tego kroku plan nie jest gotowy.

## Wygląd „Szlak” (wybrany 2026-12-23)

Ten sam wygląd co panel RelAI i paski nad polem. Dokument jest szlakiem: spis sekcji z lewej to
droga z numerami, sekcja zaczyna się kamieniem milowym z rysunkiem i kreską darni, etapy i warianty
są przystankami, a przystanki łączy droga. Barwy są spokojne, całość pisze Nunito. Elementy stoją
wprost na stronie, bez kartek i cieni.

- **Jasny i ciemny** przełączają się same, według ustawienia systemu czytelnika.
- **Układ:** od 1080 px spis stoi z boku; niżej jest przewijanym paskiem u góry. Do 640 px wiersze
  tabel składają się w bloki z podpisami pól, a przycisk „Rozwiń wszystko” znika.
- **Ruch** tylko w odpowiedzi na człowieka: rozwinięcie bloku i przeliczenie liczby. Przejście do sekcji
  jest natychmiastowe.

Wygląd zmienia się **wyłącznie przez tokeny** w `:root` — nie dopisuj reguł pod konkretny plan.
Tokeny są w dwóch blokach: pierwszy to wygląd jasny i wydruk, drugi ciemny. Pionowa droga
(`--droga-pion`, `--droga-przebyta`) jest obrazem zapisanym w tokenie: zmieniając `--droga` albo
`--przebyta`, zmieniasz też barwę w tym obrazie. Pinezki i ikony mają własne barwy w `rysunki.html`.

| Token | Jasny | Ciemny | Do czego |
|---|---|---|---|
| `--kartka` | `#fffdf7` | `#15161a` | tło strony |
| `--kartka-2` | `#f8f1e2` | `#20242e` | wnętrze przystanku, uwaga, symulator |
| `--tlo` | `#f2e9d8` | `#262b36` | ziemia pod szlakiem |
| `--txt`, `--txt-2` | `#312c25`, `#61594c` | `#f3f1ea`, `#bdb9ad` | tekst i opis |
| `--bursztyn` | `#7d5205` | `#f2c063` | odnośnik, SZACUNEK, ryzyko średnie |
| `--zielen` | `#2a6323` | `#86d694` | FAKT, wybrany, wartość dodatnia, kryterium odbioru |
| `--zle` | `#9c2f18` | `#ff9c80` | ryzyko wysokie, wartość ujemna, ścieżka wyjątkowa |
| `--droga`, `--przebyta` | `#a7b0c0`, `#3fa85a` | `#6c7890`, `#3fa85a` | droga przed nami i przebyta |
| `--tu` | `#f2ae45` | `#f2ae45` | przystanek, przy którym jesteśmy, słupek miary |
| `--pis` | Nunito | Nunito | wszystko, co jest słowem i liczbą |
| `--mono` | systemowy | systemowy | kod i nazwy plików |

`--txt-3` służy wyłącznie znakom i kreskom: na słowo ma za mały kontrast.

## Szlak etapów

Etapy planu widać w dwóch miejscach: jako drogę w szyldzie (komponent 13) i jako tabelę w sekcji 6,
której pierwsza kolumna jest tą samą drogą (`<table class="etapy">`, komponent 4). Kolumny tabeli są
te z `SPEC_PLAN.md`. Przystanek w szyldzie prowadzi do wiersza tabeli: `href="#e1"` → `<tr id="e1">`.

| Klasa na `<li>` i `<tr>` | Znaczy | W szyldzie | W tabeli |
|---|---|---|---|
| *(bez klasy)* | jeszcze przed nami | pusty krąg | szara obręcz |
| `gotowy` | następny do startu | bursztynowa pinezka | bursztynowa obręcz |
| `teraz` | w toku | niebieska pinezka | pełny bursztynowy krąg |
| `zrobiony` | zamknięty | zielony znak, droga do niego też zielona | zielona obręcz i droga |
| `pominiety` | wypadł z planu | krąg z kreską | przerywana obręcz |

- **Nowy plan:** pierwszy etap ma klasę `gotowy`, pozostałe są bez klasy. W `<small>` stoi szacunek,
  a przy pierwszym także słowo: `start · 1 sesja`.
- **Po akceptacji** stanów w planie nie zmieniasz: plan jest zamrożony, a postęp prowadzi `STATUS.md`.
  Stany `teraz` i `zrobiony` są dla dokumentów, które powstają w trakcie pracy, np. pakietu przekazania.
- **Stan mówi też słowo** w `<small>` („start”, „w toku”, „zamknięty”), nigdy sama barwa.
- **Szlak stoi w jednym rzędzie**; gdy etapy się nie mieszczą, przesuwa się w bok. Nazwa etapu ma
  do czterech krótkich słów.
- Kafle numerujesz `etap-1`, `etap-2`… w kolejności etapów; jedenasty etap dostaje znowu `etap-1`.
- Przerwa między etapami jest wierszem tabeli z `—` zamiast numeru; w szyldzie jej nie ma.

## Rysunki

Rysunek wstawiasz nazwą: `<use href="#r-NAZWA"/>`. Zamknięta lista nazw:

| Do czego | Nazwy |
|---|---|
| dokumenty | `dokument`, `ksiegi`, `folder`, `archiwum`, `lista`, `strona` |
| plan i kierunek | `mapa`, `cel`, `kompas`, `rozwidlenie`, `kalendarz`, `ster` |
| stan i uwaga | `medal`, `ostrzezenie`, `ratunek`, `tarcza`, `koperta`, `lupa`, `zarowka` |
| liczby i czas | `wskaznik`, `sakiewka`, `skarbonka`, `lampa` |
| praca i narzędzia | `robot`, `narzedzia`, `kowadlo`, `klocki`, `skrzynia`, `roslina`, `rakieta` |

Obręcz wokół rysunku to klasa `przyst`, a jej barwę zmienia `b-niebo`, `b-zielen`, `b-glina` albo
`b-kamien` (bez klasy: bursztyn). Rysunek stoi **przy liczbie albo uwadze, którą objaśnia**. Zdanie,
które bez niego mówi to samo, zostaje bez rysunku.

## Zakazy

1. **Zero żądań sieciowych.** Żadnego `http://` ani `https://` w `src`, `href` i `url()`. Pismo
   i obrazy wyłącznie w pliku: inline SVG albo `data:` URI. Plan bywa czytany bez internetu.
2. **Zero fioletu i poświaty** (D-61a — to jedyny zakaz kolorystyczny, który przetrwał).
3. **Zero emoji.** Ikonografia to rysunki z listy wyżej, inline SVG albo znaki typograficzne.
4. **Zero animacji ozdobnych.** Ruch tylko tam, gdzie niesie informację: rozwijanie bloku, obrót
   strzałki, przeliczany licznik. **Zakaz kropki wędrującej po diagramie** — była, została
   usunięta 2026-08-08 jako ruch bez treści. Ścieżkę główną od wyjątkowej odróżnia linia ciągła
   kontra przerywana, co działa też na wydruku.
5. **Zero generycznych fraz i grafik zastępczych.**
6. Każdy plik respektuje `prefers-reduced-motion` — to jest już w szablonie, nie usuwaj.
7. **Zero barw wpisanych na stałe** w diagramie, `style=` i skrypcie planu. Bierzesz klasy
   z komponentu 8 albo `var(--…)`: barwa z atrybutu znika w ciemnym wyglądzie.
8. **Zero kartek, pinezek w rogu, taśm i odręcznego pisma.** To wygląd planów sprzed 2026-12-24.

## Dostępność — wymagania, nie sugestie

- Bloki zwijalne to `<button>` z `aria-expanded` i `aria-controls`; muszą działać z klawiatury.
- Każdy `<svg role="img">` ma `aria-label` **opisujący treść słowami** — czytnik ekranu nie
  zobaczy kształtów. „Diagram przepływu” to za mało; wypisz kroki.
- Rysunki ozdobne i ikony mają `aria-hidden="true"`; obok zawsze stoi słowo.
- Suwak sprzężony z polem liczbowym jest `aria-hidden="true"` i `tabindex="-1"` — inaczej
  użytkownik klawiatury przechodzi przez tę samą wartość dwa razy.
- Tabele zawsze w `.przewin` i z `<thead>`: bez niego wiersz na telefonie nie ma podpisów pól.
- Słowa mają kontrast co najmniej 4,5 : 1 w obu wyglądach; własny token sprawdzasz w obu.

## Druk

Reguły druku są w szablonie: jasne tło także przy ciemnym systemie, wszystkie bloki rozwinięte, bez
spisu i ruchu, wiersz tabeli zawsze w całości na jednej stronie. Plan drukujesz z przeglądarki
(`Ctrl+P`, „Zapisz jako PDF”); nic nie trzeba rozwijać przed wydrukiem.

## Nadpisanie lokalne

Pełny przebieg opisuje skill `relai-planning` (D-62). W skrócie: przy pierwszym wygenerowaniu planu
HTML w projekcie pada — **raz na projekt** — pytanie o zmianę stylu. Zgoda kopiuje całe drzewo
`HTML_PLAN/` (razem z `fonty/` i `rysunki.html`) do **`docs/zasoby/HTML_PLAN/`**; ta kopia **ma
pierwszeństwo** przed wersją z pluginu i przeżywa jego aktualizacje, bo hook pisze wyłącznie do
`.claude/relai/templates/`. Z `fonty/` bierzesz pliki `nunito*`; inne to resztki po wersji sprzed Szlaku.
Wygląd zmieniasz **tylko przez tokeny w `:root`**. Odpowiedź — także
odmowną — zapisujesz wierszem „Szablon planu HTML” w `docs/USTAWIENIA.md`, inaczej pytanie wróci
(L-0006).

**Lokalny szablon sprzed Szlaku** poznajesz po tym, że w jego `szablon.html` nie ma ciągu
`{{RYSUNKI}}`. Dalej go używasz, razem z jego `komponenty.html` i `zbuduj.js`; nie nadpisujesz go i nie
mieszasz z nowym. W podsumowaniu planu mówisz jedno zdanie: „RelAI ma nowy wygląd planów (Szlak);
ten projekt trzyma własny szablon w `docs/zasoby/HTML_PLAN/` — jeśli chcesz nowy, powiedz”.
To zdanie, nie pytanie: na odpowiedź nie czekasz i niczego nie zapisujesz.

## Waga pliku

Plan waży zwykle 170–240 KB, z czego ok. 50 KB to osadzone pismo, a 50–60 KB rysunki. To świadomy
koszt samowystarczalności: plik działa bez internetu i wygląda tak samo u każdego odbiorcy.
**Granica to 300 KB.** Przekracza ją zwykle obraz wklejony do treści: zapisujesz go jako WebP
w rozmiarze, w jakim stoi na stronie (najwyżej dwa razy większym).

## Przykład

Szlak w szyldzie i wiersz tabeli etapów z planu, który dopiero czeka na akceptację:

```html
<ol class="szlak" aria-label="Etapy planu">
  <li class="gotowy"><a href="#e1"><svg class="droga" aria-hidden="true"><use href="#etap-1"/></svg><b>E1</b> Pomiar przejścia <small>start · 1 sesja</small></a></li>
  <li><a href="#e2"><svg class="droga" aria-hidden="true"><use href="#etap-2"/></svg><b>E2</b> Sprzątanie cache <small>1–2 sesje</small></a></li>
  <li><a href="#e3"><svg class="droga" aria-hidden="true"><use href="#etap-3"/></svg><b>E3</b> Przenosiny i narzędzia <small>1–2 sesje</small></a></li>
</ol>

<div class="przewin">
  <table class="etapy">
    <thead><tr><th>Etap</th><th>Nazwa</th><th>Zakres</th><th>Szacunek</th><th>Efekt widoczny</th></tr></thead>
    <tbody>
      <tr id="e1" class="gotowy">
        <td class="id">E1</td>
        <td>Pomiar przejścia</td>
        <td>Kopia repozytorium z układem <code>plugin/</code>, instalacja starej wersji, potem aktualizacja; wynik „nie przechodzi” zatrzymuje plan</td>
        <td>1 sesja <span class="et et-s">SZACUNEK</span></td>
        <td>Plugin działa z 4,8 MB zamiast 121 MB, przed jakąkolwiek zmianą w repozytorium</td>
      </tr>
    </tbody>
  </table>
</div>
```

Po `zbuduj.js` droga w szyldzie ma trzy przystanki: bursztynową pinezkę przy E1, pusty krąg przy E2
i krąg z chorągiewką przy E3. Kliknięcie przystanku przenosi do wiersza tabeli.
