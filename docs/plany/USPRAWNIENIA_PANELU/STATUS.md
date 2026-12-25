# STATUS — plan USPRAWNIENIA_PANELU

Plan: [PLAN.html](PLAN.html) · Utworzony: 2026-12-22 · Status planu: **ZAAKCEPTOWANY 2026-12-22** · Model
wykonawczy etapów: **Opus 5.6 w Claude Code** (klasa `strong`), świeże sesje wg `PROMPT_ETAP_N.md`
· Baza: tag `relai-panel-v0.25.0`, commit `73be2af` · Wydania: cztery, w E2, E8, E6 i E7 · Kolejność po E3: E8, E4,
E1 i E2 planu [NOWY_WYGLAD](../NOWY_WYGLAD/STATUS.md), potem E5 (razem z E3 i E4 tamtego planu), E6, E7 (Aneksy B, D i E).

## Tabela etapów

| Etap | Nazwa | Status | Prompt | Uwagi |
|---|---|---|---|---|
| E1 | Klikanie i komunikaty | ZREALIZOWANY 2026-12-22 | [PROMPT_ETAP_1.md](PROMPT_ETAP_1.md) | wydany z E2 w 3.12.1 |
| E2 | Dane, cennik i szybkość | ZREALIZOWANY 2026-12-22 | [PROMPT_ETAP_2.md](PROMPT_ETAP_2.md) | wydanie 1: `relai` 3.12.1, panel 0.25.1 i pięć modów; próba na żywo nie przeszła, usterka karty w E3 (Aneks A) |
| E3 | Próba na żywo i wzór | ZREALIZOWANY 2026-12-22 | [PROMPT_ETAP_3.md](PROMPT_ETAP_3.md) | wybrana odmiana A „kafle z opisem”; przyczyny karty z E2 nie znaleziono, zabezpieczenie wydane z E8 w panelu 0.26.0 |
| E8 | Paski nad polem | ZREALIZOWANY 2026-12-23 | [PROMPT_ETAP_8.md](PROMPT_ETAP_8.md) | dodany Aneksem B, rozszerzony Aneksem C (trzy paski rysowane od nowa); przed E4; wydanie dodatkowe: `relai` 3.13.0, panel 0.26.0 i sześć modów; poprawki 3.13.1, panel 0.26.1 |
| E4 | Rama panelu | ZREALIZOWANY 2026-12-23 | [PROMPT_ETAP_4.md](PROMPT_ETAP_4.md) | pas pod zakładkami, tabela wersji, podział `register.tsx` osobnym commitem; niewydany, wyjdzie z wydaniem 2 (E6) |
| E5 | „Teraz” i Komendy | ZREALIZOWANY 2026-12-24 | [PROMPT_ETAP_5.md](PROMPT_ETAP_5.md) | „Teraz” pierwsza i domyślna, Komendy w kaflach, zakładki z ikoną, wszystko w Szlaku; niewydany, przyjęty w aplikacji 2026-12-25; [WPIS_ETAP_5.md](WPIS_ETAP_5.md) |
| E6 | Koszty, Dokumenty, Mapa, Pomoc | ZREALIZOWANY 2026-12-24 | [PROMPT_ETAP_6.md](PROMPT_ETAP_6.md) | trzy części naraz: [A Koszty](WPIS_ETAP_6A.md), [B Dokumenty](WPIS_ETAP_6B.md), [C Mapa i Pomoc](WPIS_ETAP_6C.md); wydanie 2 przygotowane, niewydane, przyjęte w aplikacji 2026-12-25 |
| E7 | Angielski i zamknięcie | ZREALIZOWANY 2026-12-24 | [PROMPT_ETAP_7.md](PROMPT_ETAP_7.md) | scalony i przyjęty przez Łukasza: [krok 1](WPIS_ETAP_7_1.md), [A Komendy i karty](WPIS_ETAP_7A.md), [B Koszty i Dokumenty](WPIS_ETAP_7B.md), [C Mapa, Pomoc, pasek planu](WPIS_ETAP_7C.md), [D paski agentów i cache](WPIS_ETAP_7D.md); niewydany; plan otwarty do wydania 2 i odbioru |

Materiał źródłowy: [możliwości aplikacji](ROZPOZNANIE/A_mozliwosci.md), [wygoda](ROZPOZNANIE/B_ux.md),
[kod](ROZPOZNANIE/C_kod.md), [próba i wzór](ROZPOZNANIE/D_proba_E3.md). Numery K i U z planu to punkty C1 i B3 tych raportów.

## Bramki manualne

- **Zgoda na pobranie Claude Code 2.1.295 do katalogu roboczego** · źródło: wpis dziennika 2026-12-22 (plan) ·
  **ROZSTRZYGNIĘTA 2026-12-22 — „Tak, pobierz (Rekomendowane)”**, folder `cli-2.1.295/` zostaje do końca planu
- **Sprawdzenie panelu na żywo po poprawce karty** · źródło: wpis dziennika 2026-12-22 (E2), punkt 12 zakresu E2 ·
  **ROZSTRZYGNIĘTA 2026-12-22 — karta znika od razu i powstaje jedna sesja („stworzyła się jedna nowa sesja”)**;
  przyczyny usterki z E2 nie znaleziono, decyzja „Zabezpiecz teraz (Rekomendowane)”
- **Wybór odmiany wzoru** · źródło: plan, wiersz E3 · **ROZSTRZYGNIĘTA 2026-12-22 — odmiana A**
- **Zamknięcie testowej sesji „USPRAWNIENIA_PANELU E2”** · źródło: wpis dziennika 2026-12-22 (E2) ·
  **ROZSTRZYGNIĘTA 2026-12-22 — sesji już nie ma na liście**
- **Nagłówki Kalam, których aplikacja nie rysuje (P-086): naprawa w E4 aneksem czy osobno** · źródło: wpis dziennika
  2026-12-22 (E3) · **ROZSTRZYGNIĘTA 2026-12-22 — naprawa w E4 (Aneks B)**; od 2026-12-23
  nagłówki idą literami Nunito w E2 planu NOWY_WYGLAD (Aneks D)
- **Zakres przebudowy wyglądu całego RelAI w stylu pasków: aneks do E4–E7 czy osobny plan** · źródło: Aneks C, wpis
  dziennika 2026-12-23 (E8) · **ROZSTRZYGNIĘTA 2026-12-23 — „Osobny plan”**: [NOWY_WYGLAD](../NOWY_WYGLAD/STATUS.md);
  kolejność i skutki dla E4–E6 w Aneksie D
- **Przycisk „Zaczynamy” na pasku w wydanej wersji** · źródło: weryfikacja E8, punkt „Próba na żywo” (reszta drogi
  sprawdzona) · **ROZSTRZYGNIĘTA 2026-12-23 — start E4**: przycisku nie było („nie widzialem przycisku zaczynamy”), etap
  ruszył słowem „tak”, zgoda padła raz. W powtórzonym przebiegu przycisk stał na obu paskach, także na wydanym 0.26.1;
  przyczyny pierwszego braku nie znaleziono
- **„Zaczynamy” przy starcie NOWY_WYGLAD E1: czy widać przycisk i czy klik rusza etap bez drugiego pytania** · źródło: wpis
  dziennika 2026-12-23 (E4) · **OTWARTA**
- **Obejrzenie „Teraz” i Komend w aplikacji: wygląd, światło pod kursorem, jasny i ciemny, trzy panele obok siebie, klawisze 1–7
  (P-093), „Przygotuj plan…” w projekcie bez planu, postać agenta na scenie, obecne ustawienie w formularzu strażnika cache,
  przewinięcie do formularza** · źródło: wpis dziennika 2026-12-24 (E5) · **ROZSTRZYGNIĘTA 2026-12-25 — „przyjmuje”**
  na pytanie „Czy przyjmujesz nowe panele i paski po obejrzeniu w Księgarni?”
- **Zgoda na skasowanie katalogów roboczych E5** (około 420 plików, 41 MB) **i E6** (A: około 4400 plików, 228 MB; B: około 1700 plików, 85 MB;
  C: około 1470 plików, 95 MB), w folderach ich gałęzi, oraz profilu `%TEMP%/relai-e6b-edge` (13 MB) · źródło: wpisy dziennika 2026-12-24
  (E5, E6) · **ROZSTRZYGNIĘTA 2026-12-25 — skasowane razem z gałęziami**; zostaje profil `%TEMP%/relai-e6b-edge` i katalog planu
  (474 MB), do pytania przy zamknięciu planu
- **Obejrzenie Kosztów, Dokumentów, Mapy i Pomocy w aplikacji: ciemny i jasny, szeroki panel i trzy obok siebie, płynność przy wielu
  rozwiniętych sekcjach, start etapu z Mapy, „Kontekst” zgodny z `/context`, przejście z „Oszczędności” z 0.26.1** · źródło: wpis dziennika
  2026-12-24 (E6), listy w `WPIS_ETAP_6A.md`, `6B` i `6C` · **ROZSTRZYGNIĘTA 2026-12-25 — „przyjmuje”**
  na pytanie „Czy przyjmujesz nowe panele i paski po obejrzeniu w Księgarni?”
- **Sekcja „Kontekst” w Kosztach** · źródło: plan, sekcja 9 · **ROZSTRZYGNIĘTA 2026-12-24 — „Tak, dodaj”**, część A etapu E6
- **Czy przyjąć E7: angielskie napisy części A–D napisał Sonnet 5.6, a plan każe Opusa** · źródło: wpis dziennika 2026-12-24 (E7), punkt 1
  Weryfikacji. Każdą część przeczytał i poprawił osobny recenzent na Opusie 5.6 przed scaleniem ·
  **ROZSTRZYGNIĘTA 2026-12-24 — „Przyjmuję E7”**
- **Angielski panel i paski w aplikacji: projekt z `docs/SETTINGS.md` i linią „RelAI version”** · źródło: wpis dziennika 2026-12-24 (E7),
  listy we wpisach części · **ROZSTRZYGNIĘTA 2026-12-25 — „Tak, przyjmuję”**
- **Paski w bardzo wąskim oknie (31–46 kolumn): przyciski wychodzą poza okno albo zachodzą na „Panel”** · źródło: wpis dziennika
  2026-12-24 (E7) · dotyczy też „Zostań” na pasku cache przy 31 · **ROZSTRZYGNIĘTA 2026-12-24 — „tak”, poprawione**: słowa i przyciski schodzą
  pod spód; do obejrzenia razem z resztą pasków
- **Wydanie 2: tag, wypchnięcie i publikacja** · źródło: plan, sekcja 9; Aneks F · **ROZSTRZYGNIĘTA 2026-12-25 — wydane**
  razem z E5 planu NOWY_WYGLAD jako `relai` 4.0.0 (Aneks G)

## Dziennik wdrożenia

- 2026-12-22 — plan utworzony po trzech przeglądach i dwóch rundach wywiadu z Łukaszem: przebudowa z zakładką
  „Teraz”, zgodność ze starszymi wersjami, angielski na końcu, przed LEKKA_INSTALACJA. Czeka na akceptację.
- 2026-12-22 — plan zaakceptowany przez Łukasza („Akceptuję”) bez poprawek; `PROMPT_ETAP_1.md` wygenerowany,
  E1 gotowy do startu.
- 2026-12-22 — E1 rozpoczęty.
- 2026-12-22 — E1 zamknięty: 15 punktów zakresu, 49 nowych testów kliknięć, pełny zestaw 2540 testów bez porażek (Film
  pominięty za zgodą). Próba na żywo przechodzi do E2, po wydaniu 1.
- 2026-12-22 — E2 rozpoczęty.
- 2026-12-22 — E2 zamknięty: wydanie 3.12.1 z siedmioma tagami, pełny zestaw 2584 testy bez porażek, sumy kosztów
  zgodne. Próba na żywo nie przeszła: karta zostaje na ekranie po „Tak”. Decyzja Łukasza: „Tak, do E3” (Aneks A).
  E3 gotowy do startu.
- 2026-12-22 — E3 rozpoczęty.
- 2026-12-22 — E3 zamknięty: wybrana odmiana A, pomiary a–f w `D_proba_E3.md`, klik na nieaktualnej karcie nie jest już
  niemy. Karty z E2 nie odtworzono, UP3 zostaje otwarte. E4 gotowy do startu.
- 2026-12-22 — Aneks B („Tak, dopisz”): nowy etap E8 „Paski nad polem” przed E4, wydanie dodatkowe, nagłówki Kalam w E4.
  E8 gotowy do startu, E4 wraca do OCZEKUJE.
- 2026-12-23 — E8 rozpoczęty.
- 2026-12-23 — Aneks C („robimy to teraz”): pasek cache z obiektów, własny pasek agentów w `relai-progress`, szlak etapów
  na pasku planu, przyciski „Znaczek” i napisy krojem Nunito, wybrane przez Łukasza na próbie nad polem.
- 2026-12-23 — E8: praca gotowa i sprawdzona przez Łukasza na żywo („zadziałały oba przyciski ze startem etapu i commitem
  i pushem”); cienka kreska między paskami, drogowskaz z folderem i gałęzią. Zostają wydanie, „Zaczynamy” w nowej wersji
  i porządki w katalogu roboczym.
- 2026-12-23 — E8 zamknięty: wydania 3.13.0 i 3.13.1, Łukasz obejrzał zainstalowane paski („ok”), katalog roboczy
  skasowany. Otwarty został jeden punkt, „Zaczynamy” w wydanej wersji: sprawdza go start E4.
- 2026-12-23 — Aneks D („Osobny plan”, „Akceptuję plan”): wygląd całego RelAI w planie NOWY_WYGLAD, jego E1 i E2 między E4
  i E5; z E4 wypadają nagłówki Kalam, E5 i E6 budują zakładki według wzoru. E4 gotowy do startu.
- 2026-12-23 — E4 rozpoczęty.
- 2026-12-23 — E4 zamknięty: pytanie, praca i wynik w jednym pasie pod zakładkami, panel 426 z 426 testów, próba na żywo
  z Łukaszem przeszła. Niewydany. Dalej E1 i E2 planu NOWY_WYGLAD; `PROMPT_ETAP_5.md` powstanie przy zamknięciu tamtego E2.
- 2026-12-24 — Aneks E („Trzy etapy naraz”): E2 planu NOWY_WYGLAD zamknięty, E5 gotowy do startu i idzie równolegle z E3 i E4
  tamtego planu, na własnej gałęzi. `PROMPT_ETAP_5.md` wygenerowany.
- 2026-12-24 — E5 zamknięty i scalony (`18af2aa`): panel otwiera się na „Teraz”, komendy są kaflami, siedem zakładek ma ikony.
  Panel 568 z 568 na 2.1.355 i 563 z 568 na 2.1.295. Niewydany. Zostaje obejrzenie w aplikacji i odbiór.
- 2026-12-24 — Aneks F: Łukasz odchodzi od komputera i zleca E6 i E7 bez wydania, ze scalaniem na lokalny `main` (D-100).
  E6 rozpoczęty w trzech częściach.
- 2026-12-24 — E6 zamknięty i scalony w trzech częściach (`f8571d7`, `e2478b5`, `e087e81`): sześć zakładek w Szlaku, Koszty z Oszczędnościami
  i „Kontekstem”, prawdziwy filtr w Dokumentach, start etapu z Mapy. Kod starej kartki usunięty. Panel 809 z 809 na 2.1.355 i 804 z 809 na 2.1.295.
- 2026-12-24 — E7 rozpoczęty: krok 1, odczyt angielskich dokumentów i słownik.
- 2026-12-24 — E7, krok 1 scalony (`1db43d3`): panel czyta dokumenty angielskiego projektu, słownik w `core/panel/`, dwaj strażnicy polskich
  słów, rama i „Teraz” po angielsku. Panel 916 z 916 na 2.1.355 i 911 z 916 na 2.1.295 (pięć znanych). [WPIS_ETAP_7_1.md](WPIS_ETAP_7_1.md).
- 2026-12-24 — E7, krok 2 rozpoczęty w czterech częściach zamiast trzech: `progress/` i `cache-keeper/` wydzielone z części C do części D, bo to
  osobne mody z własnymi testami, a rozłączne pliki pozwalają pracować naraz.
- 2026-12-24 — E7, krok 2 scalony w czterech częściach (B `9a69acb`, C `a9e8021`, A `a83381e`, D `3b2ab46`) i zszyty (`098d1c6`, `eff8a32`): cały panel,
  pasek planu, agentów i cache mówią po angielsku w projekcie angielskim, polski panel bez zmian. Panel 1662 z 1662 na 2.1.355 i 1657 z 1662 na
  2.1.295 (pięć znanych). Etap zostaje W TOKU do decyzji Łukasza o punkcie 1 Weryfikacji (model wykonawcy).
- 2026-12-24 — E7 zamknięty: Łukasz dostał galerię ekranów i próbny panel w aplikacji i przyjął etap („Przyjmuję E7”) mimo punktu 1
  Weryfikacji. Wszystkie etapy są zrealizowane; plan zostaje otwarty do wydania 2 i odbioru, bramki wyżej.
- 2026-12-24 — poprawka po E7, za zgodą Łukasza: pasek planu i pasek cache mieszczą się w oknie od 31 kolumn. Panel 1687 z 1687, cache 524 z 524.
- 2026-12-24 — Aneks G („Razem, na końcu E5”): wydania 2 i 3 wychodzą jako jedno, w E5 planu NOWY_WYGLAD. Potem odbiór i zamknięcie tego planu.
- 2026-12-25 — wydanie wspólne wyszło: `relai` 4.0.0, `relai-panel` 0.27.0. Do zamknięcia planu zostają bramka „Zaczynamy” i zgoda na skasowanie jego katalogu roboczego.
