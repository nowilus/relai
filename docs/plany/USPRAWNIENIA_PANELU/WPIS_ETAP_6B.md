# WPIS_ETAP_6B — komplet dla sesji prowadzącej

Plan USPRAWNIENIA_PANELU, etap E6, część B „Dokumenty”. Gałąź `claude/panel-e6b-dokumenty-017a1b`, baza `2e6f2b7`.
Wspólnych dokumentów, statusu i plików innych części ta część nie ruszała; wszystko, co mają dostać, jest niżej.

## 1. Linia statusu i dziennika wdrożenia (`STATUS.md`)

Wiersz E6 zostaje `W TOKU` do scalenia trzech części. Dziennik wdrożenia:

- 2026-12-24 — E6, część B zamknięta na własnej gałęzi: „Dokumenty” w stylu Szlaku, folder pod nazwą, dokument bez zmian otwiera się na
  treści, filtr naprawdę filtruje. Mod panel 626/626 na 2.1.355; na 2.1.295 pięć znanych porażek i żadnej nowej. Niewydana. Zostaje scalenie i obejrzenie w aplikacji.

## 2. Wpis do `docs/DZIENNIK.md`

### 2026-12-24 — USPRAWNIENIA_PANELU E6, część B: „Dokumenty” w stylu Szlaku

Autor: RelAI (Opus 5.6) + Lukasz

**Zrobione:**

- U8: „Zmienione” pokazuje wyłącznie zmienione dokumenty, „Wszystkie” wszystkie. Dopóki człowiek nie wybierze sam, zakładka otwiera się
  na „Zmienione”, gdy jakieś są, a inaczej na „Wszystkie”. Pusty filtr mówi jednym zdaniem, co nacisnąć.
- U6: pod każdą nazwą stoi folder, tylko tak długi, jak trzeba, żeby odróżnić dwa dokumenty o tej samej nazwie. Pełna ścieżka jest
  w oknie dokumentu i w etykiecie dla czytnika ekranu.
- U7: dokument bez zmian otwiera się na treści, zmieniony na zmianach. Nowy plik spoza gita jest oznaczony „nowy” i pokazuje treść.
  Ręczne „Podgląd” obowiązuje dla kolejnych dokumentów, a „Zmiany” je cofa.
- Na górze stoi scena z półką dokumentów, pod nią cztery przyciski, dalej lista. Pierwsze cztery zmienione dokumenty są kaflami, reszta
  wierszami Szlaku. „Wszystkie” ma grupy, „Foldery” drogę od folderu do folderu.
- Listy idą stronami po 12, więc każdy dokument jest osiągalny. W 0.26.1 grupa i folder kończyły się na 40.
- Okno dokumentu stoi zaraz pod naciśniętym wierszem. Zmiany idą stronami po 40 wierszy, długa treść częściami po około 24 tys. znaków,
  dziennik od najnowszych wpisów. W 0.26.1 treść była ucinana na 60 tys. znaków.
- Wiersz różnicy dłuższy niż 400 znaków jest skracany z liczbą brakujących znaków. Strona HTML z fontem w jednej linii (ponad 100 tys.
  znaków) potrafiła dotąd zabrać całą zakładkę razem z przyciskiem zamykania.
- Zakładka mówi prawdę w trzech stanach, w których dotąd się myliła: dokument zapisany i zacommitowany w tej samej turze, projekt bez
  pierwszego commita i zmieniony plik binarny.

**Zweryfikowane — jak dokładnie:**

- Mod panel: 626/626 na 2.1.355. Na 2.1.295 621 z 626; pada pięć znanych testów: trzy „the band order”, „the plan bar, calm”
  i „the bar in the tool's own colors”.
- Panel rdzenia 374/374 (w tym `mods-parity` i `sync`), Spójność adapterów 3/3. Kopie rdzenia zgodne (46 plików).
- `claude plugin validate panel`: kod 0, przechodzi z ostrzeżeniami. Uwagi typów w kodzie zakładki to tylko brak opisów plików `.mjs`; dwie
  w `register.tsx` (TS2345) są takie same na `main`.
- Podgląd prawdziwych drzew zakładki w Edge bez okna, przy 31, 46, 54, 60, 75 i 94 kolumnach, w ciemnym i jasnym wyglądzie: zmienione z długimi
  nazwami, zmienione według folderów, archiwum na drugiej stronie, foldery, otwarty dokument, projekt bez gita, pusty filtr. Tak samo stan z otwartą
  różnicą i czekającą kartą. Znalezione i poprawione: kafel przy 54 kolumnach gubił numer planu z końca folderu.
- Kontrast słów narysowanych w tych drzewach: 293 rysunki, 4828 par barwy z podłożem, 0 poniżej 4,5 : 1; stan z kartą 868 par, też 0.
- Najcięższe dane (około 460 dokumentów, 350 w jednej grupie, długie nazwy, długa różnica): największa zakładka 275 422 znaki przy granicy 280 000,
  waga najwyżej 647 z 1200, największy rysunek około 66 tys. z 131 072. Test najpierw liczy, co program widzi; podłożona strona po 40 wierszy pada.
- Gdy rysunek mimo to się nie mieści (karta nad otwartym dokumentem, nazwy długie jak zdanie), lista przechodzi na wiersze słowami: te same
  dokumenty i przyciski, okno z „Zamknij”. Bez tej drogi zakładka znikała; sprawdzone czterema testami, które na wcześniejszym kodzie padały.
- Przy 31 kolumnach pierwszy przycisk stoi ze sceną bez przewijania, a pierwszy dokument zaczyna się w tym samym widoku.
  *(Sprostowanie sesji prowadzącej 2026-12-24: miara w teście pomijała odstęp między rzędami przycisków; dokument kończy się na 490 px, nie na 478.)*
- Stan z 0.26.1 (otwarty dokument, filtr, układ, rozwinięcia) otwiera się bez błędu; dokument, którego już nie ma, też.
- Ocena wpływu i recenzja (osobny subagent, tylko odczyt): WARN, 0 wysokich, 3 średnie, 7 niskich. Średnie to trzy nieprawdziwe zdania na ekranie:
  „Od ostatniego commita” przy dokumentach już zacommitowanych, sprzeczność w projekcie bez pierwszego commita i „Bez zmian” przy zmienionym
  pliku binarnym. Poprawione z testami. Z niskich poprawionych pięć; martwy kod rdzenia i komentarz we wspólnym pliku zostają do domknięcia.
- Tester (osobny subagent): 43 podłożone defekty; 31 złapały testy autora, pozostałe 12 łapią testy testera, dziś w zestawie
  (`documents-gaps.test.ts`). Znalazł 8 prawdziwych błędów: 2 wysokie (zakładka znikała z czekającą kartą nad otwartą różnicą, a „Zwiń wszystko”
  jej nie ratowało), 3 średnie (to samo przy bardzo długich nazwach, wolne skracanie nazw, lista uciekająca po commicie) i 3 niskie.
  Wszystkie poprawione; siedem ma stały test w `documents-edges.test.ts`. Test szybkości skracania pominięty, bo zależał od obciążenia komputera.
- Jeden test Komend przekroczył 5 s przy trzech przebiegach naraz; samotnie przeszedł (`now-tab.test.ts` 29/29).
- Wzorzec klucza na dodanych wierszach nic nie zwraca (kontrola na sztucznej próbce trafia), zależności bez zmian.

**Świadomie odłożone:**

- „Kafle” nazywają się teraz „Lista”, a „Drzewo” „Foldery”. Zagnieżdżone drzewo w rysunku nie mieści się w budżecie (wiersz listy to około
  5 tys. znaków, a lista Szlaku nie ma wcięć), więc widać drogę do otwartego folderu i jego zawartość.
- Otwarta jest jedna grupa naraz, tak jak w Komendach (E5). Rozwinięcia zapisane przez 0.26.1 działają: zostaje pierwsza z otwartych.
- Strona różnicy ma 40 wierszy zamiast 60 z `DESIGN.md`: przy 60 scena znikała po otwarciu długiej różnicy i zakładka skakała.
- Poświata pod kursorem gaśnie, gdy dokument jest otwarty; jej miejsce w budżecie bierze treść.
- Dokument czytany w „Podglądzie” zostaje na treści, gdy Claude go w tym czasie zapisze. Dokument otwarty na zmianach wraca na treść po commicie.
- Zapis poleceniem powłoki dalej nie liczy się do „w tej turze”; mówi o tym legenda pod listą (tak było dotąd).
- Do domknięcia E6 (pliki wspólne, sekcja 8): wada `snug`, nieużywane części rdzenia i nieaktualny komentarz w `pane-frame.tsx`.
- W folderach zmienionych licznik stron liczy też wiersze folderów, więc 20 dokumentów w 20 folderach daje „1–12 z 40”.
- Przy 31 kolumnach pojedyncze archiwalne nazwy z dwiema datami skracają się do tego samego napisu (tester: 7 par na 536 dokumentów). Pełna nazwa
  jest w oknie i w etykiecie.
- Komuś, kto w 0.26.1 zwinął samą grupę „Rdzeń”, zakładka pokaże same nagłówki grup, tak jak ją zostawił.

**Do zrobienia przez człowieka:**

- Obejrzeć zakładkę w aplikacji po scaleniu (lista w sekcji 7).

## 3. Weryfikacja z promptu

- [x] Model sesji ma klasę `strong` albo wyższą, a E5 ma status `ZREALIZOWANY`.
      Opus 5.6; E5 zrealizowany 2026-12-24.
- [x] Spis „przed → po” z testem i przypadkiem, który musi paść.
      Sekcja 4; `documents.test.ts`, „before and after”.
- [x] Każdy punkt zakresu ma test zachowania.
      `documents.test.ts` (47), `documents-gaps.test.ts` (11), `documents-edges.test.ts` (8), `narrow.test.ts`, `redraw.test.ts`.
- [x] Przy 31 kolumnach pytanie i pierwszy przycisk bez przewijania, ze sceną (NW1).
      Osobny test zakładki i wspólny test wąskiego panelu z kartą.
- [x] Najcięższe dane: rysunek, znaki i waga w granicach.
      275 422 znaki, waga do 647, rysunek do około 66 tys.
- [x] Stan z 0.26.1 otwiera się bez błędu.
      Trzy testy „what 0.26.1 left in the session”.
- [x] Podgląd w Edge przy sześciu szerokościach, ciemny i jasny; kontrast co najmniej 4,5 : 1.
      0 par poniżej progu.
- [x] Testy „Mod panel” i „Panel rdzenia”, panel także na 2.1.295 bez nowej porażki.
      626/626 na 2.1.355, 621/626 na 2.1.295 (pięć znanych), rdzeń 374/374; każdy przebieg zapisany przez `record`.
- [x] `sync-panel-core.js --check`, `claude plugin validate panel`, `mods-parity.test.js`.
      Bez różnic; kod 0 z ostrzeżeniami; przechodzi.
- [x] Raport testera i recenzenta we wpisie.
      Sekcja 2; wszystkie wysokie i średnie poprawione.
- [x] Dowód negatywny: `git diff --stat main...HEAD` bez plików innych części.
      19 plików w `panel/` i ten wpis. Wspólne: `register.tsx`, `pane-frame.tsx` i `pane-parts.tsx` (sekcja 8).
- [x] Podstawy bezpieczeństwa.
      Wzorzec klucza bez trafień; nazwy i treść idą jako kształty liter, `Text`, `Code` albo `Markdown`; bez nowych zależności; git tylko przez zamknięte argumenty.
- [x] Wpis części z kompletem.
      Ten plik.
- [x] Katalog roboczy zmierzony, bez kasowania.
      Sekcja 9.

## 4. Spis „przed → po”

Pilnuje go test „every action and number of 0.26.1 is still there” na trzech powierzchniach; obok stoi przypadek z podłożonym brakiem, który pada.

| W 0.26.1 | Teraz |
|---|---|
| Filtry „Zmienione” i „Wszystkie” | te same przyciski, z liczbami; filtr naprawdę zawęża listę |
| Układ „Kafle” i „Drzewo” | „Lista” i „Foldery” |
| Kafel: nazwa, rozmiar, data, plus i minus | kafel (pierwsze cztery zmienione) i wiersz, do tego folder; gdy brakuje miejsca, najpierw ustępuje rozmiar, potem data |
| Znaczek typu MD, HTML, PDF | ikona dokumentu, strony albo archiwum i rozszerzenie w nazwie |
| „w tej turze” i „nowy” | w kaflu, w wierszu i w oknie |
| Grupa z liczbą dokumentów i zmienionych, zwijana | nagłówek Szlaku; jedna otwarta naraz |
| Folder z liczbą zmienionych, rozwijany | wiersz „Rozwiń” albo „Zwiń”; jeden na poziomie |
| Najwyżej 40 dokumentów grupy i folderu | wszystkie, stronami po 12 („Następne”, „Poprzednie”) |
| Okno: pełna ścieżka, „Zmiany”, „Podgląd”, „Zamknij” | karta z tymi samymi przyciskami |
| Różnica stronami po 60 | stronami po 40, z „Od początku” |
| Podgląd ucięty na 60 tys. znaków | całość częściami, z „Pokaż dalej” |
| Plik binarny opisany słowami, HTML jako źródło | bez zmian |
| Błąd gita dosłownie | bez zmian, nad nim zdanie po polsku |
| Skąd „w tej turze” i liczby | legenda pod listą |

## 5. Lekcje i pułapki

Lekcje (propozycje do `docs/LEKCJE.md`):

- **Najpierw koszt części, potem układ.** Kafel to około 21 tys. znaków, nagłówek 10, lista 13 i 5 na wiersz, same zakładki 48 z 280. Pierwszy układ
  (drzewo i wszystkie grupy naraz) powstał przed pomiarem i trzeba go było zmienić. Powtórka L-0415.
- **Zdanie o stanie sprawdzaj dla każdego źródła tego stanu.** „Od ostatniego commita” było prawdą dla gita, a lista brała też pliki tury. Testy
  pilnowały treści okna, nie nagłówka, i niczego nie zauważyły; znalazł to recenzent.
- **Fikstura, która psuje wszystko naraz, ukrywa stany pośrednie.** Błąd gita psuł w teście oba pytania; w repo bez commita pada tylko jedno.
- **Podany do fikstury obiekt bywa kopiowany.** Zmiana `h.numstat` po starcie nie działała; wartość zmienną podaje się funkcją z domknięcia.
- Powtórka L-0116, L-0130 i L-0298: kilka razy heredoc z backslashem i raz gołe `cd` (ostrzeżenia strażnika, bez szkody).

Pułapki (propozycje do `docs/PULAPKI.md`):

- **`snug` ucina końcówkę w około połowie przypadków.** Dobiera wielkość tak, że słowa mają dokładnie szerokość miejsca, a błąd zaokrąglenia
  rzędu 1e-14 każe `fit` je skrócić. Zmierzone: 380 z 760 przypadków. Objaw: folder kończy się „…”, choć się mieści.
- **Przycisk w terminalu i w VS Code pokazuje tylko `label`.** Długa etykieta dla czytnika zasłania tam nazwę; droga słowami ma krótkie przyciski.
- **Silnik testowy odrzuca drugi hook o tej samej nazwie**, a przechwycone `state.set` nie rysuje od nowa: po takim zapisie panel montuje się ponownie.
- **`git diff --numstat` pliku binarnego** daje „-”, które rdzeń zamienia na 0; „+0 –0” znaczy więc „zmieniony, bez policzalnych wierszy”.

## 6. Zmiany do `docs/zasoby/PANEL_RELAI/DESIGN.md` i ryzyka

- Sekcja „Dokumenty”: scena, cztery przyciski, cztery kafle i wiersze; strona listy 12, różnicy 40 (dziś zapisane 60), część treści 24 tys. znaków.
- Długie napisy skraca się w środku: nazwa zachowuje numer i rozszerzenie, folder oba końce.
- Wiersze dokumentów nie mają chorągiewki (`share: null`), więc nic na nią nie zachodzi.
- **NW1** — zostaje otwarte do obejrzenia w aplikacji. Przy 31 kolumnach pierwszy przycisk i pierwszy dokument stoją ze sceną bez przewijania; stały test.
- **UP1** — zostaje otwarte. Terminal, VS Code i starsza aplikacja mają te same dane i przyciski słowami. Na 2.1.295 zostaje pięć znanych porażek, żadnej nowej.

## 7. Co sprawdzić w aplikacji (propozycje linii bramek manualnych)

- **„Dokumenty” w aplikacji: wygląd, reakcja pod kursorem, jasny i ciemny, szeroki panel i trzy panele obok siebie** · źródło: wpis dziennika
  2026-12-24 (E6B) · **OTWARTA**
- **Otwarcie i zamknięcie dokumentu w środku listy: zakładka nie skacze, okno stoi pod wierszem** · źródło: wpis dziennika 2026-12-24 (E6B) · **OTWARTA**
- **Prawdziwy projekt z gitem: liczby zgodne z `git diff --stat`, nowy plik oznaczony „nowy”** · źródło: wpis dziennika 2026-12-24 (E6B) · **OTWARTA**
- **Scena rusza się w trakcie tury i staje po niej** · źródło: wpis dziennika 2026-12-24 (E6B) · **OTWARTA**

## 8. Dla sesji scalającej

- **`register.tsx`** ma dokładnie 798 wierszy, bez zapasu. Moje linie: atom `docList`, domyślny filtr `auto`, stała `shelf` przed `body` i `scene: (trail ?? shelf)?.scene ?? null`.
  Części A i C zmieniają te same dwie linie: trzeba połączyć w jeden łańcuch wszystkie zakładki zwracające `TabView`.
- **Naprawa `snug`** (`core/panel/trailkit.mjs`), do zrobienia raz dla wszystkich zakładek: `Math.min(px, (px * room) / …)` pomnożyć przez 0,999
  albo dać `fit` tolerancję 0,01 px. „Dokumenty” obchodzą to same (`fitMiddle` pyta tych samych funkcji) i po naprawie nic w nich nie trzeba zmieniać.
- **Chorągiewka w `trail.mjs`** (`list`, `gone`): przy krótkim udziale zachodzi na opis wiersza. Opis powinien kończyć się przed nią albo ona stać wyżej.
  „Dokumenty” jej nie rysują; dotyczy pozostałych list.
- **Bez użycia w panelu po tej części:** `docIcon`, `folderIcon`, `previewOf`, `treeHref`, `treeTarget` (`core/panel/documents.mjs`), `FOLDER` (`theme.mjs`)
  i nagłówek `docs` starej kartki. Zostają, bo mają testy rdzenia, a kopie dzielą trzy gałęzie; do usunięcia w „Domknięciu”.
- **Komentarz w `pane-frame.tsx`** mówi jeszcze, że pozostałe zakładki mają kartkę do E6.
- **`pane-parts.tsx` i `pane-frame.tsx`** (wspólne, po kilka wierszy): `TabView` ma nieobowiązkowe pole `lean`, czyli to samo ciało zakładki lżej narysowane.
  `wholePane` bierze je dopiero, gdy zakładka nie mieści się nawet bez sceny. Mapa i Koszty mogą z niego skorzystać.
- **„Zwiń wszystko”** w `register.tsx` zamyka też otwarty dokument.
- Zmiany poza `panel/`: tylko ten wpis. `core/panel/` bez zmian; `panel/hooks/core/scene-docs.mjs` to nowa kopia generatora.
- Nowy zapis `docPick`: `"<tryb>@<lista>|<ścieżka>"`, z pustym trybem, gdy nikt go nie wybrał; `diffPage` pamięta, której strony okna dotyczy. Stary zapis `"<grupa>|<ścieżka>"` jest czytany.

## 9. Katalog roboczy

`.claude/relai/work/USPRAWNIENIA_PANELU/E6/B/` (poza gitem): około 85 MB, około 1,7 tys. plików, głównie zrzuty z Edge i kopie moda do testów. Nic nie skasowane.

Poza katalogiem zostały:

- profil Edge `%TEMP%\relai-e6b-edge` (13 MB),
- `%TEMP%\ed1.mjs` i `%TEMP%\ed8.mjs`,
- skrypty `ed2.mjs`–`ed19.mjs` i `wpis.mjs` w `C:\Users\Lukasz\AppData\Local\Temp\claude\s\303340314304\scratchpad`.
