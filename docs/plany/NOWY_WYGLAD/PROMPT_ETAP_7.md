# PROMPT_ETAP_7 — Nowy film PL i EN, wydanie 2 i zamknięcie planu

Plan: NOWY_WYGLAD • Etap: **E7 z E7** • Wygenerowano: 2026-12-28 (autor: Opus 5.6, w rytuale „Na koniec” etapu 6) • Wykonawca: **Opus 5.6 w Claude Code** (klasa `strong`), świeża sesja — `/effort high`

> **Kontrola modelu:** ten etap wymaga modelu klasy **strong**; w tym narzędziu: **Opus 5.6** (lista
> modeli z dnia `2026-12-21`). Zanim cokolwiek zapiszesz, sprawdź klasę modelu tej sesji na liście
> `.claude/relai/MODELE-claude-code.md` (kolejność klas: `cheap` < `balanced` < `strong`). Model
> słabszej klasy → zatrzymaj się przed pierwszym zapisem i poproś użytkownika o przełączenie; ta sama
> albo wyższa klasa → pracuj i powiedz o różnicy jednym zdaniem; modelu nie ma na liście → napisz
> jego nazwę, wymaganą klasę i datę listy, bez blokady — decyzja należy do użytkownika. Zalecany
> poziom `/effort`: `high` (film od nowa w dwóch językach, odbiór człowieka i publiczne wydanie).

## Co przeczytać na start (w tej kolejności)

| Plik | Po co |
|---|---|
| `CLAUDE.md` i wyjście `node .claude/relai/tools/start-digest.js` | reguły procesu, stan, ryzyka, indeks „Zasad aktywnych” |
| `docs/plany/NOWY_WYGLAD/PLAN.html` | sekcje 2, 6 (wiersz E7), 7 i 9. Pierwsze linie to osadzone pismo: szukaj `id="s6"` |
| `docs/plany/NOWY_WYGLAD/STATUS.md` | bramki: co Łukasz odrzucił i przyjął przy stronie, które są otwarte |
| `docs/zasoby/film/README.md` | z czego składa się film, jak się go renderuje, skąd biorą się liczby, czym jest kotwica danych |
| `docs/zasoby/film/zrodla/src/{scenariusz,teksty,tokeny,rdzen}.ts` i `docs/zasoby/film/zrodla/src/sceny/` | dzisiejsze siedem scen, słowniki PL i EN, kolory, import kodu panelu |
| `docs/zasoby/PANEL_RELAI/DESIGN.md` | 3.7, 4.1b, 5, 5.1 i 8.1: Nunito, ikony, kolory, zakazy wyglądu, logo |
| `docs/zasoby/STRONA/REGULY.md` i `site/narzedzia/okno.mjs` | przyjęty wygląd strony i to, jak okno produktu rysuje się kodem panelu |
| `core/tools/release-checks.js` i `core/tools/release-map.json` | `WSTRZYMANE`, kontrole `film-*`, `strona-film`, `testy-filmu`, wyjątek `zakladki-poza-filmem` |
| `docs/LEKCJE.md` | pełne brzmienie zasad 2, 4, 5, 10 i 15 oraz L-0430, L-0431, L-0433 i L-0434 |

W trakcie etapu doczytujesz to, czego zadanie wymaga; lista wyżej to lektura startowa.

## Decyzje już podjęte — nie otwierasz ich ponownie

- Film powstaje **od nowa**, po polsku i po angielsku, i pokazuje to, co człowiek zobaczy po instalacji (plan, wiersz E7; D-97).
- **Film nie wraca na stronę, także po tym etapie** (wywiad E6: „Film poza stroną na stałe”). Zostaje w README i w wydaniu; `/wideo/` i `/pl/wideo/` działają bez linku ze strony.
  Zdanie „Film w nowym stylu na stronie” z wiersza E7 planu jest przez to nieaktualne.
- Styl to „Szlak” i Nunito (D-98); **logo zatwierdzone** (nawigator, `DESIGN.md` 8.1). Nowego znaku nie proponujesz.
- Odrzucone na stałe: cztery kierunki wyglądu z `DESIGN.md`, malowany świat w stylu Claude-Mem, sceny ruszane przewijaniem, wycinki naklejone na tło i przesuwane.
- Postać w grafice coś robi, a kamera ją podgląda; przedmioty są zwrócone do niej, nie do widza (L-0433).
- Nowy obraz: Codeks, `gpt-6.2-sol`, jeden arkusz w jednym zleceniu, po zapowiedzi i „tak”. Płatnego API nie używasz.
- Na ekranie nie ma liczby, której nie da się wskazać w repozytorium albo w zapisie prawdziwej sesji (`docs/zasoby/film/README.md`, „Skąd liczby w kadrze”).
- Każdy krok publiczny (push, tag, wydanie, zasoby MP4) i każde kasowanie plików dostaje osobne „tak”.
- **Granica:** wyglądu panelu, pasków i strony nie zmieniasz. Po planie rusza LEKKA_INSTALACJA; jej aneks z nową bazą powstaje dopiero po zamknięciu tego planu.

## Stan wyjściowy (co realnie zastajesz)

RelAI 4.0.0 i dziewięć modów wydane 2026-12-25. Nowa strona jest publiczna od 2026-12-28 (commit `332ad0c`), jej kontrole działają w zwykłym trybie.
Film jest ostatnią rzeczą w starym wyglądzie: 7 scen, 16 komend, 176 s, dane z commitu wydania 3.4.0, MP4 PL i EN w zasobach wydania `v3.4.0`.

```
docs/zasoby/film/zrodla/src/scenariusz.ts      # kolejność i sekundy siedmiu scen; suma = długość filmu
docs/zasoby/film/zrodla/src/teksty.ts          # napisy PL i EN, zakładki sceny 3
docs/zasoby/film/zrodla/src/tokeny.ts          # kolory i miary starego kierunku „Warsztat z wigorem”
docs/zasoby/film/zrodla/src/sceny/             # sceny, rekwizyty komend (komendy/), stary panel (panel/)
docs/zasoby/film/zrodla/src/dane/              # dane i manifest z kotwicy d917011 (3.4.0)
docs/zasoby/film/zrodla/skrypty/               # dane, kotwica, fonty, znak, muzyka, pętla GIF
docs/zasoby/film/zrodla/testy/                 # testy filmu
docs/zasoby/film/relai-film-kadr-pl.jpg        # miniatura w README, ze starego filmu
docs/zasoby/film/relai-petla-25s-{pl,en}.gif   # pętle, dziś nieosadzone w README
site/wideo/index.html, site/pl/wideo/index.html  # odtwarzacz: adres v3.4.0, czas i rozmiar pliku w tekście
```

- `node_modules` filmu skasowane 2026-12-22: przed testami i renderem `npm ci` w `docs/zasoby/film/zrodla/`, potem `npm run przygotuj`.
- Test `wiernosc.test.mjs` pada na nowych ikonach komend: porównuje kopie w filmie z `docs/zasoby/branding/ikony/`.
- Nazwy Kalam albo Hanken stoją w siedmiu plikach źródeł filmu (`git grep -il "kalam\|hanken" -- docs/zasoby/film`).
- `WSTRZYMANE` w `core/tools/release-checks.js` obejmuje już tylko `film-*` i `testy-filmu`. `strona-film` liczy się normalnie: tag i czas w odtwarzaczu muszą się zgadzać z manifestem
  i scenariuszem filmu. Rozmiaru pliku MP4 nie pilnuje.
- `strona-film` porówna odtwarzacz z filmem w chwili zmiany kotwicy, a zasoby wydania powstają później. Kolejność kroków w wydaniu 2 ustal przed renderem.

**Czego jeszcze nie ma (zakres tego etapu):** nowego scenariusza, scen w stylu Szlaku, danych z bieżącej wersji, nowych MP4, miniatury, wydania 2.

**Zasady do doczytania z `docs/LEKCJE.md` (pełne brzmienie):** 2, 4, 5, 10, 15.
**Ryzyka etapu:** R5, R6 i R8 z sekcji 7 planu.

## Zakres etapu

> **Katalog roboczy tego etapu: `.claude/relai/work/NOWY_WYGLAD/E7/`.** Wszystko tymczasowe — makiety, kadry próbne, zlecenia i odpowiedzi Codeksa, skrypty pomiarowe — powstaje tam. Artefakt, który
> z natury musi leżeć **poza** projektem (`%TEMP%`, katalog domowy), wpisujesz do wpisu dziennika **z nazwy**, a jego nazwę zaczynasz od `relai-`.

1. **Wywiad** — najpierw stan w kodzie, potem pytania do Łukasza (AskUserQuestion) o to, co zmienia pracę. Na pewno: dla kogo i jak długi jest film; które funkcje 4.0.0 pokazuje; czy zostaje
   scena z szesnastoma komendami; muzyka i napisy; czy film EN ma pokazywać produkt po angielsku; co z pętlami GIF. Odpowiedzi dosłownie do `STATUS.md`, sekcja „Bramki manualne”.
2. **Scenariusz i dwa kadry wzorcowe** — kolejność i sekundy scen oraz dwa kadry w nowym stylu, w katalogu roboczym. Łukasz przyjmuje je, zanim powstanie reszta.
3. **Film** — `docs/zasoby/film/zrodla/src/`: sceny, `scenariusz.ts`, `teksty.ts`, `tokeny.ts`, `fonty.ts`. Paski i panel rysuje kod z `core/panel/`, nie ręczna kopia. Kalam i Hanken znikają.
4. **Dane** — nowa kotwica (`node skrypty/kotwica.mjs --nowa`), manifest, ikony i logo z `docs/zasoby/branding/`. Bez prywatnych nazw, adresów i kosztów Łukasza.
5. **Animatik, potem render PL i EN** — najpierw szybki podgląd całości do odbioru, dopiero potem pełna jakość.
6. **Testy i kontrole filmu wracają** — testy w `docs/zasoby/film/zrodla/testy/` do nowych scen; `WSTRZYMANE` w `core/tools/release-checks.js` → `null` razem z testami; `docs/TESTY.md`, `release-map.json`
   (`zakladki-poza-filmem`) i akapit o wstrzymaniu w `.claude/commands/relai-release.md` z nową wersją w `docs/ARTEFAKTY.md`. Tryb auto może zablokować zmianę komendy: wtedy pytasz Łukasza.
7. **Miejsca, które mówią o filmie** — `README.md` (miniatura, czas), `site/wideo/index.html`, `site/pl/wideo/index.html` (adres, czas, rozmiar), `docs/zasoby/film/README.md`.
8. **Stare pliki** — sceny, rekwizyty, klatki i pętle, do których nic już nie prowadzi; lista z rozmiarem, kasowanie po „tak”.
9. **Tester i recenzent** — dwa osobne subagenty z jawnym `model: "opus"` i własnym podfolderem. Pierwszy ogląda film jako osoba, która nie zna RelAI, drugi czyta diff. Znaleziska WYSOKIE i ŚREDNIE poprawiasz.
10. **Wydanie 2** — komendą `/relai-release`: numer, commit, tag, zasoby MP4, push; każdy krok zewnętrzny po osobnym „tak”. Po publikacji oba odtwarzacze sprawdzone pod publicznym adresem.
11. **Zamknięcie planu** — sekwencja z `plan-closing.md` skilla `relai-planning`.

Kolejność: 1–7, 9, 8, 10, 11. Limit pięciogodzinny koło 90 % → zapisujesz stan i czekasz na odnowienie.
Rzecz potrzebna spoza listy → sygnał odchylenia: pytanie albo „świadomie odłożone” w dzienniku. Nigdy „przy okazji”.

## Weryfikacja (wszystkie punkty muszą przejść)

Każdy punkt Weryfikacji, który przeszedł, odhaczasz w `PROMPT_ETAP_7.md` (`- [ ]` → `- [x]`)
zaraz po jego sprawdzeniu, nie na końcu etapu; punkt, który nie przeszedł, zostaje pusty.
**Przed pytaniem o wydanie przechodzisz całą tę listę** (L-0430).

- [x] Model sesji ma klasę `strong` albo wyższą.
- [x] Odpowiedzi z wywiadu, przyjęcie scenariusza i kadrów zapisane słowami Łukasza w `STATUS.md`.
- [x] `git grep -il "kalam\|hanken" -- docs/zasoby/film` nic nie zwraca, a to samo polecenie na commicie sprzed etapu zwraca siedem plików.
- [x] Paski i panel w kadrze pochodzą z `core/panel/` w commicie kotwicy: test porównuje je z kodem, a zmieniona dana daje inny kadr.
- [x] Każda liczba w kadrze ma źródło; test pada na wartości bez niego.
- [x] Kadry każdej sceny PL i EN przejrzane w powiększeniu: tekst czytelny na telefonie, żadnych prywatnych nazw, adresów, kluczy ani kosztów.
- [ ] Oba MP4 odtworzone od początku do końca: dźwięk, długość równa scenariuszowi, brak urwanych kadrów; rozmiary we wpisie.
- [ ] Kontrole `film-*`, `strona-film` i `testy-filmu` liczą się w zwykłym trybie (`WSTRZYMANE = null`) i są zielone. Kontrola pozytywna: zła liczba komend w filmie daje czerwień.
- [ ] Strona główna w obu językach nadal nie ma linku do filmu; odtwarzacze mówią prawdziwy czas i rozmiar.
- [ ] Testy: jednostkowe sekcji dotkniętych (Film, Strona, Rdzeń procesu i to, co wskaże mapa) z `test-scope.js plan` (zdanie „Zakres testów: …” przed pierwszą komendą, każdy przebieg z `record`).
- [x] Audyt zależności filmu: skan Trivy ze skilla `trivy-scan` na projekcie, liczby według wagi do wpisu, zero nowych CRITICAL i HIGH; bez Trivy `npm audit --omit=dev` w `docs/zasoby/film/zrodla/`.
- [ ] Raport testera i recenzenta we wpisie: co znaleźli, co poprawione, co zostaje i dlaczego.
- [ ] Odbiór Łukasza na całym filmie, przed wydaniem; po wydaniu zasoby MP4 i oba odtwarzacze sprawdzone pod adresem publicznym, workflow zielone.
- [ ] Wpis w `docs/DZIENNIK.md` na końcu sekcji „Wpisy”.
- [ ] Pełny zestaw jednostkowy raz, przed commitem: `test-scope.js plan --zamkniecie`, komendy z wyniku z `record`, razem z filmem. Nowa porażka nie przechodzi.
- [ ] Katalog roboczy: **(a)** `.claude/relai/work/NOWY_WYGLAD/E7/` przejrzany raportem (`node .claude/relai/tools/clean-work.js raport`) i skasowany po „tak”, z liczbami przed i po
      do wpisu; **(b)** artefakty spoza katalogu wypisane z nazwy razem z tym, co się z nimi stało.

## Na koniec (rytuał obowiązkowy — bez tego rytuału etap nie jest ukończony)

To ostatni etap planu: punkty 1 i 1a wykonujesz stąd, a w miejsce punktów 2–5 sekwencję zamknięcia planu z `plan-closing.md` (skill `relai-planning`). Wpis dziennika i `STATE.md` powstają w niej raz.

1. `docs/plany/NOWY_WYGLAD/STATUS.md`: E7 → `ZREALIZOWANY <data>`, linia w dzienniku wdrożenia.
1a. Katalog roboczy `.claude/relai/work/NOWY_WYGLAD/E7/`: raport, „tak”, kasowanie; liczby przed i po do wpisu z kroku 2, artefakty spoza katalogu z nazwy.
2. Wpis zamykający w `docs/DZIENNIK.md` wg `SPEC_DZIENNIK.md`, podpis `Autor: RelAI (<model>) + Lukasz`; lekcje do `docs/LEKCJE.md`, przegląd tabeli ryzyk.
3. Bramki manualne w `STATUS.md`: wszystkie rozstrzygnięte przez Łukasza, zanim napiszesz, że plan jest zrealizowany.
4. `docs/STATE.md`, linia „Aktywny plan” w `CLAUDE.md` i `AGENTS.md`; przy D-97 adnotacja, że wstrzymanie się skończyło.
5. Następnego promptu nie ma. Po planie rusza LEKKA_INSTALACJA: jedno pytanie o następcę po wpisaniu poprawnej linii „Aktywny plan”.
6. Commit — propozycja, conventional po angielsku, z linią `Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>`.
