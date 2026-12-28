# WPIS_ETAP_3 — materiał dla sesji prowadzącej

Gałąź `claude/wyglad-e3-plany-html-d331a1`, baza `258f66f`. Wspólnych dokumentów ten etap nie zmienił. Kolejność poniżej:
co zrobić przy scalaniu, wpis do dziennika, raport testera i recenzenta, lekcje, pułapki, wiersze rejestrów.

## Do zrobienia przy scalaniu

1. **Nałożyć łatkę `E3-poza-zakresem.patch`** z katalogu wspólnych notatek (`git apply <plik>`). Trzy pliki spoza listy „Praca
   równoległa”, przygotowane i sprawdzone, ale niezatwierdzone na gałęzi:
   - `adapters/codex/skills/relai-handover/SKILL.md` — kopia z generatora po zmianie `relai-handover.md`. **Bez niej
     `core/tools/validate-adapters.js` kończy kodem 1**, a w Codeksie zostaje stara instrukcja pakietu. Zamiast łatki można
     uruchomić `node adapters/codex/generate-skills.js`; wynik jest ten sam.
   - `core/templates/README.md` — opisywał Kalam, Hanken Grotesk i karteczki.
   - `core/process/tests/html-plan.test.js` — 9 testów buildera, nazw rysunków i klas komponentów.
2. **`core/panel/theme.mjs` jest bez zmian.** Blok `:root` szablonu zachował wszystkie 12 wartości `ROOT`, a stałej
   `VERBATIM_ROOT` w kodzie nie ma. Pozostałe etapy nic z tego powodu nie robią.
3. Komentarz „direction "Warsztat"” na początku `core/panel/theme.mjs` jest nieaktualny. Zmienia tylko opis; kopie są w modach.
4. Pokazać Łukaszowi próbny plan (ścieżka w sekcji „Katalog roboczy”).

**Linia do tabeli etapów w `STATUS.md`:**

```
| E3 | Plany HTML | ZREALIZOWANY 2026-12-24 | [PROMPT_ETAP_3.md](PROMPT_ETAP_3.md) | nowy szablon planów i pakietu przekazania w stylu Szlaku, Nunito, jasny i ciemny, druk; niewydany; [WPIS_ETAP_3.md](WPIS_ETAP_3.md) |
```

**Linia do dziennika wdrożenia w `STATUS.md`:**

```
- 2026-12-24 — E3 zamknięty na gałęzi: szablon planów w stylu Szlaku, 41 rysunków, pismo Nunito 38 KB zamiast sześciu plików 120 KB.
  Trzy próbne plany bez ubytku treści, 184–240 KB. Czeka na odbiór wyglądu przez Łukasza i scalenie.
```

**Propozycja bramki manualnej:**

```
- **Odbiór wyglądu planów HTML przez Łukasza (próbny plan z katalogu roboczego E3)** · źródło: wpis dziennika 2026-12-24 (E3) · **OTWARTA**
```

## Wpis do `docs/DZIENNIK.md`

### 2026-12-24 — NOWY_WYGLAD E3: plany HTML i pakiet przekazania w stylu Szlaku

**Zrobione**

- `szablon.html` napisany od nowa. Spis sekcji jest drogą z numerami (z boku od 1080 px, niżej pasek u góry), sekcja zaczyna się
  kamieniem milowym z rysunkiem, etapy stoją w szyldzie i w tabeli jako przystanki ze stanem. Jasny i ciemny wygląd przełącza
  system czytelnika. Do 640 px tabele składają się w bloki z podpisami pól.
- Pismo: jeden podzbiór Nunito 400–800 (38 KB) z licencją OFL zamiast sześciu plików Kalam i Hanken Grotesk (120 KB).
- `rysunki.html`: kamień milowy, dziesięć kafli drogi i 30 ikon, wzięte z kształtów wspólnego kodu z E2. Generatory
  `rysunki.mjs` i `pismo.py` leżą obok, a do projektów nie trafiają.
- `zbuduj.js` osadza pismo i tylko użyte rysunki. Kod 1 dostaje plan z niewypełnionym znacznikiem, nieznanym rysunkiem, `id`
  zajętym przez rysunek albo odnośnikiem donikąd; kod 2 to złe wywołanie lub niepełna kopia szablonu.
- `komponenty.html`: 13 komponentów, w tym nowe: tabela etapów i szlak etapów. Symulator pilnuje granic pól.
- Druk: jasne tło także przy ciemnym systemie, bloki rozwinięte, wiersz tabeli w całości na jednej stronie.
- `SPEC_PLAN_HTML.md`, oba `html-plan.md` i `relai-handover.md` opisują nowy wygląd. Projekt z własnym starszym szablonem zachowuje
  go i dostaje jedno zdanie, że jest nowy.

**Zweryfikowane — jak dokładnie**

- Model sesji: Opus 5.6, klasa `strong` (lista z 2026-12-21). E2 ma status `ZREALIZOWANY`.
- `kalam` i `hanken` w szablonie, specyfikacji i obu `html-plan.md`: 0 trafień. Ten sam wzorzec na starej specyfikacji: 3 i 3.
- Treść trzech planów przeniesiona do nowego szablonu i porównana skryptem. Różnic 0; usunięty wiersz i dopisana liczba zostały
  zgłoszone w każdym planie.

  | Plan | Sekcje | Słowa | Liczby | Wiersze tabel | Waga | Oryginał |
  |---|---|---|---|---|---|---|
  | NOWY_WYGLAD | 10 | 2383 | 234 | 42 | 240 KB | 514 KB |
  | USPRAWNIENIA_PANELU | 10 | 4145 | 323 | 48 | 208 KB | 243 KB |
  | LEKKA_INSTALACJA | 10 | 2731 | 293 | 18 | 184 KB | 226 KB |

  Dwie świadome różnice w kopiach próbnych: podpis diagramu NOWY_WYGLAD nazywa nowe barwy pól, a cztery obrazy tego planu są
  zapisane jako WebP (bez tego przekraczałby 300 KB).
- Pomiar w Edge bez okna: trzy plany, galeria komponentów i pakiet przekazania przy 360, 768 i 1280 px, w jasnym i ciemnym
  wyglądzie. Poziomego przewijania strony brak, najniższy kontrast 5,39 : 1, usterek 0. Kontrola: jasna cyfra podłożona na
  bursztynowym kręgu zgłoszona w sześciu układach na sześć. Próba testera przy 11 szerokościach od 320 do 1920 px: strona nigdy
  nie szersza od okna.
- Klawiatura: 37, 49 i 32 miejsca pod Tabem, każde z widocznym fokusem. Enter i spacja zwijają bloki, spis prowadzi do sekcji,
  strzałka zmienia wynik symulatora. Cel odnośnika i fokus nie chowają się pod przyklejonym spisem.
- „Ogranicz ruch”: 0 animacji (bez ograniczenia 3). Żądań sieciowych 0, adresów `http` w zasobach 0, błędów w konsoli 0.
- Wydruk do PDF przy ciemnym systemie: 11, 15 i 11 stron, tło białe, wierszy tabel rozciętych między strony 0 ze 108, słów poza
  stroną 0. Jeden akapit planu LEKKA_INSTALACJA przechodzi ze strony 8 na 9; tekst jest cały.
- Builder w projekcie CommonJS i ESM: `esm-project.test.js` i próba testera, wyniki jednakowe; drugie uruchomienie nie zmienia bajtu.
- Pakiet przekazania RelAI zbudowany według `relai-handover.md`: kod 0, 169 KB, 6 sekcji, 31 ryzyk z dziennika.
- Testy: pełny zestaw `plan --zamkniecie` bez Strony i Filmu (D-97): 19 komend, 2362 testy, 0 porażek, tyle samo co po E2. Po nałożeniu
  łatki dochodzi 9 testów buildera, wszystkie przechodzą, a `validate-adapters.js` kończy kodem 0.
- Bezpieczeństwo: wzorzec klucza na całej zmianie 0 trafień (kontrola 1). Znaki `&`, `<`, `>` i cudzysłów w atrybucie mają regułę
  ucieczki w specyfikacji i w obu instrukcjach. Etap nie dodaje zależności; licencja Nunito leży obok pisma.
- Zakres: `git diff --stat 258f66f` pokazuje wyłącznie pliki z listy „Praca równoległa”, prompt i ten wpis. Istniejące plany bez zmian.

**Świadomie odłożone**

- Trzy pliki z łatki (wyżej): są poza listą plików etapu.
- Stare pliki pisma w `.claude/relai/templates/HTML_PLAN/fonty/` projektów. Hook tylko dokłada pliki, więc sześć plików Kalam
  i Hanken zostaje tam po aktualizacji. Nic nie psują; instrukcja każe brać z `fonty/` tylko `nunito*`. Sprzątanie cache'u to
  temat planu LEKKA_INSTALACJA (E2).
- Tabela ryzyk z długimi nazwami planów bez spacji przesuwa się w bok przy 768 i 1080 px (sama tabela, nie strona). Łamanie
  słów w wąskich kolumnach dawało gorszy wynik.
- Drobny opis w diagramie ma 10,4 px przy 768 px; na telefonie i na szerokim ekranie jest większy.
- Szkice w planie USPRAWNIENIA_PANELU gubią fokus po kliknięciu, a symulator planu LEKKA_INSTALACJA pokazuje „NaN” przy 1e308.
  To treść i skrypty starych planów, przeniesione dosłownie; nowe komponenty tego nie mają.

**Do zrobienia przez człowieka**

- Obejrzeć próbny plan i powiedzieć, czy wygląd jest przyjęty.

Autor: RelAI (Opus 5.6) + Lukasz

## Raport testera i recenzenta

Dwa osobne subagenty. Tester pracował na przeglądarce i wydrukach, recenzent czytał zmianę bez zapisu i ocenił wpływ na testy.

| Kto | Znalezisko | Poziom | Co dalej |
|---|---|---|---|
| tester | poniżej 1080 px klik etapu w szyldzie chował numer i nazwę etapu pod przyklejonym spisem | wysoki | poprawione; schowane 0 px przy 360, 768 i 1079 px |
| recenzent | kopia `relai-handover` dla Codeksa nieprzegenerowana | wysoki | w łatce, plik poza listą etapu |
| obaj | podwójna kreska pod nagłówkiem sekcji na telefonie | średni | poprawione |
| tester | długi ciąg bez spacji wychodził z pola | średni | poprawione; zostaje przesuwana tabela ryzyk |
| tester | przy siedmiu etapach droga pękała na dwa rzędy, także na wydruku | średni | poprawione: zawsze jeden rząd |
| tester | druga kolumna tabeli na telefonie bez podpisu | średni | poprawione |
| tester | symulator liczył ujemne wartości i pokazywał fałszywy wynik | średni | poprawione w komponencie 12 |
| obaj | w tabeli etapów `teraz` i `gotowy` wyglądały tak samo, `pominiety` nie miał stylu | średni | poprawione; opis stanów w specyfikacji ma osobną kolumnę dla tabeli |
| tester | pakiet próbny: zamienione kolumny ryzyk, surowe odnośniki Markdown, liczba ryzyk niezgodna z tabelą | średni | poprawiona próbka i instrukcja |
| recenzent | kody wyjścia buildera niezgodne ze specyfikacją przy braku plików | średni | poprawione, kod 2 |
| recenzent | `id` planu o nazwie rysunku po cichu wyłączało rysunek | średni | poprawione, kod 1 i komunikat |
| recenzent | kolor bieżącego przystanku wpisany w pięciu regułach mimo zasady „tylko tokeny” | średni | poprawione: token `--tu`; o drodze zapisanej jako obraz mówi specyfikacja |
| recenzent | `core/templates/README.md` opisuje stary szablon | średni | w łatce |

Z 24 znalezisk niskich poprawione są między innymi: zero ze znakiem, podpis przecinający wykres, fokus w spisie bocznym, spis
w niskim oknie, wydruk poziomy, krótki dokument, role w tabelach, zapis cudzysłowu w atrybucie, ścieżka buildera i odnośniki donikąd.
Zostają te z sekcji „Świadomie odłożone” oraz prawie pusta trzecia strona wydruku galerii: symulator nie dzieli się między strony.

## Lekcje (propozycje do `docs/LEKCJE.md`)

- **Reguła w `@media` stojąca przed regułą bazową nie działa** (zasada 5). Trigger: poprawka nagłówka na telefonie dopisana do istniejącego
  bloku `@media`, wyżej niż reguły `.tyt-sek`. Ta sama waga, więc wygrała późniejsza; na telefonie były dwie kreski. Zasada: regułę
  dla szerokości dopisujesz pod regułą bazową, a po zmianie robisz zrzut tej szerokości.
- **Miernik kontrastu nie widział tła z pseudoelementu** (zasada 5). Trigger: numer etapu na bursztynowym kręgu z `::after` zgłoszony jako
  1,06 : 1, choć jest czytelny. Zasada: tło z `::before` i `::after` wchodzi do miernika, a zmianę miernika potwierdza podłożony zły kolor.
- **Zgodność skrótu w kopii generowanej sprawdzasz zaraz po zmianie źródła.** Trigger: zmiana `relai-handover.md` rozjechała kopię Codeksa,
  a żaden test jednostkowy tego nie zgłosił (35 na 35). Wykrywa to tylko `generate-skills.js --verify` i `validate-adapters.js`. Do
  rozważenia: test, który sprawdza kopie w repozytorium.

## Pułapki (propozycje do `docs/PULAPKI.md`)

- **`validate-adapters.test.js` pada z `EBUSY`, gdy w `.claude/relai/work/` działa przeglądarka.** Pierwszy test kopiuje całe repozytorium razem
  z katalogiem roboczym, a Edge trzyma otwarte pliki profilu. Obejście: profil przeglądarki poza repozytorium albo testy po jej zamknięciu.
  Drugi test tego pliku pomija folder `work`, pierwszy nie.
- **Płynne przewijanie (`scroll-behavior: smooth`) połyka przejście ze spisu**, gdy zaraz po Enterze pada kolejny Tab. W szablonie
  przejście jest natychmiastowe.

## Wiersze do `docs/ARTEFAKTY.md`

- **Szablon planu HTML**, `core/templates/HTML_PLAN/` (`szablon.html`, `komponenty.html`, `rysunki.html`, `zbuduj.js`, `fonty/`,
  generatory `rysunki.mjs` i `pismo.py`): wersja **2**, 2026-12-24. Co: wygląd „Szlak”, jasny i ciemny, pismo Nunito, rysunki
  osadzane według użycia, builder z kodami 0, 1 i 2. Po co: plany i pakiet przekazania mają wyglądać jak panel i paski (D-98).
  Wersja 1 zostaje w historii gita (`258f66f`).
- **Specyfikacja planu w HTML**, `core/templates/SPEC_PLAN_HTML.md`: wersja **3**, 2026-12-24. Co: nowy wygląd, szlak etapów, lista
  rysunków, dwa bloki tokenów, druk, kody buildera, jedno zdanie dla projektu ze starszym szablonem. Po co: opis zgodny z szablonem.
- **`relai-planning` — plan HTML**, `html-plan.md`: wersja **2**, 2026-12-24. Co: siedem kroków, rysunki, szlak etapów, starszy
  szablon lokalny. Po co: ta sama procedura co w specyfikacji.
- **`/relai-handover`**, `relai-handover.md`: wersja **3**, 2026-12-24. Co: pakiet z nowego szablonu, metki i kamienie z rysunkami,
  szlak aktywnego planu, zamiana odnośników Markdown. Po co: pakiet ma wyglądać jak plany.
- Liczby do poprawienia w rejestrze: „~145 KB fontów”, „sześć plików `.woff2`” i „9 plików” (wiersze 70–73, 208 i 219).
  W katalogu jest teraz 8 plików, z czego do projektów trafia 6.

## Co zastanie następny etap

- Rysunki planów pochodzą z tych samych kształtów co panel. Zmiana kształtu we wspólnym kodzie nie zmienia planów sama:
  trzeba uruchomić `node core/templates/HTML_PLAN/rysunki.mjs`.
- E5 (logo, README, wydanie): szablon jest niewydany; w opisie wydania warto dodać, że własne szablony projektów zostają bez zmian.

## Katalog roboczy

`.claude/relai/work/NOWY_WYGLAD/E3/` — 849 plików, 184 MB (próbne plany, zrzuty, wydruki, skrypty pomiaru, folder testera). Kasowanie po „tak” Łukasza. Artefaktów etapu poza projektem nie ma; testy
zakładały w `%TEMP%` foldery `relai-html-plan-*` i same je usunęły.

Próbny plan do obejrzenia:
`C:\Users\Lukasz\Desktop\RelAI\.claude\worktrees\wyglad-e3-plany-html-d331a1\.claude\relai\work\NOWY_WYGLAD\E3\plany\NOWY_WYGLAD.html`
