# USTAWIENIA — projekt: budowa RelAI

Wersja RelAI: 3.10.0 · zainicjowano: 2026-08-07

Rejestr wyborów użytkownika dla tego projektu. Każdy wpis: data, czego dotyczył, decyzja.

| Data | Czego dotyczy | Decyzja |
|---|---|---|
| 2026-08-07 | Język projektu | Polski (dokumentacja PL, kod EN, commity conventional EN) |
| 2026-08-07 | Format planów | Interaktywny HTML dla planów głównych + prompty etapowe w Markdown |
| 2026-10-14 | Sposób wykonania planów | Zawsze prompty etapowe, świeże sesje; architekt: Opus w bieżącej sesji (D-84, aneks 2026-10-14) |
| 2026-08-07 | Model wykonawczy etapów budowy | **Opus** (D-85) |
| 2026-08-07 | Git | Repo lokalne + zdalne: `github.com/nowilus/relai` |
| 2026-08-07 | Docs w repo | Wszystko commitowane, bez sekretów i plików runtime |
| 2026-08-21 | Profil projektu | prompty — produktem są specyfikacje, prompty i szablony; kod (hooki, walidator, guardraile) jest ich nośnikiem |
| 2026-08-07 | Gust designowy (konkurs E6) | Cztery kierunki z rundy 1 odrzucone **na stałe**, „Redakcja" zachowana jako baza — oczekiwania i lista zakazów: D-61a i D-61b |
| 2026-08-08 | **Kierunek designu (wynik konkursu E6)** | Blend „Warsztat" — wzorzec w `docs/zasoby/design-konkurs/runda-3/blend.html`; skład palety i ograniczenia ruchu opisuje wpis dziennika 2026-08-08 (E6) |
| 2026-08-07 | Fonty w plikach HTML | Osadzone w base64, zero CDN |
| 2026-10-12 | **Kierunek filmu** (plan FILM_PREZENTACYJNY, E1) | „Warsztat z wigorem” przyjęty przez Łukasza po dwóch rundach („przyjmuję kierunek”): ciemne okno aplikacji z prawdziwymi paskami na kremowym papierze z ziarnem; Fraunces w tytule, Kalam w nadpisie i na papierowej karteczce z taśmą (ciemny atrament — czytelność), Hanken Grotesk 42/600 w napisach na papierowej pigułce; ruch: okno w przechyle 3D, paski „wycierką” od lewej, ręczne podkreślenia pytań w kolorze paska, najazd kamery z przygaszeniem reszty, pętla rysowana kreską, słowa napisów kolejno. Wzorzec: `docs/zasoby/film/kalibracja/E1-klatka.png`, tokeny `docs/zasoby/film/zrodla/src/tokeny.ts` |
| 2026-08-07 | Baza kolorystyczna propozycji E6 | Mieszanka jasnych i ciemnych, żeby wybór był świadomy |
| 2026-08-07 | Poziom animacji | Wyraźny, ale służebny — bez animacji dekoracyjnych w pętli |
| 2026-08-07 | Instalacja pluginu w trakcie budowy | Zainstalowany na stałe (scope `user`); po każdej zmianie obowiązuje sekwencja wydania — [PULAPKI.md](PULAPKI.md) P-005 |
| 2026-08-12 | Rotacja dokumentów | włączona · dziennik 150 KB · lekcje 40 wpisów albo 50 KB · STATE 300 linii — progi skalibrowane w E2 na zmierzonych dziennikach JiraManagera i PolyFlow |
| 2026-08-12 | Język warstw adapterów | Warstwa czytana przez model — angielski; warstwa czytana przez człowieka — polski; dokumenty projektów w języku projektu (Aneks A planu ROZWOJ_PO_WYDANIU) |
| 2026-10-28 | Budżet startu sesji | włączony · start 55 KB · CLAUDE 10 KB · STATE 12 KB · ryzyka 12 KB · zasady 5 KB · ustawienia 6 KB · status 10 KB |
| 2026-09-01 | Przegląd spraw człowieka | włączony · 30 dni |
| 2026-09-03 | Artefakty robocze | włączone · 100 MB |
| 2026-09-04 | Lista modeli | włączona · 7 dni |
| 2026-10-09 | Cennik panelu | ostrzeżenie po 30 dni od daty cennika (`relai-panel`, zakładka „Koszty”; plan PANEL_CLAUDE, E6) |
| 2026-11-10 | Model optymalizatora | Sonnet 5.5 · lista claude-code z dnia 2026-11-10 |
| 2026-09-14 | Język promptu | język wejścia |
| 2026-11-10 | Tryb ciągły | wyłączony — decyzja Łukasza po audycie 2026-11-09 (110 odmów na 113 sesji); komenda `/relai-prompt` działa na żądanie. Włączenie: `/relai-prompt on` |
| 2026-09-14 | Szablon planu HTML | domyślny z pluginu — bez nadpisania lokalnego w `docs/zasoby/HTML_PLAN/`; plany dziedziczą poprawki szablonu przy każdej aktualizacji (D-62) |
| 2026-10-11 | Próg limitu | 98 |
| 2026-10-14 | Humanizacja | wyłączona · zakresy: czat · pokaz: dwie wersje · profil: tak · profil w: czat |
| 2026-11-11 | Mody oszczędzania | zgoda — treść może iść do modelu pomocniczego (po skanerze sekretów) |

| 2026-10-08 | Plan PANEL_CODEX | Autor i wykonawca etapów: **gpt-6.1-sol w Codeksie**, świeże sesje; osobny plan realizowany po pełnym zamknięciu PANEL_CLAUDE. Wyjątek od ogólnego przydziału Fable/Opus tylko dla tego zakresu. |

## Ustawienia wycofane

| Data | Czego dotyczy | Decyzja | Zastąpione |
|---|---|---|---|
| 2026-09-24 | Budżet startu sesji | włączony · start 100 KB · CLAUDE 10 KB · STATE 12 KB · ryzyka 12 KB · zasady 30 KB · ustawienia 6 KB · status 10 KB | zastąpione 2026-10-28 wartościami „start 55 KB” i „zasady 5 KB”, powód: od KONTEKST_STARTU budżet liczy skrót startu (to repo 50,2 KB, projekty 19,4–60,7 KB), a „Zasady aktywne” wchodzą jako indeks (3,6 KB) — stare progi nie odzywały się nigdzie; decyzja Łukasza (E5) |
| 2026-08-07 | Sposób wykonania planów | Zawsze prompty etapowe, świeże sesje; architekt: Fable | zastąpione 2026-10-14 wartością „architekt: Opus w bieżącej sesji”, powód: wymóg Fable był chwilowy, odwołany przez Łukasza |
| 2026-09-24 | Budżet startu sesji | włączony · start 140 KB · CLAUDE 10 KB · STATE 12 KB · ryzyka 12 KB · zasady 30 KB · ustawienia 6 KB · status 10 KB | zastąpione 2026-09-24 wartością `start 100 KB`, powód: po podziale skilla `relai-core` na pliki doczytywane (E3 planu PROWADZENIE_END_TO_END) skill waży 28,6 KB, a warstwa startowa tego repozytorium 88,8 KB; decyzja człowieka w E3 |
| 2026-08-20 | Budżet startu sesji | włączony · start 80 KB · CLAUDE 10 KB · STATE 12 KB · ryzyka 12 KB · zasady 30 KB · ustawienia 6 KB · status 10 KB | zastąpione 2026-09-24 wartością `start 140 KB`, powód: suma liczy odtąd skill `relai-core` (65,6 KB) i pliki rytuału — 123,7 KB na tym repozytorium; decyzja człowieka w E2 planu PROWADZENIE_END_TO_END |
| 2026-08-07 | Instalacja pluginu w trakcie budowy | Odinstalowany do końca budowy; instalacja docelowa po ostatnim etapie | zastąpione decyzją z 2026-08-07 (plugin zainstalowany na stałe), powód: dwa etapy przeszły bez pomiaru ryzyka R2, a pomiar wymaga zainstalowanego pluginu |
| 2026-08-07 | Profil projektu | Narzędzie/plugin (odpowiednik profilu „prompty/artefakty" — kod TS/JS + specyfikacje) | zastąpione 2026-08-21 wartością `prompty` przy `/relai-update` do 1.6.1, powód: wartość opisowa nie przechodzi kotwicy maszynowej, więc reguły profilu były w tym projekcie wyciszone od początku |
