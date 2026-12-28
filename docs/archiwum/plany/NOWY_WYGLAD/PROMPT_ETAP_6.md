# PROMPT_ETAP_6 — strona RelAI od nowa, na prawdziwych rysunkach

Plan: NOWY_WYGLAD • Etap: **E6 z E7** • Wygenerowano: 2026-12-25 (autor: Opus 5.6, w rytuale „Na koniec” etapu 5) • Wykonawca: **Opus 5.6 w Claude Code** (klasa `strong`), świeża sesja — `/effort high`

> **Kontrola modelu:** ten etap wymaga modelu klasy **strong**; w tym narzędziu: **Opus 5.6** (lista
> modeli z dnia `2026-12-21`). Zanim cokolwiek zapiszesz, sprawdź klasę modelu tej sesji na liście
> `.claude/relai/MODELE-claude-code.md` (kolejność klas: `cheap` < `balanced` < `strong`). Model
> słabszej klasy → zatrzymaj się przed pierwszym zapisem i poproś użytkownika o przełączenie; ta sama
> albo wyższa klasa → pracuj i powiedz o różnicy jednym zdaniem; modelu nie ma na liście → napisz
> jego nazwę, wymaganą klasę i datę listy, bez blokady — decyzja należy do użytkownika. Zalecany
> poziom `/effort`: `high` (projekt wyglądu publicznej strony w dwóch językach, z odbiorem człowieka).

## Co przeczytać na start (w tej kolejności)

| Plik | Po co |
|---|---|
| `CLAUDE.md` i wyjście `node .claude/relai/tools/start-digest.js` | reguły procesu, stan, ryzyka, indeks „Zasad aktywnych” |
| `docs/plany/NOWY_WYGLAD/PLAN.html` | sekcje 2, 6 (wiersz E6), 7 i 9. Pierwsze linie to osadzone pismo: szukaj `id="s6"` |
| `docs/plany/NOWY_WYGLAD/STATUS.md` | bramki otwarte po wydaniu 4.0.0 |
| `site/README.md` | z czego składa się strona, jak ją zbudować, obejrzeć, zmierzyć i opublikować |
| `docs/zasoby/PANEL_RELAI/DESIGN.md` | 3.7, 4.1b, 5, 5.1 i 8.1: litery Nunito, ikony, kolory, zakazy wyglądu, logo i jego użycie |
| `docs/zasoby/branding/` (`logo.webp`, `logo.svg`, `logo-maly.svg`, `grafiki.mjs`, `zbuduj.js`) | nowy znak i skrypt, który rysuje ikony komend |
| `core/panel/{trailkit.mjs,drawntext.mjs,icons-panel.mjs,trail-chart.mjs}` i `site/narzedzia/makiety.mjs` | prawdziwe rysunki modów i droga, którą już dziś trafiają na stronę |
| `site/tresc/pl.json`, `site/tresc/en.json` | cała treść strony w obu językach |
| `core/tools/release-checks.js` | `WSTRZYMANE`, `PLIKI_STRONY_I_FILMU` i `poWstrzymaniu`: co wraca do zwykłego trybu |
| `docs/LEKCJE.md` | pełne brzmienie zasad 2, 4, 5, 10 i 15 oraz L-0412 i L-0430 |

W trakcie etapu doczytujesz to, czego zadanie wymaga; lista wyżej to lektura startowa.

## Decyzje już podjęte — nie otwierasz ich ponownie

- Strona powstaje **od nowa**, po polsku i po angielsku, na prawdziwych rysunkach z modów (plan, wiersz E6; D-97). Pokazuje to, co człowiek zobaczy po instalacji.
- Styl to „Szlak”: rysowane obiekty, postacie, droga etapów i Nunito (D-98). Kalam i Hanken Grotesk znikają ze strony (sekcja 2 planu).
- **Logo jest zatwierdzone** (2026-12-25): nawigator z mapą. Nowego znaku nie proponujesz. Zasady użycia i rozmiary: `DESIGN.md` 8.1.
- Cztery kierunki wyglądu Łukasz odrzucił na stałe; lista i powody są w `DESIGN.md` i w pamięci sesji. Nie proponujesz ich w nowym opakowaniu.
- Nazwa to **RelAI**, nigdy „relay”.
- Jeśli brakuje rysunku: Codeks, `gpt-6.2-sol`, jeden arkusz w jednym zleceniu, po zapowiedzi i „tak”. Płatnego API nie używasz.
- Publikacja strony to `git push origin main`, więc wymaga osobnego „tak” (sekcja 9 planu). Kasowanie plików tak samo.
- **Granica:** film (`docs/zasoby/film/**`, strony `site/wideo/` i `site/pl/wideo/` poza tym, co musi się zmienić razem z nagłówkiem i pismem) należy do E7. Wydania w tym etapie nie ma:
  wydanie 2 wychodzi w E7. Wyglądu panelu i pasków nie zmieniasz.

## Stan wyjściowy (co realnie zastajesz)

Wydane 2026-12-25: `relai` 4.0.0, panel 0.27.0, progress 0.10.0, cache-keeper 0.17.0, mods 0.6.0, browser 0.2.0, input-router 0.4.0, model-router 0.3.0, effort 0.5.0, research 0.2.0.
`main` jest na GitHubie. Strona stoi pod `https://nowilus.github.io/relai/` w starym wyglądzie, ale z numerami 4.0.0: wdrożenie samo odświeża fakty i makiety przed budową. Pliki w repo
mają nadal 3.13.1, dlatego `site/**/*.test.mjs` daje 7 porażek z 392 (FAKT, 2026-12-25); po `fakty.mjs`, `makiety.mjs` i `zbuduj.mjs` powinny zniknąć.

```
site/index.html, site/pl/index.html                 # Film (prototyp „Film”), generowane; angielski w korzeniu
site/biurko/index.html, site/pl/biurko/index.html   # Biurko: scena three.js, generowane
site/wideo/index.html, site/pl/wideo/index.html     # odtwarzacz filmu, zasoby z wydania na GitHubie
site/tresc/{pl,en}.json                             # treść; tu zmieniasz słowa
site/narzedzia/{szablon-film,szablon}.html          # szablony obu wersji
site/narzedzia/{fakty,makiety,zbuduj,plakat}.mjs    # fakty z repo, rysunki pasków z core/panel, budowa stron, kadry Biurka
site/css/{film,strona}.css                          # 600 i 828 linii
site/js/, site/film/, site/biurko/                  # konfigurator, języki, wersje, animacje, scena
site/grafika/{logo.svg,ikony/,paski/,plakat/}       # stare logo i kopie rysunków
site/fonty/                                         # Fraunces, Hanken Grotesk, JetBrains Mono, Kalam
```

Nazwy Kalam albo Hanken są w 15 plikach tekstowych `site/` (`git grep -il "kalam\|hanken" -- site`; 16. trafienie to plik modelu 3D, przypadkowy ciąg bajtów).

**Czego jeszcze nie ma (zakres tego etapu):** wzoru nowej strony, nowego logo, Nunito, scen i ikon Szlaku na stronie, zrzutów nowego panelu, treści o tym, co przyszło w 4.0.0. Kontrole strony są
wstrzymane (D-97), a mapa testów zawęża jej źródła do `site/**`.

**Zasady do doczytania z `docs/LEKCJE.md` (pełne brzmienie):** 2, 4, 5, 10, 15.
**Ryzyka etapu:** R5, R7 i R8 z sekcji 7 planu.

## Zakres etapu

> **Katalog roboczy tego etapu: `.claude/relai/work/NOWY_WYGLAD/E6/`.** Wszystko tymczasowe — makiety, zrzuty, zlecenia i odpowiedzi Codeksa, skrypty pomiarowe — powstaje tam. Artefakt, który
> z natury musi leżeć **poza** projektem (`%TEMP%`, katalog domowy), wpisujesz do wpisu dziennika **z nazwy**, a jego nazwę zaczynasz od `relai-`.

1. **Wywiad** — najpierw stan w kodzie, potem pytania do Łukasza (AskUserQuestion) wyłącznie o to, co zmienia pracę. Na pewno: czy strona ma dalej dwie wersje, Film i Biurko, czy jedną; co z trzema
   wymiarami; co człowiek ma zrozumieć i zrobić w pierwszym ekranie; czy zostają konfigurator, ankieta i odtwarzacz. Plan tego nie rozstrzyga. Odpowiedzi idą do `STATUS.md`, sekcja „Bramki manualne”.
2. **Wzór pierwszego ekranu i jednej sekcji** — dwa albo trzy różne układy w `.claude/relai/work/NOWY_WYGLAD/E6/`, z prawdziwymi rysunkami z `core/panel/`, w oknie i na telefonie, po polsku i po angielsku.
   Układ liczy silnik, nie ręczne pozycje. Łukasz wybiera, zanim powstanie reszta.
3. **Cała strona według wybranego wzoru** — `site/tresc/{pl,en}.json`, szablony w `site/narzedzia/`, `site/css/`, `site/js/`; logo z `docs/zasoby/branding/`, Nunito z licencją w `site/fonty/LICENCJE.md`,
   rysunki przez rozszerzony `site/narzedzia/makiety.mjs`, nie kopiowane ręcznie. Treść zgodna z README i z tym, co działa w 4.0.0. Bez skryptów i przy ograniczonym ruchu cała treść zostaje czytelna.
4. **Zrzuty** — z projektu pokazowego, bez prywatnych nazw, adresów i kosztów Łukasza. Gotowe cztery: `docs/zasoby/PANEL_RELAI/zrzuty/README_*.webp`.
5. **Stare pliki** — lista tego, do czego nic już nie prowadzi (pisma, logo, ewentualnie jedna z wersji strony razem z `zasoby/` i `vendor/`); kasowanie po „tak”.
6. **Kontrole strony wracają** — `WSTRZYMANE` w `core/tools/release-checks.js` obejmuje już tylko film (`film-*`, `testy-filmu`), a `PLIKI_STRONY_I_FILMU` tylko `docs/zasoby/film/`; testy w
   `core/process/tests/release-check.test.js` zmienione razem z kodem. `docs/TESTY.md`: źródła sekcji Strona wracają z historii pliku. `.claude/commands/relai-release.md`: akapit o wstrzymaniu mówi już
   tylko o filmie, nowa wersja w `docs/ARTEFAKTY.md`. Tryb auto może zablokować zmianę tej komendy: wtedy pytasz Łukasza, nie obchodzisz blokady.
7. **`site/README.md`** — opisuje nową stronę; opisy usuniętych części znikają.
8. **Tester i recenzent** — dwa osobne subagenty z jawnym `model: "opus"` i własnym podfolderem na pliki tymczasowe. Pierwszy przechodzi stronę jako osoba, która nie zna RelAI, drugi czyta diff.
   Znaleziska WYSOKIE i ŚREDNIE poprawiasz przed publikacją.
9. **Publikacja** — po odbiorze Łukasza i osobnym „tak”: push `main`, wynik `strona.yml`, sprawdzenie obu języków pod adresem publicznym.

Kolejność: 1, 2, 3 i 4, 7, 5, 6, 8, 9. Limit pięciogodzinny koło 90 % → zapisujesz stan i czekasz na odnowienie.
Rzecz potrzebna spoza listy → sygnał odchylenia: pytanie albo „świadomie odłożone” w dzienniku. Nigdy „przy okazji”.

## Weryfikacja (wszystkie punkty muszą przejść)

Każdy punkt Weryfikacji, który przeszedł, odhaczasz w `PROMPT_ETAP_6.md` (`- [ ]` → `- [x]`)
zaraz po jego sprawdzeniu, nie na końcu etapu; punkt, który nie przeszedł, zostaje pusty.
**Przed pytaniem o publikację przechodzisz całą tę listę** (L-0430).

- [x] Model sesji ma klasę `strong` albo wyższą.
- [x] Odpowiedzi z wywiadu i wybór wzoru zapisane słowami Łukasza w `STATUS.md`.
- [x] `git grep -il "kalam\|hanken" -- site ':!*.bin'` nic nie zwraca, a to samo polecenie na commicie sprzed etapu zwraca 15 plików.
- [x] Rysunki pasków, scen i ikon na stronie pochodzą z `core/panel/` przez skrypt: drugi przebieg `makiety.mjs` i `zbuduj.mjs` nie zmienia żadnego pliku.
- [x] Zrzuty każdej sekcji: 1366 i 390 px szerokości, PL i EN, jasno i ciemno, jeśli strona ma oba wyglądy. Strona nie przewija się w bok, a kontrast tekstu ma co najmniej 4,5 : 1.
- [x] Strona bez JavaScriptu i przy ograniczonym ruchu ma pełną treść.
- [x] Ciężar pierwszego wejścia i p95 klatki zmierzone sposobem z `site/README.md`; liczby we wpisie obok starych (Film 0,317 MiB, Biurko 9,52 MiB).
- [x] Każdy link lokalny i zewnętrzny odpowiada; konfigurator podaje polecenia, które działają z 4.0.0.
- [x] Zrzuty przejrzane w powiększeniu: żadnych prywatnych nazw, adresów, kluczy ani kosztów.
- [x] Kontrole `strona-*` i zestaw `testy-strony` liczą się w zwykłym trybie i są zielone: `node core/tools/release-check.js --json --skrot` nie ma czerwieni strony. Kontrola pozytywna: stary numer
      wstawiony w plik `site/` daje czerwień.
- [x] Dowód negatywny: `git diff --stat` od commitu sprzed etapu nie pokazuje `docs/zasoby/film/`, `panel/`, `progress/` ani `cache-keeper/`.
- [x] Testy: jednostkowe sekcji dotkniętych (Strona, Rdzeń procesu i to, co wskaże mapa) z `test-scope.js plan` (zdanie „Zakres testów: …” przed pierwszą komendą, każdy przebieg z `record`).
- [x] Raport testera i recenzenta we wpisie: co znaleźli, co poprawione, co zostaje i dlaczego.
- [x] Wejście od człowieka (konfigurator, parametry adresu) trafia do strony wyłącznie jako tekst; `git grep` po wzorcu klucza nic nie zwraca. Zależności etap nie dodaje.
- [x] Odbiór Łukasza na podglądzie, przed publikacją; po publikacji `strona.yml` zielony, a oba języki sprawdzone pod adresem publicznym.
- [x] Wpis w `docs/DZIENNIK.md` na końcu sekcji „Wpisy”.
- [x] Pełny zestaw jednostkowy raz, przed commitem: `test-scope.js plan --zamkniecie`, komendy z wyniku z `record`. Film pominięty (D-97). Nowa porażka nie przechodzi.
- [x] Katalog roboczy: **(a)** `.claude/relai/work/NOWY_WYGLAD/E6/` przejrzany raportem (`node .claude/relai/tools/clean-work.js raport`) i skasowany po „tak”, z liczbami przed i po
      do wpisu; **(b)** artefakty spoza katalogu wypisane z nazwy razem z tym, co się z nimi stało.

## Na koniec (rytuał obowiązkowy — bez tego rytuału etap nie jest ukończony)

1. `docs/plany/NOWY_WYGLAD/STATUS.md`: E6 → `ZREALIZOWANY <data>`, E7 → `GOTOWY DO STARTU`, linia w dzienniku wdrożenia; link w kolumnie `Prompt` przy E7 zaraz po kroku 5.
1a. Katalog roboczy `.claude/relai/work/NOWY_WYGLAD/E6/`: raport, „tak”, kasowanie; liczby przed i po do wpisu z kroku 2, artefakty spoza katalogu z nazwy.
2. Wpis w `docs/DZIENNIK.md` wg `SPEC_DZIENNIK.md` (Zrobione / Zweryfikowane — jak dokładnie / Świadomie odłożone / Do zrobienia przez człowieka), podpis `Autor: RelAI (<model>) + Lukasz`;
   lekcje do `docs/LEKCJE.md`, przegląd tabeli ryzyk.
3. Bramki manualne w `STATUS.md` z sekcji „Do zrobienia przez człowieka” tego wpisu.
4. `docs/STATE.md`, linia „Aktywny plan” w `CLAUDE.md` i `AGENTS.md`; `README.md` tylko wtedy, gdy zmienił się adres albo układ strony.
5. **Wygenerowanie `PROMPT_ETAP_7.md`** (film i zamknięcie planu) wg `stage-prompts.md`: z sekcji 5–9 `PLAN.html`, wiersza E7, stanu repo po tym etapie i lekcji z niego. Prompt mówi, że test filmu
   `wiernosc.test.mjs` pada na nowych ikonach, że kontrole filmu wracają i że po planie rusza LEKKA_INSTALACJA.
6. Commit — propozycja, conventional po angielsku, z linią `Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>`.
