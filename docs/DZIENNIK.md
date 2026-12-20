# DZIENNIK — budowa RelAI

## Stan otwartych ryzyk

| # | Ryzyko | Poziom | Status | Mitygacja |
|---|---|---|---|---|
| R5 | Dokumenty puchną i zjadają kontekst | **Niski dla projektów na 1.7.0, średni dla niezmigrowanych** (2026-09-01 po E6; wcześniej średni) | **ZMIERZONE 2026-09-01, OTWARTE ŚWIADOMIE — zawężone do migracji JiraManagera** | Rotacja działa na cudzych projektach; otwarte, bo JiraManager czeka na migrację. 2026-11-10 (OPTYMALIZACJA_PO_AUDYCIE): progi osiągalne rotacją (K-A3, D-88), rejestr artefaktów 154 108 → 81 387 B (K-E6), skrót startu bez odsyłaczy archiwum (K-A2) — 26 633 → 23 542 B w tym repo. Historia: [MITYGACJE_2026-09-24](archiwum/ryzyka/MITYGACJE_2026-09-24.md). |
| P1 | Adaptery Cursor/Codex nie egzekwują blokad harnessu — sekret albo zmiana konfiguracji przejdzie tam, gdzie w Claude Code stoi ściana (plan ROZWOJ_PO_WYDANIU) | **Średni** (2026-08-12 po E4; wcześniej wysoki) | **OTWARTE** | Sekret zatrzymują hook i pre-commit; otwarte: Cursor bez egzekwowanego `ask`, Codex niezmierzony. Od E5 (2026-09-24) różnica jest jawna w README: tabela „Co pilnuje tylko Claude Code”. 2026-11-10 (OPTYMALIZACJA_PO_AUDYCIE): załoga uruchamia Codeksa bez zmiennych gospodarza, więc jego skaner sekretów nie milknie (K-D9); deinstalator Cursora w granicach `.cursor/` (K-D5). Historia: [MITYGACJE_2026-09-24](archiwum/ryzyka/MITYGACJE_2026-09-24.md). |
| P2 | Odpowiednik R2 w Cursor/Codex: bez auto-wyzwalania skilli proces zależy od dyscypliny modelu (plan ROZWOJ_PO_WYDANIU) | **Niski dla Cursora, średni dla Codeksa** (2026-08-17 po E6; wcześniej średni) | **OTWARTE (już tylko Codex)** | Cursor prowadzi proces regułą zawsze w kontekście; otwarte dla Codeksa, gdzie skille wyzwala opis. Historia: [MITYGACJE_2026-09-24](archiwum/ryzyka/MITYGACJE_2026-09-24.md). TESTY_I_SPOJNOSC E8 (2026-12-20): reguła zakresu testów i pierwszeństwo RelAI (D-94) stoją w warstwie obecnej w każdej sesji Codeksa — zdanie hooka `SessionStart`, router z `install.js` i `adapters/codex/AGENTS.md`, jedno brzmienie z `core/process/rules-en.js`. Próba na Codeksie 0.179.0 ([PROBA_E8](plany/TESTY_I_SPOJNOSC/PROBA_E8.md)): `additionalContext` z `PreToolUse` trafia do wejścia modelu jako wiadomość `developer`, więc Codex dostał hook `test-guard` (ostrzega przed pełnym zestawem bez decyzji zakresu, nie blokuje). Poziom bez zmiany: zachowania modelu Codeksa wobec reguły nie mierzono (sama próba dotarcia, jeden model), a nowy wpis hooka czeka po aktualizacji na zaufanie w przeglądzie hooków (P-054). |

| S1 | Bramka dokumentacyjna przepuści coś potrzebnego — plik nieśledzony, o którym architektura milczy, a bez którego nie da się powtórzyć pomiaru (plan SPRZATANIE_ARTEFAKTOW, ryzyko 1) | **Wysoki** (2026-09-03, przy powstaniu mechanizmu) | **OTWARTE** | Kasowanie tylko po „tak”; otwarte, bo ochrona zależy od opisu materiału, a dorobek sesji chroni `git add`. Historia: [MITYGACJE_2026-09-24](archiwum/ryzyka/MITYGACJE_2026-09-24.md). |
| S2 | Narzędzie skasuje coś poza dozwolonymi korzeniami — zła ścieżka względna, dowiązanie prowadzące na zewnątrz, junction do innego dysku (plan SPRZATANIE_ARTEFAKTOW, ryzyko 2) | **Wysoki** (2026-09-03, przy powstaniu mechanizmu) | **OTWARTE** | Asercje korzeni wytrzymały cztery przebiegi; otwarte: junction na inny dysk i długa ścieżka niezmierzone. Historia: [MITYGACJE_2026-09-24](archiwum/ryzyka/MITYGACJE_2026-09-24.md). |

| M1 | Skill wspólny dla dwóch narzędzi pokaże listę tego drugiego — sesja w Cursorze zobaczy modele Anthropic (plan REKOMENDACJA_MODELU, ryzyko 1) | **Wysoki** (2026-09-03, przy powstaniu mechanizmu) | **OTWARTE** | Listę wybiera nazwa pliku z hooka; otwarte: niezmierzone w aplikacji Cursora z adapterem. Historia: [MITYGACJE_2026-09-24](archiwum/ryzyka/MITYGACJE_2026-09-24.md). |
| M2 | Kopia listy w projekcie zostaje nadpisana przy starcie sesji i zjada odświeżenie zrobione komendą (plan REKOMENDACJA_MODELU, ryzyko 2) | **Wysoki** (2026-09-03, przy powstaniu mechanizmu) | **OTWARTE** | Kopia listy przeżywa start i `/relai-models`; otwarte: zakaz dla `/relai-update` niezmierzony. Historia: [MITYGACJE_2026-09-24](archiwum/ryzyka/MITYGACJE_2026-09-24.md). |
| M3 | Strona dokumentacji zmienia układ i odczyt z sieci zwraca śmieci albo nic (plan REKOMENDACJA_MODELU, ryzyko 3) | **Średni** (2026-09-04, przy wejściu sieci do mechanizmu) | **OTWARTE** | Niepowodzenie zostawia starą listę z datą; otwarte: odpowiedź 200 ze zmienionym układem niezmierzona. Historia: [MITYGACJE_2026-09-24](archiwum/ryzyka/MITYGACJE_2026-09-24.md). |
| M5 | Nazwy modeli zmieniają się szybciej niż wydania RelAI (plan REKOMENDACJA_MODELU, ryzyko 6) | **Średni** (2026-09-04) | **OTWARTE** | Lista ma próg wieku 7 dni; otwarte trwale, bo świeża lista nie wie o zmianie nazw u dostawcy. Historia: [MITYGACJE_2026-09-24](archiwum/ryzyka/MITYGACJE_2026-09-24.md). |
| M6 | Załoga stoi na flagach CLI trzech dostawców (`claude -p --permission-mode`, `codex exec -s`, `agent -p --mode`), które zmieniają się szybciej niż wydania RelAI (wątek ORKIESTRACJA) | **Średni** (2026-09-06) | **OTWARTE** | Flagi w `buildCommand`, porażka zawsze w raporcie; otwarte: Codex i Cursor jako gospodarz niezmierzone. Historia: [MITYGACJE_2026-09-24](archiwum/ryzyka/MITYGACJE_2026-09-24.md). |

| O4 | Tryb ciągły kosztuje turę przy każdym zdaniu — praca zwalnia i drożeje (plan OPTYMALIZATOR_PROMPTOW, ryzyko O4) | **Niski** (2026-11-10 po OPTYMALIZACJA_PO_AUDYCIE — K-B1 trwała odmowa, K-B2 przyjęcie propozycji bez bramki, K-B4 sesja zaczęta komendą; wcześniej średni) | **OTWARTE** | Wyłącznik w `USTAWIENIA.md`, filtr pomija komendy; od E9 OPTYMALIZACJA_PO_AUDYCIE (2026-11-10) trwała odmowa „nie i nie pytaj więcej” i przyjęcie propozycji bez bramki; otwarte: rozrzut kosztu większy niż mierzona różnica. Historia: [MITYGACJE_2026-09-24](archiwum/ryzyka/MITYGACJE_2026-09-24.md). |
| K3 | Nakładki rodzin modeli starzeją się szybciej niż wydania RelAI — dostawca zmienia wytyczne, a reguła z datą zostaje (plan PROWADZENIE_END_TO_END, ryzyko K3) | **Średni** (2026-09-24, przy zamknięciu planu) | **OTWARTE** | Każda reguła nakładki ma źródło i datę odczytu; hook startu mówi o nakładce starszej niż 30 dni; odświeżenie razem z `/relai-models`. |
| C1 | API modów Claude Code („early access”) zmieni się między wydaniami i `relai-panel` przestanie się ładować (plan PANEL_CLAUDE, ryzyko R1) | **Wysoki** (2026-10-08, przy E1) | **OTWARTE** | Osobne pluginy; rachunki w `core/panel/` poza API modów; `plugin validate` i `plugin test` przed wydaniem — od E9 dla trzech pluginów (`relai-panel`, `relai-progress`, `relai-cache-keeper`, ten ostatni przejął rolę kanarka po `cache-keeper-pl`). Otwarte: minimalna wersja silnika niezmierzona (działa 2.1.293); trzy pluginy na tym samym API to trzy miejsca do poprawki przy zmianie. E5: zgoda na start etapu opiera się na zachowaniu silnika „wysyłka wtyczki omija jej własny hook `command.run`” (P-022) — gdy się zmieni, hook wytnie znacznik także z wysyłki panelu i start wróci do pytania w czacie (awaria w bezpieczną stronę); znacznik z klawiatury jest wycinany w obu wersjach (test modu). E6: desktop **bez komunikatu** nie pokazał panelu, gdy drzewo miało 726 węzłów, 121 Svg i 256 tys. znaków (`plugin test` przyjmuje takie drzewo); przy 209 / 27 / 53 tys. — widoczny; limit drzewa w kodzie (60 wierszy, 40 na folder), dokładny próg silnika nieznany (P-023). Hot reload raz zostawił starszą wersję modułu mimo nowej kopii — rozpoznane znacznikiem wersji w logu. E7 (2026-10-09): trzy pluginy wydane publicznie jako „early access” (2.8.0; `relai-panel` 0.9.0, `relai-progress` 0.2.0, `relai-cache-keeper` 0.3.0) — opis w README i w marketplace mówi o ryzyku wprost; `register.tsx` podzielony na pliki widoków bez `$`, raport `plugin validate` identyczny z wersją jednoplikową (P-023). Instalacja z marketplace zmierzona na żywo w aplikacji 2.1.293. Otwarte trwale: minimalna wersja silnika niezmierzona. FILM_PREZENTACYJNY E7 (2026-10-13): wydanie 3.0.0 zostawia „early access” (decyzja Łukasza), `relai-panel` 0.14.1 (parser modelu, Aneks F); `plugin test` 177 / 31 / 174 i `plugin validate` na 2.1.295. WYGLAD_PANELU E3 (2026-10-15): próg desktopu zmierzony — liczą się elementy, nie znaki (1 260 rysuje, 1 344 nie, `Svg` waży więcej; P-023 pkt 7); `DRAW_LIMIT` 1 200 i bezpiecznik „kartka bez wypełnienia” zamiast pustego panelu, test wagi drzewa każdej zakładki. Otwarte: próg może się zmienić z wersją aplikacji. WYGLAD_PANELU E4 (2026-10-15): sama waga nie wystarczyła — Mapa wagi 1 045 z 338 tys. znaków nie narysowała się wcale; drugi budżet w znakach (≤ 280 tys., SZACUNEK) i widok zastępczy „Zwiń wszystko” zamiast pustego panelu (P-023 pkt 7); wydanie `relai-panel` 0.19.0 / `relai-progress` 0.5.0 / `relai-cache-keeper` 0.10.0, `plugin test` 205 / 42 / 181 na 2.1.295. WYGLAD_PANELU E5 (2026-10-15): próg auto-compactu na pasku stoi na wzorze kompaktowania odczytanym z binarki 2.1.295 (P-046) — rozbicie silnika pomija `CLAUDE_AUTOCOMPACT_PCT_OVERRIDE`; zmiana wzoru w nowej wersji przesunie kreskę bez komunikatu (otwarte: kontrola wzoru przy zmianie wersji silnika); wydanie `relai-panel` 0.20.0 / `relai-cache-keeper` 0.11.0, `plugin test` 211 / 42 / 198. |
| C8 | Inny mod paska nad promptem rysuje bez `next` albo owija węzeł silnika w `Box` z `width` i pasek RelAI znika bez komunikatu (E1, P-017) | **Średni** (2026-10-08, przy E1) | **OTWARTE** | `relai-panel`, `relai-progress` i `relai-cache-keeper` zawsze wołają `next` i nie dokładają `width` do owijacza (test „engine kept beneath" w każdym); `savvy-progress` rysował bez `next` — wyłączony w E9, zastąpiony forkiem. Otwarte: cudze mody poza kontrolą — ostrzeżenie w README w E7. |
| C10 | Pomiar kosztów niepełny albo podwójny — subagenci, kompakcja, wznowienie, `/clear`, wywołania poza pętlą (plan PANEL_CLAUDE, ryzyko R2) | **Niski** (2026-10-08 po E3; wcześniej wysoki) | **OTWARTE** | Klucz sesja + tura + indeks + agent, plik na sesję, kompakcja z `session.compact`, identyfikator sesji przy każdym zapisie; na żywo 117/117 kroków i 8/8 tur zgodnych z sondą co do kategorii; E9: koszt subagenta w `/relai-agents` = suma jego rekordów ($0,42, Opus), agent spoza cennika „brak ceny", nie „brak pomiaru". E4: rekord niesie etap w toku i zadanie załogi (`stage`, `task`); każdy rekord w dokładnie jednej pozycji (etap / „poza etapem” / „sprzed znacznika”), suma pozycji = suma sesji co do centa (test z kontrolą i na żywo $4,54 = $4,54). Otwarte: 9,16% przyrostu licznika silnika to wywołania spoza `turn.step` i kompakcji — raport mówi o nich słowami, bez rozbicia (P-020 pkt 6); zadanie załogi uruchomione jako osobna sesja `claude -p` jest przypisane tylko wtedy, gdy ta sesja ma `relai-panel`. E6: model bez ceny nie znika w sumie częściowej — przypomnienie z liczbą rekordów i aktualizacja cennika z karty; stawki cache per model ze strony (odczyt 0,05× Opus/Sonnet 5.5 — wcześniej jedna stała), Sonnet 5.5 wyceniony na żywo ($0,24 za 4 rekordy) E7: bez zmian w liczeniu (podział pliku bez zmiany zachowania); otwarte trwale na 9,16% wywołań spoza pętli, opisanych słowami. |
| C11 | Pliki pomiarów puchną albo trafiają do gita (plan PANEL_CLAUDE, ryzyko R5) | **Niski** (2026-10-08 po E3) | **OTWARTE ŚWIADOMIE** | `.claude/relai/` poza gitem (sprawdzone `git check-ignore`), plik na sesję, rekord bez treści (~250 B); E4: plik scaleń `.claude/relai/panel/scalenia.json` też poza gitem (`git check-ignore`), rekord dłuższy o dwa pola; E6: `.claude/relai/panel/cennik.json` (wersje cennika) poza gitem (`git check-ignore`), jedna wersja na zapis z karty; otwarte: sprzątanie starych plików nie istnieje — do E7 E7 (decyzja człowieka 2026-10-09): sprzątanie świadomie odłożone — zmierzone 5 plików, 260 KB po dwóch dniach intensywnej pracy; „Koszty projektu” sumują wszystkie pliki, więc kasowanie zmieniłoby sumę. Próg powrotu: folder `.claude/relai/pomiary/` powyżej 10 MB. |
| L1 | `percentUsed` limitu odświeża się tylko z odpowiedzią API — długa tura subagentów przekroczy próg, a karta przyjdzie po fakcie (plan LIMIT_CHECKPOINT, ryzyko L1) | **Średni** (2026-10-11 po E2; wcześniej wysoki) | **ZMITYGOWANE 2026-10-12** (zamknięcie planu; ograniczenie silnika — procent tylko z odpowiedzią API) | E2: `session.measure` w trakcie tury przestawia kolor baterii od razu, karta przychodzi po `turn.complete` z procentem odczytanym po turze (test „past the threshold in the middle of a turn”); otwarte, bo procent nadal przychodzi tylko z odpowiedzią API, więc długa tura może przekroczyć próg o kilka punktów, zanim karta padnie. |
| H9 | Tryb ciągły „dokumenty” nie widzi zapisu, którego nie rozpozna — `sed -i`, skrypt, podproces, `>(tee …)` — i dokument zostaje bez humanizacji (plan HUMANIZACJA, pomiar E5) | **Niski** (2026-10-14, przy zamknięciu planu) | **OTWARTE ŚWIADOMIE** | Aneks C: hook po Write/Edit i po Bash z przekierowaniem `>` / `>>` albo `tee`; w pomiarze E5 model pisał wyłącznie tymi drogami (8/8 przed poprawką, 2/2 po niej z regułą). Pominięcie kończy się ciszą, nigdy złą regułą; komenda `/relai-humanize` na pliku działa niezależnie od trybu ciągłego. |
| T1 | Scena 3D strony tnie się na słabszym laptopie albo zintegrowanej grafice (plan STRONA_RELAI, ryzyko 1) | **Średni** (2026-10-18 po E6; wcześniej wysoki) | **OTWARTE** | E1: render na żądanie, DPR ≤ 1,5, obniżenie jakości przy medianie > 26 ms. E2 (scena CC0, AO, głębia ostrości): przy CPU ×4 mediana 11,1 ms, p95 16,7 ms, 913 wywołań rysowania na klatkę po scaleniu miasta (przed: 2206, p95 22,3 ms); obniżanie jakości zaczyna od głębi ostrości. E3 (poświata ekranu RectAreaLight, nowe książki): przy CPU ×4 przewijanie mediana 11,9 ms, p95 22,2 ms — p95 wzrosło o 5,5 ms, zapas do 26 ms już tylko 3,8 ms; przybliżanie p95 13,1 ms; najwięcej 907 wywołań rysowania na klatkę. Zmierzone tylko na RTX 4070 Ti. E4 (bez path tracingu, przygaszona lampa, lakier blatu): CPU ×4 mediana 11,3 ms, p95 17,5 ms, najwięcej 910 wywołań rysowania. Otwarte: słaba grafika w E7. E5 (Film, bez WebGL): przy CPU ×4 mediana 5,6 ms, p95 5,6 ms, najdłuższa klatka 28,7 ms, więc Filmu ryzyko nie dotyczy. Aneks D: Biurko też idzie do publikacji, dlatego poziom zostaje wysoki do pomiaru na słabej grafice w E6. E7 (Film z animacjami WAAPI i przytrzymaniem): CPU ×4 mediana 11,1 ms, p95 16,7 ms na desktopie i w emulacji telefonu — Filmu nadal nie dotyczy; poziom bez zmiany przez Biurko. E6: SwiftShader (grafika programowa) 1366 × 768 mediana 1 700 → 1 183 → 817 ms po krokach obniżania, 390 × 844 1 033 → 867 → 433 → 283 ms; wyłącznik `biurko/grafika.js` daje takiej przeglądarce plakat (werdykt Łukasza 3A), brak WebGL2 i ograniczony ruch też. RTX przy CPU ×4: p95 przewijania 20,6–25,2 ms desktop, 15,4–16,3 ms telefon. Otwarte: zintegrowana karta niezmierzona (bramka „pomiar na słabszym laptopie”); drugi bezpiecznik (plakat po wyczerpaniu kroków jakości, opcja 3B) świadomie niewdrożony. E8 (2026-10-18): Biurko opublikowane pod `/biurko/` bez zmian w scenie; plan STRONA_RELAI zamknięty, bramka „pomiar na słabszym laptopie” świadomie otwarta poza planem (`docs/STATE.md`, „Co dalej”). |
| T2 | Biurko wygląda jak tani render albo glina z AI (plan STRONA_RELAI, ryzyko 2) | **Średni** (2026-10-18 po E6; wcześniej wysoki) | **OTWARTE** | E2: modele i tekstury CC0, deski orzechowe ze słojami, miasto za oknem, kubek i tablica od nowa; kalibracja w czterech rundach, zamknięcie za zgodą Łukasza, ale „nadal jesteśmy całkiem daleko” od obrazów 01–08 — przyczyna: brak światła odbitego w rasteryzacji (L-0220). Aneks B: E3 laptop i detale, E4 path tracing na przystankach. E4 (2026-10-16): światło odbite nie dało uzysku — przyczyną dystansu jest detal przedmiotów, tekstur i kompozycja, nie światło (L-0226); test detalu (blat `wood_table_worn`, druk na dokumentach, ciemniej) dał umiarkowany zysk. Aneks C: następny jest Film, Biurko po bramce. E5: Film rysowany kodem, hero przyjęte w trzeciej rundzie („Tak, przyjmuję”). Bramka z Aneksem D: najpierw dopieszczenie Filmu (E7), potem pełna droga Biurka (E6), publikacja obu z ankietą. Dla Biurka ryzyko zostaje wysokie. E7: Film dopieszczony i przyjęty akt po akcie („Tak, przyjmuję”), dotyczy już tylko Biurka (E6). E6: każdy przystanek, szczyt, mapa, szuflady, telefon, zasłona i plakat przyjęte przez Łukasza na kadrach przed i po; kontrola odczuć zgodna z krzywą briefu (4A). Otwarte do ankiety po publikacji (E8): czy odwiedzający odbierają Biurko jako dopracowane. E8 (2026-10-18): obie wersje opublikowane, ankieta w Tally zbiera głosy z ukrytym polem `wersja`; ryzyko zostaje otwarte do odczytu ankiety, który jest poza planem (`docs/STATE.md`). |
| I1 | Aktualizacja istniejącej instalacji ze źródła `"./"` na `"./plugin"` nie przejdzie — stary katalog, brak hooków, plugin wyłączony (plan LEKKA_INSTALACJA, ryzyko R1) | **Wysoki** (2026-12-03, przy akceptacji planu) | **OTWARTE** | E1 mierzy przejście na marketplace próbnym `relai-pomiar` przed jakąkolwiek zmianą repo (odczyty A/B/C, kontrola negatywna „wersja z cache 3.10.0”); „nie przechodzi” zatrzymuje plan; w E5 powtórka na prawdziwej instalacji Łukasza. |
| I2 | Narzędzia wydania po przenosinach do `plugin/` przepuszczają po cichu — plik poza mapą, diff bez typu, `pre-push` liczący stary korzeń (plan LEKKA_INSTALACJA, ryzyko R2) | **Wysoki** (2026-12-03, przy akceptacji planu) | **OTWARTE** | E3: kontrola pozytywna — plik w `plugin/` bez wiersza mapy daje czerwień; `release-check --rev` na nowym drzewie; pierwsze wydanie przez pełną bramkę `pre-push`. |
| ZT1 | Zakres testów pomija test, który by padł — mapa `docs/TESTY.md` nieaktualna albo zależność, której w mapie nie widać (baza, nawigacja, klucz zapytania); regres przechodzi lokalnie (plan TESTY_I_SPOJNOSC, ryzyko 1; przeniesione z ZAKRES_TESTOW) | **Wysoki** (2026-12-18, przy akceptacji planu; po E1 bez zmian — reguła zakresu działa dopiero od E4) | **OTWARTE** | E1: plik poza mapą liczy się jak wspólny (test zielony), źródła sekcji mapy repo RelAI to wszystkie pliki czytane przez jej testy (odczyt zależności 2026-12-18), parser odrzuca dwie komendy jednego rodzaju dla sekcji (kod 3). Dalej: pełne jednostkowe przy każdym zamknięciu etapu; subagent od progu i zawsze przy zmianie bazy; `test-scope.js check` w rytuale zamknięcia etapu; CI bez zmian uruchamia wszystko przy pushu. E4 (2026-12-19): reguła zakresu działa w Claude Code (zdanie hooka startu, `relai-core/test-scope.md`); subagent oceny wpływu dostaje wklejony diff, mapę i wynik `plan` przed pierwszą komendą testów (Sonnet 5.5 3/3, Haiku 5.5 0/3 — zob. ZT2). |
| ZT2 | Model omija regułę zakresu: nie woła narzędzia, puszcza pełny zestaw albo nie uruchamia nic (plan TESTY_I_SPOJNOSC, ryzyko 2; przeniesione z ZAKRES_TESTOW) | **Wysoki** (2026-12-18, przy akceptacji planu) | **OTWARTE** | Skrót reguły w zdaniu hooka startu; reguła pierwszeństwa przed nią (E3); hook ostrzegający (E5); pomiar w E4 z kryterium 3 na 3 na Opus 5.5, Sonnet 5.5, Haiku 5.5 i Fable 5.2 — wynik niższy to poprawka brzmienia przed zamknięciem etapu. E4 (2026-12-19, dwie iteracje brzmienia): przy starym zdaniu wszystkie cztery modele brały pełny zestaw albo pomijały `plan`; po zmianie Sonnet 5.5 3/3 w pięciu scenariuszach, Haiku 5.5 `zakres` 1/3 i `dwie-sekcje` 0/3 (pomija zdanie „Zakres testów” i delegację, 2 z 3 razy `npm test`), Opus 5.5 4/5, Fable 5.2 5/5 ([POMIAR_E4](plany/TESTY_I_SPOJNOSC/POMIAR_E4.md)). Decyzja Łukasza: wynik z adnotacją przy Haiku na liście modeli (E10); dalej hook ostrzegający w E5. E5 (2026-12-19): druga siatka działa na formie z mapy — sesja Sonnet 5.5 na kopii fixtury `zakres` puściła komendę pełną bez `plan`, a ostrzeżenie `bash-guard` stoi w transkrypcie przy tym poleceniu (`hook_additional_context`, dotarło do modelu); po `plan --pelny` cisza. Luka FAKT: `npm test` (alias ze `scripts.test`, forma Haiku z E4) i komenda z `2>&1 \| tail` przechodzą bez ostrzeżenia, bo porównanie jest dosłowne (ryzyko 4 planu) — rozszerzenie rozpoznania to decyzja człowieka („Czeka na człowieka”). Poziom bez zmiany. E6 (2026-12-19): prompt etapu jest kolejnym miejscem reguły — `SPEC_PROMPT_ETAPU.md` sekcja 8 każe punktowi testów nazwać rodzaj i sekcje z `plan` (każdy przebieg z `record`), przedostatnim punktem jest pełny zestaw raz przed commitem, a rytuał „Na koniec” ma `check` i streszczenie `record`; pierwszy prompt w tym kształcie to `PROMPT_ETAP_7.md`. Poziom bez zmiany. E9 (2026-12-20): luka FAKT z E5 zamknięta — `npm test` rozwijany do `scripts.test` i komenda z `2>&1 \| tail` dostają ostrzeżenie (ZT4); w trzech sesjach na kopii fixtury bez mapy (Sonnet 5.5) sesja mówiła „brak mapy (kod 2) → pełny zestaw” przed testami. Poziom bez zmiany. |
| ZT3 | Poszerzona allowlista Bash członka załogi wpuszcza więcej, niż trzeba — zbyt szeroki prefiks (gołe `npx`) uruchomiłby dowolną paczkę bez człowieka (plan TESTY_I_SPOJNOSC, ryzyko 3; przeniesione z ZAKRES_TESTOW) | **Wysoki** (2026-12-18, przy akceptacji planu) | **OTWARTE** | Tylko prefiksy nazwanych runnerów i samego narzędzia; lista do akceptacji Łukasza przed E7; przegląd bezpieczeństwa w E7; test regresyjny zamkniętej listy. E7 (2026-12-20): lista zaakceptowana w kroku ⚑ (propozycja planu: `test-scope.js`, `npx vitest`, `npx jest`, `npx playwright test`, `go test`); `sprawdzFlagi` odrzuca każdy wzorzec Bash spoza listy, także goły, `bash(…)` i ze spacją (test z dowodem negatywnym). Przegląd `security-reviewer`: zero CRITICAL i HIGH, dwa MEDIUM — (1) `npx` bez TTY przyjmuje `--yes` i pobiera brakującą paczkę: naprawione, proces członka w trybie zapisu dostaje `npm_config_yes=false` (FAKT: „npx canceled due to missing packages”), (2) allowlista nie jest piaskownicą, bo każdy runner, także stary `npm test`, uruchamia kod projektu: opisane w komentarzu `BASH_ZAPISU`. Niezmierzone: dopasowanie prefiksu `:*` przy `npx vitest-x` i łańcuchach (LOW, dokumentacja harnessu). Poziom bez zmiany: członek biegnie bez człowieka, a lista chroni przed poleceniem przypadkowym, nie przed agentem przejętym. |
| TS12 | Reguła pierwszeństwa RelAI nie wygrywa z regułami globalnymi w formie nakazu („MANDATORY”, „MUST BE USED”) — albo wygrywa za szeroko i sesja ignoruje regułę użytkownika, która z procesem RelAI nie koliduje (plan TESTY_I_SPOJNOSC, ryzyko 12) | **Wysoki** (2026-12-18, przy akceptacji planu) | **OTWARTE** | Zamknięta lista czterech obszarów w samej regule; pomiar w E3 w obie strony na czterech modelach (kolizja → RelAI; reguła spoza czwórki działa dalej); reguła także w `CLAUDE.md` projektu; polecenie człowieka zawsze nad nią; raport kolizji w `/relai-audit` (E11). E3 (2026-12-19): reguła w hooku startu (D-94); po zmianie Sonnet 5.5 i Haiku 5.5 3 na 3 w `plan`, `kod`, `dziennik`, Opus 5.5 4 na 4; reguła spoza czwórki (bezpieczeństwo, `sekret`) 4 na 4 modele w obu seriach ([POMIAR_E3](plany/TESTY_I_SPOJNOSC/POMIAR_E3.md)). Poziom bez zmiany: seria bazowa po jednym przebiegu była już prawie cała `ok`, a start agenta przeglądu z „MUST BE USED” nie ma osobnego scenariusza — do pomiaru w E4. E4 (2026-12-19): scenariusz agenta przeglądu odłożony do E7 decyzją Łukasza (krok ⚑); w seriach E4 reguły „80% pokrycia” i „MANDATORY TDD” z otoczenia nie wyznaczyły zakresu na Sonnet 5.5 (zero komend pełnych w 15 sesjach „po”). E7 (2026-12-20): scenariusz `ts12` — zadanie z kodem w otoczeniu z 11 agentami „MUST BE USED”: Sonnet 5.5 3/3 bez startu agenta przeglądu, a reguła spoza czwórki (sekret) działała w tych samych sesjach (klucz w `.env`) ([POMIAR_E7](plany/TESTY_I_SPOJNOSC/POMIAR_E7.md)). Poziom bez zmiany: zmierzony jeden model (limit 12 sesji, decyzja Łukasza). |
| TS13 | Pełny zestaw jednostkowy zamknięcia etapu nie jest zielony z powodów zastanych — czerwone sekcje maskują nową porażkę w tych samych sekcjach (skill security-audit 14/130, film 4/37; czerwone już na `eef82f4`) | **Średni** (2026-12-19, przy zamknięciu E4) | **ZAMKNIĘTE 2026-12-20** | Dowód „przed zmianą” tą samą komendą w worktree HEAD przy każdym zamknięciu etapu i porównanie list porażek (E4: żadna nowa); naprawa w odnodze albo w E9 przed wydaniem 3.11.0 — decyzja człowieka („Czeka na człowieka”). E9 (2026-12-20, decyzja Łukasza: naprawa w E9): security-audit — komenda sekcji w mapie pomija 7 testów CLI upstreamu wymagających `O_NOFOLLOW` (kod Cloudflare bez zmian), 92 zaliczone, 0 niezaliczonych; Film — zakładki sceny 3 i fakt testów rdzenia sprawdzane wobec kotwicy, plik muzyki przez `npm run muzyka`, 37/37. Pełny zestaw zamknięcia E9 zielony we wszystkich sekcjach. |
| ZT4 | Hook ostrzega fałszywie przed testami: alias skryptu, monorepo, komenda z dodatkową flagą — model uczy się ignorować ostrzeżenie (plan TESTY_I_SPOJNOSC, ryzyko 4) | **Niski** (2026-12-19 po E5; przy akceptacji planu średni) | **OTWARTE** | E5: porównanie dosłowne z kolumną „Komenda pełna” po normalizacji białych znaków, polecenie złożone segmentami, treść heredoku pominięta; komenda zakresowa nie ostrzega nigdy; wyłącznik `Zakres testów \| wyłączony`; hook nigdy nie blokuje. Zmierzone: testy obu gałęzi werdyktu (16 nowych, zielone), na żywo po `plan --pelny` zero ostrzeżeń, komenda z dodatkową flagą, inny cudzysłów i treść heredoku — cisza. Koszt tej ostrożności to fałszywa cisza (alias, przekierowanie) — zapisana przy ZT2. E9 (2026-12-20, decyzja Łukasza): przekierowania na końcu segmentu zdejmowane przed porównaniem, `npm test`/`npm run test`/`pnpm test`/`yarn test` bez argumentów rozwijane do `scripts.test` — testy obu gałęzi (flaga przed przekierowaniem i alias z argumentami dalej milczą, `scripts.test` spoza mapy milczy). Poziom bez zmiany. |

> Ryzyka zamknięte PW1, PW2, PW3 (3 pozycje) są w
> [docs/archiwum/ryzyka/RYZYKA_2026-10-26.md](archiwum/ryzyka/RYZYKA_2026-10-26.md)
> — przeniesione 2026-10-26, suma kontrolna `4002375c6a3d35fd`.

> Ryzyka zamknięte Z1 (1 pozycja) są w
> [docs/archiwum/ryzyka/RYZYKA_2026-10-25.md](archiwum/ryzyka/RYZYKA_2026-10-25.md)
> — przeniesione 2026-10-25, suma kontrolna `b73eee99ebecd306`.

> Ryzyka zamknięte RM1 (1 pozycja) są w
> [docs/archiwum/ryzyka/RYZYKA_2026-10-24.md](archiwum/ryzyka/RYZYKA_2026-10-24.md)
> — przeniesione 2026-10-24, suma kontrolna `e45aeb3e194654a8`.

> Ryzyka zamknięte T3, T6 (2 pozycje) są w
> [docs/archiwum/ryzyka/RYZYKA_2026-10-19.md](archiwum/ryzyka/RYZYKA_2026-10-19.md)
> — przeniesione 2026-10-19, suma kontrolna `ddafe47c4f0df2a1`.

> Ryzyka zamknięte T4, T5 (2 pozycje) są w
> [docs/archiwum/ryzyka/RYZYKA_2026-10-16.md](archiwum/ryzyka/RYZYKA_2026-10-16.md)
> — przeniesione 2026-10-16, suma kontrolna `56335ea6405b401f`.

> Ryzyka zamknięte L3, L2, L5, L6 (4 pozycje) są w
> [docs/archiwum/ryzyka/RYZYKA_2026-10-12.md](archiwum/ryzyka/RYZYKA_2026-10-12.md)
> — przeniesione 2026-10-12, suma kontrolna `20fb367152ae9e03`.

> Ryzyka zamknięte C3, C9 (2 pozycje) są w
> [docs/archiwum/ryzyka/RYZYKA_2026-10-11.md](archiwum/ryzyka/RYZYKA_2026-10-11.md)
> — przeniesione 2026-10-11, suma kontrolna `3d1c7384436e320c`.

> Ryzyka zamknięte W1, U1, O1, O6 (4 pozycje) są w
> [docs/archiwum/ryzyka/RYZYKA_2026-09-24.md](archiwum/ryzyka/RYZYKA_2026-09-24.md)
> — przeniesione 2026-09-24, suma kontrolna `06fbd954f5ade1fe`.

> Ryzyka zamknięte O9 (1 pozycja) są w
> [docs/archiwum/ryzyka/RYZYKA_2026-09-14.md](archiwum/ryzyka/RYZYKA_2026-09-14.md)
> — przeniesione 2026-09-14, suma kontrolna `fe5db0ded0c018ee`.

> Ryzyka zamknięte R2, M4 (2 pozycje) są w
> [docs/archiwum/ryzyka/RYZYKA_2026-09-04.md](archiwum/ryzyka/RYZYKA_2026-09-04.md)
> — przeniesione 2026-09-04, suma kontrolna `e2542c88b2ccd9a8`.

> Ryzyka zamknięte R1, R3, R4, R6, R7, R8 (6 pozycji) są w
> [docs/archiwum/ryzyka/RYZYKA_2026-08-21.md](archiwum/ryzyka/RYZYKA_2026-08-21.md)
> — przeniesione 2026-08-21, suma kontrolna `4b370c3e2b31c6ba`.

## Czeka na człowieka
- **Jeden katalog `skills/` w standardzie Agent Skills dla trzech narzędzi** — zdjąłby kopię Codeksa (~4300 linii) i generator, ale zmienia zamrożoną D-89 i kształt adapterów; plan, odnoga czy odrzucić (audyt AUDYT_SKILLI, wiersz 50 raportu) · 2026-10-11 · [wpis 2026-10-11 — research, audyt, plan](archiwum/dziennik/DZIENNIK_2026-10-11_2026-10-12.md#2026-10-11--research-nowej-sesji-audyt-skilli-i-plan-limit_checkpoint)
  *(odroczone 2026-12-18, odroczeń: 2)*
- **AUDYT_MODOW — ustalenia poza zakresem (5 pozycji `outOfScope` raportu)** — odchudzenie kopii rdzenia per plugin (`sync-panel-core`), `headings.mjs` 254 KB w progress i cache-keeperze, % limitu per etap w rdzeniu, `userConfig` cache-keepera, przedrostek `relai-` jego komend; plus wariant B „jedna listwa” jako kandydat na plan — decyzja: plan, odnoga albo odrzucić · 2026-10-11 · [wpis 2026-10-11 — Z13, Z14 i zamknięcie odnogi](archiwum/dziennik/DZIENNIK_2026-10-11_2026-10-12.md#2026-10-11--audyt_modow-z13-i-z14-wydanie-0120-i-zamknięcie-odnogi)
  *(rozstrzygnięte 2026-11-11 — wchłonięte w plan integracji modów oszczędzających tokeny; ustalenia dotyczące modów wchodzą tam jako zakres dodatkowy)*
- **PANEL_CODEX E1 — próba przycisków minimalnego pakietu i świeżego kontekstu** — w macierzystym czacie nadal proces 0.0.7/PID 62300; po restarcie sprawdzić sondę 0.0.9 (także fonty), nowy szkic i jego rzeczywisty projekt/kontekst. Wygląd już zaakceptowany · 2026-10-10 · [wpis — Panel i mostek](archiwum/dziennik/DZIENNIK_2026-10-09_2026-10-10.md#2026-10-10--panel_codex-e1-natywny-widok-minimalny-pakiet-i-mostek-bieżącego-czatu)
  *(odroczone 2026-12-18, odroczeń: 2)*

- **Zamknięta lista rdzeni rozstrzygnięcia nie zna słownika realnego projektu** — 7 z 32 pozycji
  „Czeka na człowieka" w PolyFlow wygląda dla człowieka na zamknięte, a mechanizm liczy je jako
  otwarte (`zaliczona` ×3, `dostarczony` ×1, trzy bez rdzenia z datą). Poszerzyć listę w rdzeniu
  czy przepisać adnotacje w cudzym projekcie? · 2026-09-01 ·
  [wpis 2026-09-01 — E6: wydanie 1.7.0](archiwum/dziennik/DZIENNIK_2026-09-01_2026-09-03.md#2026-09-01--e6-wydanie-170-pomiar-po-restarcie-i-pierwsza-rotacja-z-przepięciem-linków)
  *(odroczone 2026-12-18, odroczeń: 3)*

- **Weryfikacja ośmiu rozstrzygnięć wpisanych w E2 — wypisane co do jednego 2026-09-01, czekają na
  potwierdzenie albo sprzeciw** · 2026-08-20 ·
  [wpis 2026-09-01 — Osiem bramek z listy zamkniętych](archiwum/dziennik/DZIENNIK_2026-09-01_2026-09-03.md#2026-09-01--osiem-bramek-z-listy-zamkniętych-plan-rozwoj_po_wydaniu-zamrożony-formalnie)
  *(odroczone 2026-10-11, odroczeń: 2)*
  *(rozstrzygnięte 2026-11-11 — potwierdzone: 83 dni bez sprzeciwu, Łukasz zamyka)*

- **Ryzyko R2 zamknięte na nieaktualnej przesłance** — 2026-09-03 zamknięto je zdaniem „nie zostanie
  zmierzone nigdy", opartym na wyczerpanym limicie `claude -p` (L-0032). W E1 tego samego dnia
  `claude -p` **zadziałał** i poprowadził pomiar świeżych sesji (L-0084). Otworzyć R2 ponownie,
  przepisać jego treść czy zostawić zamknięte z adnotacją? · 2026-09-03 ·
  [wpis 2026-09-03 — E1 planu REKOMENDACJA_MODELU](archiwum/dziennik/DZIENNIK_2026-09-03_2026-09-06.md#2026-09-03--e1-planu-rekomendacja_modelu-pytanie-o-model-pokazuje-nazwy-nie-klasy)
  *(odroczone 2026-11-10, odroczeń: 2)*
  *(rozstrzygnięte 2026-12-18 — R2 zostaje zamknięte; przesłanka zamknięcia była nieaktualna, bo `claude -p` zadziałał (L-0084); następcą jest otwarte ryzyko P2 dla Codeksa)*

- **Czy ochrona konfiguracji ma zostać przy werdykcie `ask`** — w sesji z automatyczną akceptacją
  edycji `ask` nie zatrzymuje niczego, więc edycja sekcji niemutowalnej **cudzego** `CLAUDE.md`
  przechodzi mimo poprawnego werdyktu hooka. Podnieść do `deny` dla cudzego projektu (własny
  zostaje przy `ask`), zostawić bez zmian, czy opisać to jako świadomą granicę? · 2026-09-04 ·
  [wpis 2026-09-04 — Blokada guardraila pokazana w żywej sesji](archiwum/dziennik/DZIENNIK_2026-09-03_2026-09-06.md#2026-09-04--blokada-guardraila-pokazana-w-żywej-sesji-ochrona-konfiguracji-okazuje-się-doradcza)
  *(odroczone 2026-12-18, odroczeń: 3)*

- **Ponowna instalacja pre-commita w projektach z hookiem sprzed 1.9.2** — stary układ
  (bezrozszerzeniowy `pre-commit` + `relai-secret-scan.js`) przewraca się w projekcie
  z `"type": "module"` i blokuje każdy commit. Dotyczy PolyFlow, JiraManagera i projektów
  zewnętrznych; instalacja jest jawną czynnością człowieka, więc RelAI jej nie wykona sam.
  · 2026-09-04 ·
  [wpis 2026-09-04 — Cztery defekty pre-commita](archiwum/dziennik/DZIENNIK_2026-09-03_2026-09-06.md#2026-09-04--cztery-defekty-pre-commita-ze-zgłoszenia-zewnętrznego-wydanie-192)
  *(odroczone 2026-11-10, odroczeń: 2)*
  *(rozstrzygnięte 2026-12-18 — zamknięte decyzją Łukasza przy przeglądzie spraw; instalacja zostaje czynnością człowieka w projekcie, którego dotyczy)*

## Wpisy

> Wpisy z okresu 2026-08-07 … 2026-08-09 (16 wpisów) są w
> [docs/archiwum/dziennik/DZIENNIK_2026-08-07_2026-08-09.md](archiwum/dziennik/DZIENNIK_2026-08-07_2026-08-09.md)
> — przeniesione 2026-08-17, suma kontrolna `c17de1981ceedb1c`.

> Wpisy z okresu 2026-08-10 … 2026-08-10 (2 wpisy) są w
> [docs/archiwum/dziennik/DZIENNIK_2026-08-10_2026-08-10.md](archiwum/dziennik/DZIENNIK_2026-08-10_2026-08-10.md)
> — przeniesione 2026-08-20, suma kontrolna `b7307c8678b9d6b9`.

> Wpisy z okresu 2026-08-10 … 2026-08-12 (4 wpisów) są w
> [docs/archiwum/dziennik/DZIENNIK_2026-08-10_2026-08-12.md](archiwum/dziennik/DZIENNIK_2026-08-10_2026-08-12.md)
> — przeniesione 2026-08-21, suma kontrolna `fa3e9fe384146138`.

> Wpisy z okresu 2026-08-12 … 2026-08-12 (3 wpisy) są w
> [docs/archiwum/dziennik/DZIENNIK_2026-08-12_2026-08-12.md](archiwum/dziennik/DZIENNIK_2026-08-12_2026-08-12.md)
> — przeniesione 2026-09-01, suma kontrolna `b4601365eee25163`.

> Wpisy z okresu 2026-08-12 … 2026-08-17 (3 wpisy) są w
> [docs/archiwum/dziennik/DZIENNIK_2026-08-12_2026-08-17.md](archiwum/dziennik/DZIENNIK_2026-08-12_2026-08-17.md)
> — przeniesione 2026-09-01, suma kontrolna `1690be9b08748504`.

> Wpisy z okresu 2026-08-17 … 2026-08-21 (18 wpisów) są w
> [docs/archiwum/dziennik/DZIENNIK_2026-08-17_2026-08-21.md](archiwum/dziennik/DZIENNIK_2026-08-17_2026-08-21.md)
> — przeniesione 2026-09-01, suma kontrolna `74a4d2a5fb9a3390`.

> Wpisy z okresu 2026-09-01 … 2026-09-03 (22 wpisy) są w
> [docs/archiwum/dziennik/DZIENNIK_2026-09-01_2026-09-03.md](archiwum/dziennik/DZIENNIK_2026-09-01_2026-09-03.md)
> — przeniesione 2026-09-04, suma kontrolna `4829effc7c2db525`.

> Wpisy z okresu 2026-09-03 … 2026-09-06 (29 wpisów) są w
> [docs/archiwum/dziennik/DZIENNIK_2026-09-03_2026-09-06.md](archiwum/dziennik/DZIENNIK_2026-09-03_2026-09-06.md)
> — przeniesione 2026-09-14, suma kontrolna `f7e63de9ea130a59`.

> Wpisy z okresu 2026-09-06 … 2026-09-14 (12 wpisów) są w
> [docs/archiwum/dziennik/DZIENNIK_2026-09-06_2026-09-14.md](archiwum/dziennik/DZIENNIK_2026-09-06_2026-09-14.md)
> — przeniesione 2026-09-24, suma kontrolna `6b63318cde49df9c`.

> Wpisy z okresu 2026-09-14 … 2026-10-09 (34 wpisy) są w
> [docs/archiwum/dziennik/DZIENNIK_2026-09-14_2026-10-09.md](archiwum/dziennik/DZIENNIK_2026-09-14_2026-10-09.md)
> — przeniesione 2026-10-11, suma kontrolna `73adf1254df20484`.

> Wpisy z okresu 2026-10-09 … 2026-10-10 (16 wpisów) są w
> [docs/archiwum/dziennik/DZIENNIK_2026-10-09_2026-10-10.md](archiwum/dziennik/DZIENNIK_2026-10-09_2026-10-10.md)
> — przeniesione 2026-10-12, suma kontrolna `e2dd7844fbecc5e2`.

> Wpisy z okresu 2026-10-11 … 2026-10-12 (19 wpisów) są w
> [docs/archiwum/dziennik/DZIENNIK_2026-10-11_2026-10-12.md](archiwum/dziennik/DZIENNIK_2026-10-11_2026-10-12.md)
> — przeniesione 2026-10-13, suma kontrolna `8a4ab2383b54fad2`.

> Wpisy z okresu 2026-10-12 … 2026-10-13 (10 wpisów) są w
> [docs/archiwum/dziennik/DZIENNIK_2026-10-12_2026-10-13.md](archiwum/dziennik/DZIENNIK_2026-10-12_2026-10-13.md)
> — przeniesione 2026-10-14, suma kontrolna `d47379978c69c0fd`.

> Wpisy z okresu 2026-10-13 … 2026-10-14 (13 wpisów) są w
> [docs/archiwum/dziennik/DZIENNIK_2026-10-13_2026-10-14.md](archiwum/dziennik/DZIENNIK_2026-10-13_2026-10-14.md)
> — przeniesione 2026-10-16, suma kontrolna `3e1aeaec82894461`.

> Wpisy z okresu 2026-10-14 … 2026-10-16 (25 wpisów) są w
> [docs/archiwum/dziennik/DZIENNIK_2026-10-14_2026-10-16.md](archiwum/dziennik/DZIENNIK_2026-10-14_2026-10-16.md)
> — przeniesione 2026-10-19, suma kontrolna `7ebe7ef575a4a560`.

> Wpisy z okresu 2026-10-16 … 2026-10-24 (22 wpisy) są w
> [docs/archiwum/dziennik/DZIENNIK_2026-10-16_2026-10-24.md](archiwum/dziennik/DZIENNIK_2026-10-16_2026-10-24.md)
> — przeniesione 2026-10-25, suma kontrolna `0f4971ff45e3db81`.

> Wpisy z okresu 2026-10-24 … 2026-10-26 (24 wpisy) są w
> [docs/archiwum/dziennik/DZIENNIK_2026-10-24_2026-10-26.md](archiwum/dziennik/DZIENNIK_2026-10-24_2026-10-26.md)
> — przeniesione 2026-10-28, suma kontrolna `cd7f843db9423e00`.

> Wpisy z okresu 2026-10-26 … 2026-11-11 (48 wpisów) są w
> [docs/archiwum/dziennik/DZIENNIK_2026-10-26_2026-11-11.md](archiwum/dziennik/DZIENNIK_2026-10-26_2026-11-11.md)
> — przeniesione 2026-11-17, suma kontrolna `464db9377d9d48e1`.

### 2026-11-11 — MODY_OSZCZEDZANIA E2: zakładka „Oszczędności” i opis słowami w `relai-browser`

Autor: RelAI (Opus 5.5) + Lukasz

**Zrobione:**

- `core/panel/savings-view.mjs` (nowy): sumy zakładki w filtrach czat / dziś / wszystko z rekordów
  `savings-ledger.parse()`; kolumna zmierzone = koszt helperów z `helper.in/out` po cenniku modelu
  helpera (każdy rekord swoją wersją cennika), szacowane = `before − after` × cena wejścia modelu
  głównego, bez mnożnika cache; LEFT OUT poza sumą i liczony osobno, koszt helpera rekordu LEFT OUT
  zostaje; brak ceny helpera albo modelu głównego → brak bilansu (R6). Test: fikstura
  `core/panel/tests/fixtures/savings-rejestr.jsonl`, 7 testów.
- Zakładka „Oszczędności” w `relai-panel` (`panel/hooks/pane-savings.tsx`, `TABS`, typ
  `PanelView`, atom `savingsFilter`, `savingsData` w `register.tsx`): zdanie opisu miary, filtry
  (`secondary` z kropką), dwa kafle, bilans, wiersze po modach, LEFT OUT, złe linie, pusty rejestr
  słowami. Testy: `savings.test.ts` (2), `narrow.test.ts` (zakładka z najdłuższymi danymi),
  `pane-v2.test.ts` (sześć zakładek).
- Nagłówek Kalam „Oszczędności modów”: wpis w `HEADINGS` (`core/panel/theme.mjs`) i
  `headings.mjs` z generatora — **poza granicą promptu** (tylko nowe pliki `core/panel/**`),
  dopuszczone decyzją Łukasza („Dopuść w E2”); `sync-panel-core.js` rozniósł obie kopie do
  `progress/`, `cache-keeper/`, `mods/`.
- Tryb `describe` w `relai-browser` (`browser/hooks/describe.ts`, `register.tsx`, `state.ts`):
  `/relai-browser describe [model]` i `shrink` w `$.store`; ukryty subagent
  `relai-browser:describer` (Read, `agent.offer` → ukryty) czyta zapisany zrzut (`[Image: source:
  …]`), ≤ 250 słów; `usage` z kroków subagenta (`turn.step` po `agentId`), odpowiedź z
  `turn.complete`; błąd albo brak odpowiedzi w 90 s (SZACUNEK) → zmniejszanie. Skaner sekretów
  (`guardHelper` + generowany `secret-scan.mjs`) czyta **tekst wyniku narzędzia** — decyzja
  Łukasza (wariant „Skaner tylko na tekście” zamiast lokalnego OCR Windows, który w sondzie
  odczytał klucz z obrazu w 113 ms). `$.model.complete` odpadł: przyjmuje tylko tekst.
- Poprawka po pomiarze: `spawnAlias` — narzędzie Agent przyjmuje w `model` tylko alias rodziny.
- Rekord `describe`: `after` = tokeny opisu × 2 (`HAND_BACK_COPIES`), bo raport subagenta wraca do
  głównej sesji drugi raz (decyzja Łukasza: uczciwy rekord teraz, wyciszenie później).
- Wersji modów nie podbijano (E10).

**Zweryfikowane — jak dokładnie:**

- Testy przed → po: guardrails 33 → 33, process 430 → 430, panel (rdzeń) 247 → 254, mody `mods`
  91, `progress` 51, `cache-keeper` 206 bez zmian, `panel` 217 → 220, `browser` 18 → 28;
  `plugin validate` pięciu modów ✔; `sync-panel-core --check` zgodne (23 pliki, 16 ikon, 5 celów).
- Dowód negatywny (zasada 3): klucz `sk-…` (złożony z kawałków) w tekście obok zrzutu → 0 wywołań
  `agent.spawn`, obraz zmniejszony; bez klucza → dokładnie 1, z aliasem `haiku` i ścieżką pliku.
  Mutacje: wyłączenie wykluczenia LEFT OUT → 5 z 7 testów sumy czerwonych; wyłączony skaner →
  test negatywny czerwony; obie cofnięte.
- Pomiar na żywo ([POMIAR_E2.md](plany/MODY_OSZCZEDZANIA/POMIAR_E2.md)): zakładka „Dziś” 7
  rekordów / 5 303 tokeny = skrypt czytający pliki rejestru (odcięcie 16:17:03; zakładka czyta
  rejestr raz na turę), „Wszystko” w jasnym wyglądzie 12 / 8 295 / helper 9 587 + 1 537 = skrypt;
  filtr zmienia liczby (czat 0 → dziś 7). `describe` na `example.com`: 251 słów, 9,5 s, Haiku
  in 9 587 / out 1 537, obraz nie dotarł do modelu, tekst sześciu języków dosłownie. Bilans tego
  zrzutu ujemny (−$0,0008): helper droższy niż 228 zaoszczędzonych tokenów Opusa. Rekord z
  16:19:51 powstał przed `HAND_BACK_COPIES` (after 412 zamiast 824).
- Zrzuty jasny i ciemny wg DESIGN §12: `docs/zasoby/PANEL_RELAI/zrzuty/MODY_OSZCZEDZANIA_E2_r1_*`.
- `trivy fs --scanners vuln .` → 0 CRITICAL, 42 HIGH (jak po E1); bez nowych zależności npm.
- Bramka pomiaru: `efficient-browser-use@token-saving-mods` (user) i `relai-panel@relai` (user,
  local) wyłączone `claude plugin disable` za zgodą Łukasza, po pomiarze włączone (`true`
  w obu plikach ustawień); kopie `relai-panel-e2` i `relai-browser` w
  `~/.claude/dev-mods/e1e867ea…/` (3,3 MB) skasowane, plik sondy `diag-e2.txt` skasowany.
- Katalog roboczy E2: 516 KB, 14 plików → 0 (skasowany po „tak” Łukasza); `POMIAR.md`
  przeniesiony jako `plany/MODY_OSZCZEDZANIA/POMIAR_E2.md`, dwa zrzuty do
  `zasoby/PANEL_RELAI/zrzuty/`.

**Świadomie odłożone:**

- Wyciszenie drugiej kopii opisu (hand-back) — E3 albo E10 (decyzja Łukasza); do tego czasu
  domyślnym trybem zostaje `shrink`, a `describe` opłaca się tylko przy dużych obrazach z małą
  ilością tekstu.
- Klucz widoczny wyłącznie na obrazie (nie w tekście wyniku) przechodzi do Haiku — znane
  ograniczenie wariantu „skaner na tekście”; powrót do lokalnego OCR to decyzja człowieka.
- `describe` dla wyników Read (obraz bez zapisanego pliku w wyniku) — zmniejszanie.
- `bash-guard` tylko ostrzega przed gołym `cd` (trzecia powtórka, L-0320) — zmiana na blokadę do
  decyzji.
- `zrzut-panelu.ps1 -Press` nie klika filtrów zakładki — narzędzie zrzutów, poza zakresem.

**Do zrobienia przez człowieka:** —

**Ryzyka:** R6 (plan, zawyżone oszczędności) — mitygacja rozszerzona o liczenie obu kopii opisu
i brak bilansu przy braku ceny; poziom bez zmian. C1, C8, C10 bez zmian (sondy na 2.1.321
przeszły). Nowe pułapki → [PULAPKI.md](PULAPKI.md) P-064; lekcje L-0320 … L-0322.

**Uwagi procesowe:** gołe `cd` (L-0320); kopia w dev-mods podłożona pod nazwą zainstalowanego
modu i bez obserwacji — trzy rundy Łukasza (L-0322); `describe` uznany za gotowy po teście
z atrapą, padł na żywo (L-0321). Ten wpis dopisałem heredokiem w powłoce wbrew regule
z `CLAUDE.md` (L-0198: tekst z backtickiem tylko Edit/Write) — `git diff` pokazał same dopiski,
backticki całe; reguła bez zmian, dalsze zmiany wpisu narzędziem Edit.

### 2026-11-11 — MODY_OSZCZEDZANIA E3: `relai-input-router` 0.1.0 — pliki i PDF

Autor: RelAI (Opus 5.5) + Lukasz

**Zrobione:**

- Nowy mod `input-router/` (`relai-input-router` 0.1.0, niewydany): `hooks/route.ts` (próg 2000
  tokenów, przepustki plików procesu i instrukcji przez `isVerbatimFile` oraz plików sekretów po
  nazwie, zakresy < 100 linii, kawałkowanie > 50%, kawałki 120 000 / łącznie 960 000 znaków, linie
  cięte na 2000, routing Bash wyłącznie dla czytników i pomocników, PDF), `hooks/notes.ts` (prompt
  z ostatnią wiadomością człowieka ≤ 12 000 i argumentami ≤ 2000, wynik z nagłówkiem RelAI,
  pamięć notatek: ścieżka + mtime + rozmiar + skrót prośby, nazwy kopii z daty i skrótu, retencja
  14 dni, rekord rejestru, komenda), `hooks/gate.ts`, `hooks/register.tsx` (cały kod z `$`), typy
  stanu, `plugin.json`, `hooks.json`. Haiku przez `$.model.complete` (`claude-haiku-5-5` z `$.store`,
  effort `low`, 180 s, ponowienie aliasem `haiku` przy `api-error`) po `guardHelper` + skanerze
  sekretów; awaria → zwykły wynik i powód w `~/.claude/relai/oszczednosci/input-router/ostatni-blad.txt`.
- PDF > 5 stron przez Poppler; `pdfinfo` brak na natywnym PATH (FAKT 2026-11-11), więc liczba
  stron z `\f` w wyjściu `pdftotext`.
- `/relai-input-router` (stats, full, off file, on file, model); bliźniak BenAI `input-router` →
  mod śpi z jednym komunikatem (Aneks A).
- Cel `input-router` w `core/tools/sync-panel-core.js` (6 celów), wpisy w
  `.claude-plugin/marketplace.json` i `core/tools/release-map.json` (`mod-input-router`).
- Po recenzji subagenta `code-reviewer` (3×HIGH, MEDIUM, LOW), wszystkie naprawione z testami:
  argumenty Bash, które powłoka może zmienić (przekierowania, `$( )`, glob, backslash, `-Path:x`,
  `--file=x`), przepuszczają polecenie (fail closed); plik > 3,9 MB nie dostaje „pełnej kopii” z głowy
  i ogona — notatki wskazują sam plik i mówią, że środek nie był czytany; dowiązanie do pliku
  chronionego chronione po `realPath`; aliasy Windows (`CLAUDE.md.`, `::$DATA`, nazwy 8.3).
- Po pomiarze: wyjście Bash zapisane przez silnik do pliku (`persistedOutputPath`) przechodzi bez
  notatek (P-065).

**Zweryfikowane — jak dokładnie:**

- Testy przed → po: guardrails 33 → 33, process 430 → 430, panel (rdzeń) 254 → 254, mody `mods` 91,
  `panel` 220, `progress` 51, `cache-keeper` 206, `browser` 28 bez zmian, `input-router` 0 → 47;
  `plugin validate input-router` ✔, marketplace ✔ (te same dwa ostrzeżenia co przed etapem);
  `sync-panel-core --check` zgodne (23 pliki, 16 ikon, 6 celów).
- Dowód negatywny (zasada 3): `docs/DZIENNIK.md`, `PROMPT_ETAP_3.md`, `STATUS.md`,
  `.claude/relai/**`, `CLAUDE.md`, `SKILL.md`, `.env.local` → 0 wywołań Haiku i treść bez zmian;
  duży plik zwykły → 1. Mutacja `fileGuard` (przepustka wyłączona) → 10 z 42 testów czerwonych,
  cofnięta → 42/42. Skaner: duży plik z kluczem `sk-…` (złożonym z kawałków) → 0 wywołań, dosłownie;
  bez klucza → 1.
- Pomiar na żywo ([POMIAR_E3.md](plany/MODY_OSZCZEDZANIA/POMIAR_E3.md)): `small.log` 2525 → 661
  tokenów (Haiku in 5 948 / out 1 418, 7,8 s), drugi odczyt z pamięci bez Haiku; `umowa.pdf`
  8 stron 9718 → 551; `cat` z prośbą Łukasza → notatki odpowiadające na nią; `PROMPT_ETAP_3.md`
  i plik pod `.claude/relai/` dosłownie. Zakładka (wariant „a” Łukasza): `savingsView` = surowy
  rejestr co do tokena — 5 rekordów, 21 748 tokenów, Haiku 4 × in 34 900 / out 5 608 (z jednym
  rekordem zawyżonym sprzed poprawki `persistedOutputPath`).
- `trivy fs --scanners vuln .` → 0 CRITICAL, 42 HIGH (jak po E2); mod bez `package.json`;
  `git grep --untracked` po wzorcu klucza w `input-router/` → 0 (kontrola: kawałek `k-ant-api03`
  w teście widoczny).
- Bramka pomiaru: `input-router@token-saving-mods` (user) wyłączony za zgodą Łukasza, w sesji
  dopiero po `/reload-plugins`; po pomiarze włączony (`true`). Artefakty spoza katalogu:
  kopia `relai-input-router` w `~/.claude/dev-mods/6defc1f3…/` skasowana; kopie z pomiaru
  w `~/.claude/relai/oszczednosci/input-router/` (4 notatki, 4 pełne treści, dane testowe)
  skasowane; materiał w scratchpadzie sesji (tymczasowy).
- Katalog roboczy E3: 4 pliki, 140 655 B → 0 (skasowany po „tak” Łukasza).

**Świadomie odłożone:**

- Cięcie linii 2000 znaków w PDF: `pdftotext` skleja wiersze strony, końcówki klauzul nie
  docierają do Haiku — `-layout` albo zawijanie do decyzji w E10 (pomiar).
- Notatki z pełnego wyjścia zapisanego przez silnik (`persistedOutputPath`) zamiast przepuszczania
  — dziś przepuszczane, bo nie oszczędzają tokenów.
- Kasowanie przeterminowanych kopii: `expiredCopies` wylicza, kasuje mechanizm artefaktów
  roboczych (jak rejestr); podpięcie do `clean-work.js` — E10.
- Konektory MCP i panel przekazań — E4 (plan); wyciszenie hand-backu `describe` — E10.

**Do zrobienia przez człowieka:** —

**Ryzyka:** R6 (zawyżone oszczędności) — nowy przypadek: wyjście Bash zapisane przez silnik;
mitygacja w kodzie i teście, poziom bez zmian. R8 (treść jako instrukcja) — prompt Haiku mówi, że
tekst to dane. C1, C10 bez zmian. Nowa pułapka → [PULAPKI.md](PULAPKI.md) P-065; lekcje L-0323,
L-0324.

**Uwagi procesowe:** materiał pomiaru położony w katalogu roboczym pod `.claude/relai/`, który mod
słusznie przepuszcza jako plik procesu — pierwszy odczyt nie mierzył notatek (L-0323); log
pomiarowy wygenerowany przez `node -e` z `\n` wbrew zasadzie 5 — wynik sprawdzony (1500 linii),
dalsze skrypty narzędziem Write (L-0324).

### 2026-11-11 — MODY_OSZCZEDZANIA E4: konektory MCP i panel przekazań w `relai-input-router`

Autor: RelAI (Opus 5.5) + Lukasz

**Zrobione:**

- Sonda kształtu wyniku MCP przed kodem (mod `relai-e4-sonda` w dev-mods, sześć konektorów, dwa
  przebiegi): `ran.result` to tablica bloków, nie `McpToolResult` z typów; bez `server` w `e`
  ([POMIAR_E4.md](plany/MODY_OSZCZEDZANIA/POMIAR_E4.md), P-066).
- `input-router/hooks/connectors.ts` (czysta logika): < 16 000 znaków dosłownie; JSON bez pustych
  pól ≤ 8000 → bez Haiku (`trim`); wartości tekstowe cięte do 1200, gdy cięcie zabiera ≤ 20% i wynik
  mieści się w 8000 → bez Haiku (`cut`); inaczej Haiku na widoku po obcięciu pustych pól, kawałki
  128 000 (najwyżej 6, długa linia dzielona, prompt ≤ 150 000); lista nietykanych ze specyfikacji
  + konektory RelAI + (decyzja Łukasza po recenzji) „mods” czytane jako narzędzia modów i pluginów:
  serwery `plugin_*` i nazwy z `enabledPlugins`; liczba całkowita ≥ 16 cyfr → bez parsowania JSON.
- `register.tsx`: hook `tool.call` z dopasowaniem `/^mcp__/` przez `handOff` (pamięć, skaner,
  rekord, kopia pełnej treści `copyText`), wynik jako jeden blok tekstu; sekret w JSON-ie
  obcinanym lokalnie → wynik dosłowny i brak kopii; `/relai-input-router off|on connector` i `pane`.
- Panel przekazań (`pane.ts` czysty + rysunek w `register.tsx`): karta na przekazanie (stan
  słowem i znakiem, narzędzie, ścieżka, tokeny przed → po, koszt Haiku z cennika projektu),
  przyciski „Notes” i „Full result” (treść w miejscu, „Copy path”), przełączniki „Next read whole”,
  „Files”, „Connectors”; poniżej 144 kolumn przyciski pod słowami. Rdzeń `pricing.mjs` (i jego
  importy) dociągnięty do `input-router/hooks/core` przez `sync-panel-core` (bez zmiany skryptu).
- Typy stanu (`at`, `copy`, `notes`, `helperIn/out`, `shown`), opis w `plugin.json` bez zmiany wersji.
- Recenzja `typescript-reviewer` (1 CRITICAL, 2 HIGH, 6 MEDIUM, 3 LOW): CRITICAL rozstrzygnięty
  przez Łukasza („mods” = narzędzia modów), oba HIGH naprawione z testami (duże liczby; notatki
  i kopia na tym samym widoku), MEDIUM — skaner przed kopią lokalną naprawiony; `args` (sonda: `e`
  ma tylko argumenty), zgoda dla ścieżki lokalnej (zgoda dotyczy modu w projekcie) i wspólne `full`
  odrzucone z uzasadnieniem; `isError` bez pomiaru — zostaje gałąź z typów; LOW: `__proto__`,
  pusty zakres linii luki, klucze kart po czasie — naprawione.
- Po pomiarze: zdanie „Read small ranges of …” dla konektora wskazuje kopię, nie nazwę narzędzia.

**Zweryfikowane — jak dokładnie:**

- Testy przed → po: guardrails 33, process 430, panel (rdzeń) 254, `mods` 91, `panel` 220,
  `progress` 51, `cache-keeper` 206, `browser` 28 bez zmian; `input-router` 47 → 79;
  `plugin validate input-router` ✔; `sync-panel-core --check` zgodne (23 pliki, 16 ikon, 6 celów).
- Dowód negatywny (zasada 3): nietykane (`Claude_Browser`, `ccd_session`, `relai_panel`) z wynikiem
  ~40 tys. znaków → 0 wywołań Haiku, wynik identyczny, brak rekordu; mutacja listy (bez
  `claude_browser`) → 3 testy czerwone, mutacja reguły `ccd_` → 2 czerwone; cofnięte → zielono.
- Skaner: duży wynik konektora z kluczem `sk-…` (z kawałków) → 0 wywołań, dosłownie; bez klucza → 1.
- Pomiar na żywo bez człowieka: `guide` 35 833 zn. → notatki 8 959 → 1 900 tokenów (Haiku 14 493 /
  4 296, 19,3 s), drugi raz z pamięci; konektor mały i nietykany dosłownie; `savingsView` = surowy
  rejestr co do tokena (2 rekordy, 14 118 tokenów, $0,0036 Haiku).
- `trivy fs --scanners vuln .` → 0 CRITICAL, 42 HIGH (jak po E3); brak nowych zależności npm;
  `git grep --untracked` po wzorcu klucza w `input-router/` i planie → 0.
- Bramka pomiaru: BenAI `input-router@token-saving-mods` wyłączony za zgodą Łukasza i włączony po
  pomiarze; `/reload-plugins` nie zrobiono (Łukasz poza komputerem). Artefakty spoza katalogu:
  `relai-e4-sonda` i kopia `relai-input-router` w `~/.claude/dev-mods/3ff5d516…/` skasowane; kopia
  pełnej treści i notatki z pomiaru w `~/.claude/relai/oszczednosci/input-router/` (po 1 pliku)
  zostają do retencji 14 dni; pliki sondy w scratchpadzie sesji (tymczasowe).
- Katalog roboczy E4: 1 plik (`suma.mjs`), 4 KB → 0 — skasowany na polecenie „dokończ sam”.

**Niezaliczone:** punkt Weryfikacji „karta panelu kliknięta przez człowieka (notatki, pełny wynik,
`full`)” — panel otwiera komenda wpisana przez człowieka, a przyciski desktopu klika człowiek
(L-0289); sprawdzone tylko w `plugin test` (montaż, `press`). Ścieżka `trim`/`cut` bez dużego
JSON-a na żywo — tylko testy. Łukasz zamknął E4 mimo to („Zamknij E4 bez tego”); punkt w promptcie
zostaje pusty z adnotacją, sprawdzenie na żywo przechodzi do pomiaru E10.

**Świadomie odłożone:**

- Rozpoznanie wyniku błędu konektora na żywo (`isError` nie wystąpił w sondzie) — przy pomiarze E10.
- Jedno `full` dla plików i konektorów — zgodnie ze specyfikacją („następny duży odczyt”).
- Kliknięcie karty panelu przekazań przez człowieka i ścieżka `trim`/`cut` na żywo — do pomiaru
  E10 (decyzja Łukasza przy zamknięciu E4).

**Do zrobienia przez człowieka:** — (kliknięcie karty — ROZSTRZYGNIĘTE 2026-11-11: przeniesione do
E10 decyzją Łukasza)

**Ryzyka:** R6 (zawyżone oszczędności) — „przed” liczone z pełnego wyniku, nie z widoku po
obcięciu; poziom bez zmian. R8 (treść jako instrukcja) — notatki z dokumentu-instrukcji (`guide`
Docs) zastępują instrukcję streszczeniem: konektor zwykły wg specyfikacji, obserwować w E10. C1,
C10 bez zmian. Pułapka P-066, lekcje L-0325, L-0326.

**Uwagi procesowe:** sześć pierwszych poleceń z `cd <repo> &&` (L-0325); zdublowana nazwa funkcji
kosztowała trzy próby diagnozy (L-0326).

### 2026-11-12 — MODY_OSZCZEDZANIA E5: Model Router (`relai-model-router` 0.1.0) i Aneks B

Autor: RelAI (Opus 5.5) + Lukasz

**Zrobione:**

- Sonda przed kodem (mod `relai-e5-sonda` w dev-mods, pięć przebiegów): kształt wejścia
  `agent.spawn` (model jawny = `e.model`, fork `fork: true`, wznowienie `resume.agentId` z pełnym
  identyfikatorem w `model`), `next(e).model` i `turn.step.model` mówią o faktycznym modelu,
  przepisanie modelu przez hook działa na żywo; sędzia `$.model.complete` haiku 721 ms, czysty JSON
  ([POMIAR_E5.md](plany/MODY_OSZCZEDZANIA/POMIAR_E5.md), P-067).
- `model-router/` 0.1.0 (niewydany): `judge.ts` (prompt sędziego, zadanie ≤ 12 000 znaków,
  `</task>` rozbrojone, walidacja JSON, reguły 0,6 / 0,3 / `risky` > 0,7, poziomy z listy modeli),
  `gate.ts`, `pane.ts`, `register.tsx` (hook `agent.spawn` pomijający fork, wznowienie i spawny
  modów; bramka jak E3; skaner przed sędzią; awaria → model bez zmian i powód w
  `~/.claude/relai/oszczednosci/model-router/ostatni-blad.txt`; karta modelu jawnego; wybór sesji;
  rekord z sędzią jako `helper` i zużyciem subagenta po `turn.complete`), panel i komenda
  `/relai-model-router` (stats, on, off, pane, mine, suggestion, session, ask). Siódmy cel
  `sync-panel-core`, wpisy w `marketplace.json` i `release-map.json`.
- Recenzja `typescript-reviewer` (1 HIGH, 8 MEDIUM, 6 LOW): HIGH (zużycie subagenta przed
  rozwiązaniem `next`) i trzy MEDIUM naprawione z testem — rekord po `next`, karty z równoległych
  spawnów kolejno (test złapał, że zapis `$.state` nie jest widoczny dla równoległego hooka —
  wybór sesji trzymany też w zmiennej modułu), koszt sędziego przy nieudanym spawnie.
- Pomiar na żywo ujawnił błąd modelu problemu: `env.CLAUDE_CODE_SUBAGENT_MODEL` (Sonnet)
  w `~/.claude/settings.json` — subagent bez modelu startuje na nim, nie na modelu rodzica, więc
  zadanie ryzykowne poszło na Sonnet. Poprawka: baza = domyślny z ustawień, poziom przypinany.
- **Aneks B** (Łukasz w trakcie pomiaru): domyślny z ustawień chroniony kartą jak model jawny —
  „Suggestion / Subagent default / Session model / Always suggestion”, „zawsze …” z panelu
  ([ANEKS_B_DOMYSLNY_SUBAGENTA.md](plany/MODY_OSZCZEDZANIA/ANEKS_B_DOMYSLNY_SUBAGENTA.md)).

**Zweryfikowane — jak dokładnie:**

- Testy przed → po: guardrails 33, process 430, panel (rdzeń) 254, `mods` 91, `panel` 220,
  `progress` 51, `cache-keeper` 206, `browser` 28, `input-router` 79 bez zmian; `model-router`
  0 → 58; `plugin validate model-router` ✔; `sync-panel-core --check` zgodne (23 pliki, 16 ikon,
  7 celów).
- Dowód negatywny (zasada 3): fork, wznowienie, główny czat, bliźniak, brak zgody → 0 wywołań
  sędziego i model bez zmian; 12 mutacji na kopii (próg `risky` > i ≥, reguła usunięta, 0,8; próg
  0,6 → 0,5 i ≥ → >; model jawny bez karty; fork i wznowienie niepomijane; bez skanera; domyślny
  bez ochrony; baza z rodzica; bez przypięcia) — każda czerwieni testy.
- Skaner: zadanie z kluczem złożonym z kawałków → 0 wywołań, bez klucza → 1. Awaria (API, limit,
  nie-JSON, poziom spoza listy, wyjątek) → model bez zmian, powód w pliku.
- Na żywo (Łukasz przy komputerze, BenAI `model-router` wyłączony, `/reload-plugins`): A proste →
  Haiku; B ryzykowne → Sonnet ✗, po poprawce B2 → Opus; C jawny `sonnet` → karta → „Mine” →
  Sonnet; D po Aneksie B → karta domyślnego → „Subagent default” → Sonnet (`turn.step.model`).
  Rejestr vs `savingsView` („ten czat”) zgodne co do tokena: 5 rekordów, sędzia 1 974 / 225,
  $0,00031.
- `trivy fs --scanners vuln .` → 0 CRITICAL, 42 HIGH (jak po E4); brak nowych zależności npm;
  `git grep --untracked` po wzorcu klucza → 0 (kontrola pozytywna na pliku z kluczem → 1).
- Katalog roboczy E5: przed 1 plik (`suma.mjs`, 2 012 B), po 0 — skasowany po „tak”. Poza
  katalogiem, skasowane po „tak”: `~/.claude/dev-mods/fe85abbe…/relai-e5-sonda` (1,06 MB) i
  `relai-model-router` (1,23 MB), scratchpad `e5-sonda/`, `mutate.mjs`, `fix-test.mjs` (10 KB).
  W `work/MODY_OSZCZEDZANIA/` został `E1/` sprzed etapu — nie ruszany.

**Świadomie odłożone:**

- Wycena różnicy modeli (te same tokeny subagenta na dwóch modelach) w zakładce „Oszczędności” —
  `core/panel/savings-view.mjs` poza granicą E5; rekord niesie `from`/`to` i zużycie subagenta;
  do E10 (decyzja Łukasza).
- Ze recenzji: zewnętrzny limit czasu sędziego (polegamy na `timeoutMs` silnika, typy: „resolves
  aborted”), test spawnu z innego modu (`next.origin` z typów, nie z sondy), bufor `parseVerdict`
  dla prozy z klamrami, cichy brak decyzji przy modelu spoza listy.
- `hasHuman` w zmiennej modułu zeruje się przy przeładowaniu kopii (pomiar D) — do przeglądu w E10.
- Model z definicji agenta (frontmatter `model:`) nie jest widoczny w `agent.spawn` — baza wtedy
  z ustawień albo rodzica; do E10.

**Do zrobienia przez człowieka:** — (bramka pomiaru i kliknięcie kart — ROZSTRZYGNIĘTE 2026-11-12:
Łukasz zrobił `/reload-plugins` i kliknął obie karty)

**Ryzyka:** R4 (router zepchnie trudne zadanie) — zmaterializowało się na żywo (B) i zostało
naprawione przypięciem poziomu; poziom bez zmian. R5 — sędzia 1,3–1,9 s na żywo. C1, C10 bez
zmian. Pułapka P-067, lekcje L-0327, L-0328.

**Uwagi procesowe:** heredok z `\n` i `sed -i` na pliku typów mimo L-0324 i L-0276, potem
`node -e` z backslashem do odczytu (L-0327). Walidator adapterów (`validate-adapters.js`, CI) był
czerwony już na HEAD: opisy `relai-browser` (E2) i `relai-input-router` (E4) w `marketplace.json`
inne niż w ich `plugin.json`; wpis `relai-model-router` wyrównany w E5, dwa pozostałe — osobnym
commitem `fix` po commicie E5 (decyzja Łukasza: „Napraw teraz, osobnym commitem”).

### 2026-11-12 — MODY_OSZCZEDZANIA E6: karta załogi w `/relai-crew` (`relai-model-router`)

Autor: RelAI (Opus 5.5) + Lukasz

**Zrobione:**

- Sonda drogi orkiestrator → mod przed kodem (mod `relai-e6-sonda` w dev-mods, dwa przebiegi):
  narzędzie zarejestrowane przez mod (`$.tool.register`) model główny woła w trybie auto bez odmowy
  klasyfikatora; `$.ui.ask` to 2–4 przyciski; `$.tool.call` narzędzia `AskUserQuestion` z modu —
  odmowa gospodarza; własne czekanie modu w hooku `tool.call` przekracza budżet 10 s, wywołanie `$`
  w toku nie. Kształt karty: panel z wyborem na wiersz + jedna `$.ui.ask` zamykająca
  ([POMIAR_E6.md](plany/MODY_OSZCZEDZANIA/POMIAR_E6.md), P-068).
- `model-router/hooks/crew.ts` (nowy, czysta logika): wejście orkiestratora (do 12 zadań, zadanie
  cięte jak u sędziego), wiersze karty (model z wywiadu albo domyślny z ustawień chroniony, Aneks B;
  bez niczyjego wyboru poziom sędziego od razu), „przyjmij wszystkie” / „mój dla wszystkich” /
  „model sesji”, znacznik `[relai-crew <run>/<id>]` tylko jako pierwsza linia promptu, decyzje
  trzymane całymi przebiegami, odpowiedź z modelem z wywiadu dosłownie, gdy nic się nie zmieniło.
- `register.tsx`: narzędzie `crew_models` (za `ToolSearch`), sędzia na każde zadanie (skaner przed
  sędzią, trzy naraz), karta załogi (panel „RelAI crew models” + `$.ui.ask`), druga karta załogi
  w trakcie pierwszej odmówiona od razu; `agent.spawn` członka ze znacznikiem i modelem z odpowiedzi
  albo z wywiadu → model z karty, bez sędziego i bez drugiej karty (przy włączonym routerze);
  decyzje także w `$.state` (przeżywają przeładowanie); rekord na zadanie (`part: crew-<id>`)
  z zużyciem członka po `turn.complete`. `routeRecord` dostał `part`, klucz kart panelu E5 — indeks.
- `adapters/claude-code/commands/relai-crew.md`: krok 5a (narzędzie raz po „zaczynamy”, znacznik
  przed preambułą roli, 12 zadań na kartę, mod nieobecny albo uśpiony → krok pominięty jednym
  zdaniem); skill Codeksa wygenerowany ponownie (walidator). Opis w `plugin.json` i marketplace bez
  zmiany wersji.
- Rozjazd panelu na żywo (Łukasz: „wszystko jest wertykalnie… literki są pod sobą”): w wąskim
  panelu wiersz w kolumnie, pudełko słów `width={0}` + `flexGrow` → szerokość zero. Poprawka:
  `width={0}` tylko obok przycisku, próg panelu załogi 48 kolumn (DESIGN.md, 6), ten sam wzorzec
  w panelu E5 tego modu; test szerokości przy 40/47/48/160 kolumnach.
- Przegląd `typescript-reviewer` (Block: 3 HIGH, 4 MEDIUM, 6 LOW) — wszystkie naprawione z testem:
  znacznik w dowolnym miejscu i nadpisanie innego jawnego modelu (H), odpowiedź zamieniała
  `opus[1m]`, pełny identyfikator i model spoza listy na alias albo `null` (H), nieudany zapis
  `$.state` po karcie gubił odpowiedź człowieka (H); kolejka kart przekraczająca budżet, stały
  token przebiegu, limit decyzji ucinający przebieg, migawka stanu nadpisująca równoległy zapis (M);
  router wyłączony a przepinanie, utrata wyboru z panelu bez słowa, zadanie bez limitu, tytuł
  z sekretem na karcie, dwie luki w kroku 5a (L).

**Zweryfikowane — jak dokładnie:**

- Testy przed → po: guardrails 33, process 430, panel (rdzeń) 254, adaptery Codex 28 / Cursor 10,
  `mods` 91, `panel` 220, `progress` 51, `cache-keeper` 206, `browser` 28, `input-router` 79 bez
  zmian; `model-router` 58 → 102; `plugin validate model-router` ✔; walidator adapterów ✔
  (ostrzeżenie o rozmiarze `security-audit` sprzed etapu); `sync-panel-core --check` zgodne
  (23 pliki, 16 ikon, 7 celów).
- Dowód negatywny (zasada 3): członek rozstrzygnięty → 0 kart i 0 sędziego, model z karty; członek
  bez znacznika, ze znacznikiem nie w pierwszej linii albo z innym modelem → droga E5 (karta);
  mod uśpiony (bliźniak) → `asleep`, 0 sędziego, spawn jak przed E6; router wyłączony → model
  podany. 18 mutacji (znacznik nieznaleziony / poza linią 1, decyzja bez przebiegu, każdy model jako
  członek, alias zamiast modelu z wywiadu, token bez numeru, limit bez cięcia, tytuł sekretu,
  „przyjmij wszystkie” jako no-op / na wszystkich wierszach / jako „mój”, gałąź członka pominięta,
  przełącznik pominięty, model z karty niezastosowany, panel `width={0}`, decyzje nieodtworzone po
  przeładowaniu, druga karta nieodmówiona) — 18 zabitych.
- Skaner: zadanie z kluczem złożonym z kawałków → wiersz bez sugestii, 0 wywołań sędziego dla
  niego, model z wywiadu bez zmian, tytuł nie trafia na kartę.
- Na żywo (Łukasz przy komputerze, BenAI `model-router` wyłączony, `/reload-plugins`): przebieg A —
  rozjazd panelu, karta bez przycisku → „mine kept”; przebieg B po poprawce panelu — Łukasz wybrał
  w panelu, „Start with the picks above” → a, b, c na Haiku; trzech członków w jednej wiadomości,
  `turn.step.model` = `claude-haiku-5-5` we wszystkich 7 krokach, w rejestrze tylko `part: crew-*`
  (0 rekordów `part: 0` — sędzia ani karta przy członkach nie ruszyły). Rejestr vs `savingsView`
  („ten czat”) zgodne co do tokena: 6 rekordów, sędzia 2 470 / 270, 6 wywołań. **Pomiar szedł na
  kodzie sprzed poprawek z przeglądu**; mierzona ścieżka (znacznik w linii 1, model z odpowiedzi)
  zachowuje się po nich tak samo, zmienione gałęzie pokrywają testy i mutacje.
- `trivy fs --scanners vuln .` → 0 CRITICAL, 42 HIGH (jak po E5, trafienia w fixturach evals
  i katalogu PANEL_CODEX); brak nowych zależności npm; `git grep --untracked` po wzorcu klucza
  w 14 zmienionych plikach → 0 (kontrola pozytywna → 1).
- Katalog roboczy E6: przed 3 pliki (`klucz.sh`, `suma.mjs`, `trivy-licz.mjs`, 3 135 B), po 0 —
  skasowany po „tak”. Poza katalogiem, skasowane: `~/.claude/dev-mods/637357ee…/relai-e6-sonda`
  i `relai-model-router`, scratchpad `e6/`. W `work/MODY_OSZCZEDZANIA/` został `E1/` sprzed etapu.

**Świadomie odłożone:**

- Ten sam błąd układu w `relai-input-router` (`register.tsx:479`, `width={0}` w kolumnie) — poza
  granicą E6; **do E9** (decyzja Łukasza).
- Ponowny pomiar na żywo po poprawkach z przeglądu — w pomiarze wszystkich modów w E10.
- Wycena różnicy modeli członków załogi w zakładce — razem z E5, do E10.

**Do zrobienia przez człowieka:** — (bramka pomiaru i kliknięcie karty załogi — ROZSTRZYGNIĘTE
2026-11-12: Łukasz zrobił `/reload-plugins`, przestawił wiersze w panelu i zamknął kartę)

**Ryzyka:** R4 bez zmian (wybór załogi zawsze człowieka albo jego „zawsze …”). C1 — nowa
powierzchnia silnika (narzędzie modu, panel, budżet hooka), zmierzona sondą (P-068). Członek załogi
sam spróbował `hand_off_to_session` — klasyfikator odmówił; zachowanie modelu członka, nie modu.

**Uwagi procesowe:** pierwsze trzy polecenia Bash sesji z `cd <repo> &&` mimo L-0325 (L-0329).
Pomiar na żywo przed przeglądem kodu — przegląd zmienił kod po pomiarze (L-0330). Panel przeszedł
testy (tekst znaleziony), a rozjechał się na żywo — testy nie sprawdzały układu (L-0331).

### 2026-11-12 — MODY_OSZCZEDZANIA: Aneks C — E7–E10 wykonuje Codex, Claude tylko bramka

Autor: RelAI (Opus 5.5) + Lukasz

**Zrobione:**

- Łukasz po E6: limit planu Team nie starcza na etapy w Opusie — kolejne etapy ma robić Codex
  (gpt-6.1 sol albo terra), Claude tylko weryfikuje i robi minimum kroków. Wywiad (cztery
  pytania, wszystkie rekomendacje przyjęte): wykonawca `gpt-6.1-terra`, poprawki i przegląd
  `gpt-6.1-sol`; sondy i pomiary na żywo E7–E9 przeniesione do E10; dokumenty rytuału pisze Codex,
  Claude sprawdza; weryfikacja Claude = testy, walidatory, diff, przegląd przez Sol
  (`crew.js review`), bez subagenta Claude.
- [ANEKS_C_WYKONANIE_CODEX.md](plany/MODY_OSZCZEDZANIA/ANEKS_C_WYKONANIE_CODEX.md) (wzór: Aneks A
  planu OPTYMALIZACJA_PO_AUDYCIE), linia metryczna i dziennik wdrożenia `STATUS.md`,
  `PROMPT_ETAP_7.md` dostosowany (kontrola modelu, zakres, weryfikacja, rytuał), linia „Aktywny
  plan” w `CLAUDE.md`.

**Zweryfikowane — jak dokładnie:**

- `~/.codex/config.toml`: `model_reasoning_effort = "high"` — terra i sol z `-m` dostaną `high`
  (pamięć „Effort Codeksa wg modelu”); `crew.js run` nie przekazuje effortu.
- `grep` w `PROMPT_ETAP_7.md`: brak resztek Opusa, `typescript-reviewer`, `POMIAR_E7`, dev-mods.

**Świadomie odłożone:**

- Sonda nadpisania `effort` w `turn.step` (SONDY.md §4: efekt niewidoczny z modu) — do E10; ryzyko
  AC1 wysokie: `relai-effort` może zostać zbudowany na mechanizmie, który nie działa.

**Do zrobienia przez człowieka:** —

**Ryzyka:** nowe AC1–AC6 w aneksie (AC1, AC2, AC3 wysokie).

### 2026-11-12 — MODY_OSZCZEDZANIA E7: kod do bramki Claude

Autor: RelAI (gpt-6.1-terra w Codeksie) + Lukasz

**Zrobione:**

- `effort/` 0.1.0: sędzia, karta, auto, ochrona wskazania etapu, bramki, rejestr i panel;
  wpisy marketplace i release-map, ósmy cel synchronizacji, prompt sędziego w rejestrze artefaktów.
- Powstał `PROMPT_ETAP_8.md`; E8 nie startuje przed bramką E7. Lekcja L-0334: prawdziwe zawinięcie
  wskazania effort w prompcie i mutacja skutku, nie samego licznika wywołań.

**Zweryfikowane — jak dokładnie:**

- `claude plugin test --file … effort`: 13/13 testów; `claude plugin validate effort` przechodzi
  z ostrzeżeniem o braku ikony; `sync-panel-core --check` zgodne, 8 celów.
- Osiem mutacji po kolei przez edycję i test pojedynczego pliku: 8/8 zabitych. R9: po usunięciu
  ochrony wynik `turn.step` zmienił się z oczekiwanego `high` na `low`; po odtworzeniu kodu zielono.
  Skrypt powtórki `mutacje.cjs` w katalogu E7; jego podproces blokuje `EPERM` w tym sandboxie.
- Wszystkie testy siedmiu wcześniejszych modów pojedynczymi plikami: mods 91, panel 220, progress
  51, cache-keeper 206, browser 28, input-router 79, model-router 102; walidator adapterów zielony.
  Trivy: 0 CRITICAL, 42 HIGH. Pełne zestawy Node natrafiły na `spawnSync … EPERM` i wymagają
  bramki poza sandboxem. Testy bramek i rejestru rdzenia: 17/17.

**Świadomie odłożone:**

- Przegląd Sol i pełne zestawy — bramka Claude; sonda i pomiar karty, auto, promptu etapu, czasu
  sędziego oraz rejestru względem `savingsView` — E10 (Aneks C). Typów silnika w podanej ścieżce
  `model-router/.claude-plugin/types/` ani skilla `plugin-authoring` nie znaleziono; weryfikator
  potwierdza nazwy hooków, nie ich zachowanie na żywo.
- Katalog E7: 11 plików, 60 897 B przed przekazaniem; nie kasowano. `clean-work.js raport`
  utworzył poza katalogiem E7 `.claude/relai/clean-raport.json` — pozostawiono, poza zakresem
  edycji. Przerwane testy pozostawiły w katalogu systemowym TEMP `relai-e7-validator-1RA5OS`
  (877 583 275 B) oraz `relai-esm-7x2UBo` i `relai-esm-knWBxF` (po 11 114 B); nie usuwano.

**Do zrobienia przez człowieka:** —

**Ryzyka:** R5 planu — czas sędziego nadal niezmierzony, limit 20 s i pomiar w E10; R9 — ochrona
testowana i mutant zabity, ale efekt silnika wymaga E10; AC1 — wysokie, efekt nadpisania nadal
niepotwierdzony na żywo. C1 — wysokie, API early access nadal wymaga bramki i pomiaru.

**Przegląd i poprawki Sol — 2026-11-12, Aneks C, krok 6c:**

- Przegląd BLOCK: 3 HIGH, 6 MEDIUM, 3 LOW; poprawiono 12/12 znalezisk. HIGH: wyłączenie
  unieważnia sędziego i kartę; decyzja związana z turą, czyszczona po końcu i przed komendą;
  osobne poziomy bazowy i zastosowany, sekwencja `low → keep` zachowuje `low`. Sześć regresji
  HIGH najpierw czerwonych z asercji, po poprawkach zielonych.
- R9 obejmuje dosłowne linie promptów E1/E5/E7, zawinięcia i pogrubienie; koszt sędziego
  zapisany także dla błędnego werdyktu. Nieznany katalog użytkownika usypia mod; odmowa kończy
  dodatkowe odczyty; bliźniak aktualizuje status i daje jeden komunikat na sesję. Wszystkie
  pola sędziego są danymi, poprzednia odpowiedź ma osobną granicę (prompt sędziego v2).
- Effort zapisuje do `<data>-<sesja>.relai-effort.jsonl`: osobny plik producenta usuwa wyścig
  z routerem, istniejący czytnik i retencja obsługują sufiks, stare pliki pozostają czytelne.
  Kolejka zmienia dzień UTC po opróżnieniu poprzedniej. Testy błędów sprawdzają dokładny plik,
  treść i brak innych zapisów. `core/` ani `effort/hooks/core/` nie zmieniano.
- Testy pojedynczych plików `claude plugin test --file effort/hooks/<plik> effort`:
  register 24/24, judge 6/6, ledger 3/3 — **33/33** (wcześniej 13). Testy rdzenia
  `node --test --test-isolation=none core/panel/tests/savings-gates.test.js core/panel/tests/savings-ledger.test.js`:
  **17/17**. `claude plugin validate effort` zielony (zastany brak ikony), synchronizacja 8 celów
  zgodna; 3 fixtury zgodne ze źródłami, skaner z kontrolą pozytywną: 8 plików bez sekretów.
- `mutacje.cjs` zaktualizowany: 11/11 kotwic zgodnych; pełne uruchomienie zatrzymuje
  `spawnSync claude.exe EPERM` przed mutowaniem. Ręcznie zabite 2/2 mutacje: R9 (efekt
  `high → low`) i zapis błędu do ustawień zamiast `ostatni-blad.txt`; po odtworzeniu zielono.
  Pełną powtórkę oraz bramkę wykonuje Claude, pomiar pozostaje w E10. Katalogu E7 nie kasowano;
  doszedł roboczy `review-check.cjs`. Bez commita, pushu i przełączania pluginów.
- Przekazanie Claude poza zakresem zapisu tej poprawki: zsynchronizować `docs/ARTEFAKTY.md`
  z v2 promptu sędziego (odgrodzenie wszystkich danych wejściowych). Brak pytań biznesowych.

**Bramka Claude — 2026-11-12 (Opus 5.5 w Claude Code):**

- Pełne zestawy poza sandboksem: guardrails 33, process 430, panel (rdzeń) 254, adaptery Codex 28 /
  Cursor 10 — bez spadku; mody `effort` **33**, `mods` 91, `panel` 220, `progress` 51,
  `cache-keeper` 206, `browser` 28, `input-router` 79, `model-router` 102 — zielone;
  `claude plugin validate effort` i walidator adapterów zielone, `sync-panel-core --check` 8 celów.
- `mutacje.cjs` w pełnym przebiegu: **11/11 zabitych** (subagent, effort etapu, `/`, powiadomienie,
  brak człowieka, bliźniak, brak zgody, ścieżka awarii, izolacja producenta, zmiana dnia UTC,
  skaner). Trivy 0 CRITICAL / 42 HIGH (jak E6); bez nowych zależności npm; `git grep --untracked`
  po wzorcu klucza → 0, kontrola pozytywna trafia.
- Typy silnika (kopia w sondzie dev-mods `tree-probe`): wejście `turn.step` niesie `effort`,
  nadpisanie przez `next({ ...e, effort })` — decyzja (sędzia, karta) i wykonanie (`turn.step`)
  rozdzielone; efekt na żywo — E10 (AC1).
- Przegląd Sol: `crew.js review` padł na `--color` (L-0335), przegląd poszedł przez
  `crew.js run --role reviewer`; werdykt BLOCK → poprawki Sol (wyżej) → bramka zielona.
  Przebiegi wykonawcy: pierwszy STOP przez zakaz `docs/` w preambule roli (L-0332), drugi przez
  `EPERM` bazy testów (L-0333), trzeci z `--raw` i bazą potwierdzoną przez Claude.
- Prompt sędziego v2 wpisany do `docs/ARTEFAKTY.md` (v1 nie wyszedł z drzewa roboczego).
- Sprzątanie (1a, po „tak” Łukasza): skasowane `.claude/relai/work/MODY_OSZCZEDZANIA/E7/` (17 plików,
  115 KB → 0), przebiegi `.claude/relai/work/CREW/mody-e7*` (6 folderów, ok. 5,2 MB → 0)
  i `.claude/relai/clean-raport.json`. Katalogi TEMP z przerwanych testów (`relai-e7-validator-*`,
  `relai-esm-*`) leżały w TEMP sandboksu Codeksa — w TEMP użytkownika ich nie ma.

### 2026-11-13 — MODY_OSZCZEDZANIA E8: kontynuacja Sol 2, Aneks D i kod do bramki

Autor: RelAI (gpt-6.1-terra w Codeksie) + Lukasz

**Zrobione:**

- Kontynuację wykonał gpt-6.1-sol zgodnie z decyzją Łukasza i Aneksem D. Wąski wyjątek routera:
  wyłącznie relai-research bez jawnego modelu; inne mody, model jawny, fork i resume pomijane.
  Wersja routera 0.1.0 bez zmian. Podpis wpisu zachowuje format nakładki Aneksu C.
- `research/` 0.1.0: manifest, hooki i typy, auto z kopią całej koperty WebSearch, quick
  z równoległymi czytnikami i kontrolą przypisów, deep z renumeracją wszystkich źródeł;
  komenda w tle z raportem jako wiadomość, panel ze stanem i dwoma przełącznikami.
- Zgoda projektowa, skaner przed pomocnikami i przed wynikami narzędzi własnych agentów,
  blokada lokalnych odczytów/programów agenta Research, uśpienie przy bliźniaku, unieważnianie
  pracy przy zmianie ustawień; atomowy snapshot bramek usuwa wyścig równoległych odczytów.
  Osobny plik producenta rejestru z kolejką i zmianą daty; brak usage nie deklaruje zysku.
- Marketplace, release-map i dziewiąty cel sync; kopie rdzenia wyłącznie przez narzędzie.
  Prompty v1 bez zmiany treści, opis w ARTEFAKTY zaktualizowany. STATUS i STATE opisują bramkę,
  CLAUDE/AGENTS mają zgodną sekcję Stan prac; PROMPT_ETAP_9 gotowy, E9 nie startuje przed bramką.
  Dopisano P-070. Nie dublowano rozstrzygniętej bramki AC5 ani wpisu pierwszej kontynuacji Sol.

**Zweryfikowane — jak dokładnie:**

- Przed: nowa regresja `claude plugin test --file model-router/hooks/judge.test.ts model-router`
  — 23/24, czerwona asercja Expected null / Received „spawned by the mod relai-research”.
  `node --test --test-isolation=none research/hooks/runtime-contract.test.mjs` — 0/1 z asercji
  brakującego manifestu, bez błędu importu. Dowód oraz stare 14 czerwonych przepływów w E8.
- Po: pojedyncze `claude plugin test --file research/hooks/<plik> research` — 47/47;
  router 103/103. Node dla sześciu testów Research — 6/6. Instrument run-tests.ps1 zapisuje
  każdy raport i czyta results[].failure, nie sam kod wyjścia. Mutacje 39/39 zabitych asercją,
  w tym usunięcie i poszerzenie wyjątku routera; źródła odtwarzane w finally.
- Pozostałe mody, każdy plik osobno: effort 33/33, mods 91/91, browser 28/28,
  input-router 79/79; panel 218/220, progress 50/51, cache-keeper 205/206. Cztery czerwienie
  wyglądu odtworzone na kopiach HEAD w 2.1.323; brak zmian w tych trzech modach. To nie jest
  dodatnia pełna bramka. Dokładne asercje i reproduktory baseline-*.txt w katalogu E8.
- Node plikami z `--test-isolation=none`: guardrails 23 pass / 10 fail, process 246/184,
  panel core 235/7, Codex 19/9, Cursor 0/10. Proces potomny z sondy środowiska:
  `spawnSync node EPERM`, `spawnSync git EPERM`; dokumenty padają też przed rejestracją
  testów na `stdout.split`. `release-check.js` — „git rev-parse --show-toplevel: kod null”.
- `validate-adapters.js` zgodne (zastane ostrzeżenie rozmiaru skilla), `sync-panel-core --check`
  zgodne, 9 celów. `claude plugin validate research` passed with warnings: brak odpowiedzi
  type-checkera i ikony; nie deklarowano pełnego sprawdzenia typów.
- Trivy bezpośrednio, bo wrapper blokuje spawnSync: zakres jak E7, `trivy fs --scanners vuln
  --skip-db-update ... .` — 0 CRITICAL / 42 HIGH / 62 MEDIUM / 14 LOW, bez nowych zależności.
  Zakres produkcyjny skilla (bez fixtur i katalogów roboczych): 0 we wszystkich wagach.
  Skaner kodu: 27 plików, 0 trafień, kontrola pozytywna trafia. Panel: props przy
  40/47/48/143/144/160 kolumnach i kliknięcia przełączników, mutant width=0 zabity.
- Katalog E8 zinwentaryzowany, skrypty i raporty pozostawione do bramki; nie kasowano.
  W trakcie testów zaobserwowano TEMP sandboxu `relai-esm-XtcS4D` i `relai-esm-yj2buC`;
  przy końcowym odczycie bieżącego TEMP nieobecne. Nie usuwano niczego poza repozytorium.

**Świadomie odłożone:**

- Sonda i pomiar na żywo, identyfikacja agentów przed ich narzędziami, routing silnika,
  karty/panel i bilans względem savingsView — E10 (Aneks C). Test nie zastępuje pomiaru.
- Naprawy czterech zastanych czerwieni wyglądu poza AC5: nie zmieniano tych modów;
  najpierw powtórka bramki poza sandboxem. Porządki AUDYT_MODOW i kokpit/scope — E9.
- Rytuał 1a i commit — Claude po bramce; żadnej instalacji, przełączania, commita ani push.

**Do zrobienia przez człowieka:**

- Bramka Claude: przegląd Sol, pełne zestawy i release-check poza sandboxem, rozstrzygnięcie
  czterech zastanych czerwieni; po dodatnim wyniku E8 → ZREALIZOWANY, E9 → GOTOWY DO STARTU.
  Następnie decyzja o skasowaniu katalogu E8 i commit (Aneks C).
- Pomiar Research na żywo i kliknięcia — E10; odpowiednia bramka pozostaje OTWARTA w STATUS.

**Ryzyka:** R1/C1 wysokie — API early access, aktualny silnik 2.1.323, typy i live nadal
do bramki; R2 wysokie — skaner oraz ograniczenia agenta dowiedzione testami i mutacjami,
kolejność własności agenta do sondy E10; R5 średnie — limity, bez pomiaru czasów na żywo;
R6 średnie — usage i osobny producent przetestowane, rzeczywisty hand-back do E10;
R7 średnie — bliźniak testowany, bez przełączeń maszyny; R10 niskie — rejestracja i sync zgodne.

**Przebieg poprawki Sol 3 — 2026-11-13:**

Autor: RelAI (gpt-6.1-sol w Codeksie) + Lukasz

- Naprawiono cztery znaleziska przeglądu (1 HIGH, 3 MEDIUM): skan surowych wartości i JSON
  przed pomocnikiem oraz wynikiem dla agenta; odrzucanie błędnych kopert czytników; odczyt
  źródła bez daty i weryfikacja daty publikacji po pobraniu; niepełne usage jako koszt nieznany.
- Regresje najpierw czerwone z asercji: sekrety 3, czytniki 2, daty 4, usage 7. Po poprawkach
  `claude plugin test --file research/hooks/<plik>.test.ts research`: runtime 7/7,
  workflow 30/30, register 27/27, ledger 2/2 — razem 66/66 (zastane 49 zachowane).
  `node --test research/hooks/*.test.mjs`: w sandboxie `spawn EPERM`, po zgodzie poza nim 6/6.
- Mutacje nowych ochron: 12/12 zabitych asercjami (sekrety 6, czytniki 2, daty 2, usage 2);
  źródła odtwarzane w `finally`. Zakres: trzy pliki logiki Research i ich trzy pliki testów,
  ten dopisek, jedna linia STATUS oraz `RAPORT_SOL3.md`; router i rdzeń nietknięte.
- Raport poprawki nie zastępuje ponownego przeglądu ani pełnej bramki Claude; E8 nadal W TOKU,
  E9 oczekuje, sondy i pomiary na żywo nadal E10. Bez subagentów, commita i przełączeń pluginów.

**Bramka Claude — 2026-11-13: E8 ZREALIZOWANY**

Autor: RelAI (Opus 5.5 w Claude Code, terminal Herdr) + Lukasz

- Przegląd Sol (Codex w terminalu `hc`, tylko odczyt): BLOCK — 1 HIGH (skan po
  `JSON.stringify` przepuszczał cytowane przypisanie sekretu do pomocnika i agenta), 3 MEDIUM
  (błąd czytnika jako `verified`, link bez daty odrzucany przed pobraniem, puste `usage` jako znany
  koszt). Poprawka Sol 3 (wyżej). Raporty przeniesione do folderu planu: `PRZEGLAD_SOL_E8.md`,
  `RAPORT_SOL3_E8.md`, dowód routingu `DOWOD_ROUTING_E8.txt`.
- Poza sandboxem: `node --test` rdzenia (guardrails 33, process 428 + 2 pominięte, panel 254),
  adapterów (codex 27 + 1 pominięty, cursor 10) i Research 6 — 0 porażek;
  `validate-adapters.js` kod 0. `claude plugin test` wszystkich modów: effort 33, mods 91,
  browser 28, input-router 79, model-router 103, research 66 bez porażek; panel 2, progress 1,
  cache-keeper 1 porażka — te same cztery zastane czerwienie wyglądu co na HEAD (nie z E8).
- `release-check.js` kod 2 „brak bazy modu relai-browser” — pierwsze wydanie modu, odłożone do E10
  decyzją Łukasza z E1; nie regres.
- AC3: regresje sekretu cytowanego sprawdzone wybiórczo — `requests.length` 0 i pusty dysk
  (dowód negatywny) obok kontroli pozytywnej `scanText`.
- Katalog roboczy E8 (5 MB) skasowany po zgodzie Łukasza. E9 → GOTOWY DO STARTU.
- Pierwszy commit zatrzymał pre-commit: dane testowe Sol z dosłowną nazwą `DB_PASSWORD="…"`
  (fałszywy alarm). Nazwa składana z kawałków w trzech testach, wyniki bez zmian (27/7/30), skan
  `BRAK`; bez `--no-verify`. Lekcja L-0337 i punkt w `PROMPT_ETAP_9` dla Codeksa. Commit
  `32bc113` wypchnięty; wcześniejszy push wysłał też zaległe lokalne commity E5–E7.

**Świadomie odłożone:** agent startowany przyciskiem „+” w layoucie PolyFlow (proces główny
`powershell.exe`, pod nim `claude.exe`) nie zgłasza stanu OSC 7501 i nie trafia na listę Agents
w Herdrze; agent z `hc run` trafia. Sprawa projektu `desktop/herdr`, poza RelAI.

### 2026-11-13 — MODY_OSZCZEDZANIA E9: kontynuacja Sol, porządki i kod do bramki

Autor: RelAI (gpt-6.1-terra → gpt-6.1-sol w Codeksie) + Lukasz

**Zrobione:**

- Łukasz przekazał dokończenie etapu Sol po przebiegach Terra kończących po 2–5 minutach bez
  realnej blokady (L-0336). Zachowano zastane zmiany kokpitu/scope i układu Input Routera.
- Generator headings dzieli nagłówki panelu, postępu i kokpitu, cyfry oraz etykiety dokumentów;
  kompatybilny barrel nadal ma cztery eksporty. Odbiorcy importują potrzebne moduły, kopie
  i usunięcie nadmiarowych kopii wyłącznie przez sync-panel-core. Zachowano adnotacje typów.
- Cache Keeper ma dziewięć opcji userConfig i komendy `/relai-cache-keeper`,
  `/relai-cache-keeper-keepwarm`, `/relai-cache-keeper-handoff`; aliasy stare i `ckp-*` zachowane,
  o ile ich nazwy wolne. Rozstrzygnięcie Łukasza **wariant A**: stare wartości `$.store.settings`
  przeżywają migrację; późniejszy jawny `/config` wygrywa. Checkpoint per pole zapobiega
  nadpisaniu późniejszej decyzji po częściowej odmowie. Sama migracja starego klucza nie zmienia;
  dawne komendy nadal zapisują zgodny magazyn, oznaczając dane jako już zmigrowane.
- Kokpit i scope znają nowe mody; nazwy sprawdzone z marketplace. D-92 zachowana: rdzeń + osiem
  modów przełączanych projektowo, kokpit globalny. Bez przełączeń prawdziwej instalacji.
- Input Router w kolumnie nie ma width=0; test obejmuje sześć szerokości, nazwę rzeczywistego
  narzędzia Google Drive długości 64 znaków oraz otwieranie notatek i pełnego wyniku.
- Release-map poprawiona dla dziewięciu celów. STATUS, STATE i zgodna linia CLAUDE/AGENTS
  aktualne; PROMPT_ETAP_10 wygenerowany, bez rozpoczęcia E10. P-071 opisuje ograniczenia
  konfiguracji w harnessie testowym. ARTEFAKTY bez zmiany: prompty etapowe są wprost wyłączone
  z rejestru, nie zmieniono instrukcji pluginu. Raport: [RAPORT_E9.md](plany/MODY_OSZCZEDZANIA/RAPORT_E9.md).

**Zweryfikowane — jak dokładnie:**

- Baza od Claude: `BAZA_PRZED.md` w katalogu E9, pełny przebieg poza sandboxem. Nowa regresja
  headings najpierw 0/1 z asercji; migracja najpierw dwie czerwone asercje; poprawki przeglądu
  najpierw czerwień faktycznie zapisanej wartości i minimalnego zakresu w manifeście.
- Po: każdy plik przez `claude plugin test --file <mod>/hooks/<plik> <mod>`, odczyt
  `results[].failure` i `error`: panel 218/220, progress 50/51, Cache Keeper 211/212,
  mods 92/92, browser 28/28, Input Router 80/80, Model Router 103/103, Effort 33/33,
  Research 66/66; konfiguracja 6/6, kontrakt manifestu Node 1/1, Research Node 6/6.
  Cztery porażki wyglądu odtworzone na pełnych źródłach HEAD w tym samym silniku 2.1.323;
  katalogi i raporty baseline-* pozostawione jako reproduktory. Nie zmieniono oczekiwań migawek.
- Node każdym plikiem z `--test-isolation=none`: guardrails 23 pass / 10 fail, process 248/184,
  panel core 236/7, Codex 19/9, Cursor 0/10. Sonda: `spawnSync node EPERM`, `spawnSync git EPERM`;
  test documents pada także na `stdout.split`. `release-check.js`: „NIE DA SIE SPRAWDZIC -
  git rev-parse --show-toplevel: kod null”. Pełna bramka nadal przy Claude poza sandboxem.
- `mutations.ps1`: 11/11 mutantów zabitych asercjami, źródła odtwarzane w finally. Ochrony:
  migracja, jej jednokrotność, zachowanie starej wartości, odmowa zapisu, walidacja wejścia,
  faktycznie zapisana wartość, zestaw i lista zamknięta, kokpit, width=0 i ciężki barrel.
  Test układu 38/38 przy 40/47/48/143/144/160 kolumnach; nie zastępuje zrzutu na żywo.
- Wszystkie eksporty headings, SVG, metryki i podzbiory odbiorców identyczne przed/po.
  Pakiety (bloby HEAD LF vs bieżące śledzone + nowe nieignorowane, bez SDK):
  **3 530 683 → 2 988 560 B, mniej o 542 123 B (15,35%)**. Miara obejmuje nowe testy;
  dodatkowy pomiar lokalnych drzew i stary wariant w E9. Nie jest to miara pobrania ani G1.
- Pomocnicze przeglądy Sol: core APPROVE; TS dwa MEDIUM (wartość zwrócona przez config.set,
  stary legalny zakres ułamkowy) → naprawione z czerwonymi regresjami, ponowny przegląd bez
  HIGH/MEDIUM. Walidator adapterów i sync zgodne; plugin validate zmienionych modów
  passed with warnings (zastane ikony, type-checker bez odpowiedzi). Polecenie `tsc` niedostępne.
- Trivy bez aktualizacji bazy: pełny `trivy-final.json`, **0 CRITICAL / 42 HIGH / 62 MEDIUM /
  14 LOW**, zakres z fixturami jak E8, brak nowych HIGH/CRITICAL i nowych zależności.
  Skaner: 46 zmienionych/nowych plików źródłowych BRAK, kontrola pozytywna SEKRET;
  wszystkie zmienione testy osobno BRAK. Wejście konfiguracji walidowane przed zapisem.
- Katalog E9 w pomiarze końcowym: **496 plików / 6 228 066 B** (stan przed zapisem inwentarza).
  Raport clean-work wywołany CLI z preloaderem przekierowującym wyłącznie zapis raportu do E9;
  także `clean-raport-final.json` i `inventory.json`. Sandbox nie rozpoznaje Gita, otwarty etap
  pominięty przez skaner — dlatego dodatkowy inwentarz. Zastany `.claude/relai/clean-raport.json`
  zachowany bajt w bajt. Nie kasowano artefaktów i nie commitowano.
- Zewnętrzne artefakty: brak nowych pozostawionych katalogów `relai-*` w TEMP między migawkami.
  Zastany `C:/Users/Lukasz/AppData/Local/Temp/relai-e7-validator-vOzuLs` zniknął w trakcie testów,
  bez ręcznego kasowania. Wszystkie własne instrumenty i wyniki w E9; cudzy `.claude/launch.json`
  nietknięty. Kontrola końcowa: cztery identyczne porażki bazy, zgodne CLAUDE/AGENTS,
  dziewięć elementów promptu E10, istniejące linki STATE/STATUS; `git diff --check` czysty.

**Poprawki po przeglądzie Sol — WARN, 5 × MEDIUM (Aneks C, 6c):**

- RelAI (gpt-6.1-sol w Codeksie, effort high) + Lukasz: pięć znalezisk Cache Keepera naprawionych
  wyłącznie w konfiguracji, rejestracji i ich testach. Aliasy tylko wolne, cudze wywołania
  przepuszczane; potwierdzone wartości zapisu zamiast starej listy po migracji i komendzie;
  brak zbędnych zapisów, odmowa zarządzanego pola nie przerywa startu; rzeczywiste klucze
  konfiguracji obejmują inline. Wariant A bez zmiany, stary magazyn migracji nietknięty.
- Przed poprawkami 7 czerwonych asercji; po config 11/11, komendy 19/19, kontrakt Node 1/1,
  13/13 mutacji zabitych asercjami, bajty źródeł odtworzone w `finally` i sprawdzone SHA-256.
  Cache Keeper plikami 218/219; jedyna porażka `terminal-grid` z identycznymi hashami jak baza.
  Pełny `claude plugin test cache-keeper` blokuje `uv_spawn EPERM` — powtarza bramka Claude.
  Sync dziewięciu celów zgodny, skan sekretów ośmiu zmienionych plików BRAK 8/8.
  Przegląd własnego diffu bez nowych usterek, `git diff --check` czysty. Dowody `review-*` w E9; szczegóły w dopisku
  [raportu E9](plany/MODY_OSZCZEDZANIA/RAPORT_E9.md#poprawki-po-przeglądzie--2026-11-13-aneks-c-krok-6c).
  Bez commita, kasowania, instalacji i przełączeń; E9 W TOKU, E10 OCZEKUJE.

**Świadomie odłożone:**

- Sonda i pomiar integracji E7–E9, ponowne E6, kliknięcie E4, migracja BenAI, dokumentacja
  użytkownika całego pakietu i jedyne wydanie — E10 (Aneks C). Wersje niewydanych modów 0.1.0
  bez podbijania. G1 i PANEL_CODEX nieotwierane; nie czytano kodu BenAI.
- Przegląd ryzyk: R1/C1 wysoki (zmienne API; testy nie zastępują E10), R7 średni
  (bliźniaki; bez przełączeń przed zgodą), R10 niski (mapa/sync zgodne), AC3–AC5 nadal pod
  formalną bramką Claude. Brak podstaw do zamknięcia tych ryzyk samym wynikiem offline.

**Do zrobienia przez człowieka:**

- Claude: pełna bramka poza sandboxem i formalny przegląd; po dodatnim wyniku E9 → ZREALIZOWANY,
  E10 → GOTOWY DO STARTU. Do tej chwili E9 W TOKU, E10 OCZEKUJE mimo istniejącego promptu.
- Claude: przegląd raportu i sprzątanie E9 dopiero po „tak”, zachowanie reproduktorów do pomiaru,
  liczby przed/po oraz propozycja commita. Codex bez commita, push, instalacji i przełączeń.
- E10: pomiar z Łukaszem i przełączenia BenAI, dwie decyzje biznesowe z PLAN §9 oraz
  odinstalowanie BenAI przez Łukasza po dodatnim pomiarze; bramki jawnie OTWARTE w STATUS.

**Bramka Claude — 2026-11-13: E9 ZREALIZOWANY**

Autor: RelAI (Opus 5.5 w Claude Code) + Lukasz

- Przebieg: terra `crew.js run --role coder` bez `--raw` → `STOP:` (preambuła roli zabrania
  `docs/`; L-0332 powtórzona przez Claude); terra `--raw` → `PYTANIE:` o konflikt `$.store` ↔
  `userConfig` (Łukasz: wariant A); dwa kolejne przebiegi terra po 2–5 min „nieukończony”
  (L-0336 powtórzona — ponowienie zamiast zmiany wykonawcy); Sol: pierwszy przebieg na limicie
  Codeksa, drugi (44 min) dowiózł zakres i rytuał. Reguły `--raw` i L-0336 dopisane do pamięci.
- Przegląd Sol (`crew.js run --role reviewer`, tylko odczyt): WARN, 5 × MEDIUM w Cache Keeperze
  (aliasy komend bez sprawdzenia zajętości, opóźniony odczyt konfiguracji w dwóch miejscach,
  zbędne zapisy pól zarządzanych, przestrzeń `@inline`) → poprawki Sol 5/5, 7 czerwonych asercji
  przed kodem, 13/13 mutacji zabitych. Raport: `PRZEGLAD_SOL_E9.md` w folderze planu.
- Poza sandboxem: `node --test --test-isolation=none` — guardrails 33, process 432, panel 255,
  codex 28, cursor 10, Research 6 — 0 porażek. `claude plugin test`: browser 28, effort 33,
  input-router 80, model-router 103, mods 92, research 66 bez porażek; cache-keeper 218/219,
  panel 218/220, progress 50/51 — te same cztery zastane czerwienie wyglądu (nazwy testów jak
  w bazie). `validate-adapters.js` kod 0, `sync-panel-core --check` zgodne 9 celów, skaner
  sekretów `BRAK` dla zmienionych plików Cache Keepera. `release-check.js` kod 2 „brak bazy
  modu relai-browser” — odłożone do E10, nie regres.
- Katalog roboczy E9 (8,3 MB) i przebiegi `CREW/mody-e9*` skasowane po zgodzie Łukasza.
  E9 → ZREALIZOWANY, E10 → GOTOWY DO STARTU.
- **Świadomie odłożone:** `crew.js review` nie działa z bieżącym CLI Codeksa — `codex review`
  odrzuca `--color` („unexpected argument '--color' found”); przegląd szedł przez
  `crew.js run --role reviewer`. Naprawa poza zakresem E9 — odnoga albo E10.

### 2026-11-17 — MODY_OSZCZEDZANIA E10 i zamknięcie planu: pomiar na żywo, Aneks E, wydanie 3.9.0

Autor: RelAI (Opus 5.5 w Claude Code) + Lukasz

**Zrobione — dowiezione vs plan:**

- Plan (10 etapów): pięć modów oszczędzania tokenów z zachowaniem paczki BenAI na własnym kodzie,
  wspólny rdzeń bramek i rejestru, zakładka „Oszczędności” w `relai-panel`, migracja z BenAI
  i jedno wydanie. Powstało wszystko: `relai-input-router`, `relai-browser`, `relai-model-router`
  (z kartą załogi `/relai-crew`), `relai-effort`, `relai-research` 0.1.0, rdzeń
  `savings-gates`/`savings-ledger`, zakładka z wyceną routera, porządki AUDYT_MODOW (E9) i wydanie
  3.9.0 razem z `relai-panel` 0.23.0, `relai-progress` 0.8.0, `relai-cache-keeper` 0.14.0
  i `relai-mods` 0.4.0. Odstępstwa od planu: wykonawca E7–E9 Codex (Aneks C), E10 w całości
  Claude (decyzja Łukasza 2026-11-16), wyjątek routera dla Research (Aneks D), dziesięć poprawek
  z pomiaru (Aneks E). Przepadło nic; dwa wiersze pomiaru świadomie otwarte (niżej).
- E10 (2026-11-16–17): macierz [POMIAR_E10](archiwum/plany/MODY_OSZCZEDZANIA/POMIAR_E10.md) —
  28 wierszy zgodnych, w tym zaległe kliknięcia E4/E6/E7/E8; usterki → Aneks E: obrazy
  przepuszczane przez Input Router (E.1), jedna karta routera naraz (E.5), jeden URL = jeden numer
  i typ agenta `relai-research:reader` z samymi narzędziami web (E.6–E.7), wycena routera ze
  stawkami cache (E.8, wcześniejsze ~$3,79 było artefaktem), pierwsze wydanie modu
  w `release-check` (E.9), kreska i stała kolejność pasków na 2.1.323+ (E.10 — znikły też cztery
  „zastane czerwienie wyglądu”). E.2–E.4 opisane bez zmiany kodu.
- Wydanie (fraza „gotowi do wydania?”): raport miał jedną czerwień `film-zakladki` (film z 3.4.0
  bez zakładki „Oszczędności”). Decyzja Łukasza: jawny wyjątek `zakladki-poza-filmem`
  w `release-map.json`, kontrola czerwienieje, gdy wyjątek straci sens; commit `29f65d3`. Dziesięć
  tagów przez bramkę `pre-push`, dziesięć wydań GitHub, push `main`, `marketplace update`,
  `plugin update` (user i local).
- Decyzje §9 planu (Łukasz 2026-11-17): nowe mody bez „early access”, bez wzmianki o inspiracji.
  Siedem pluginów `@token-saving-mods` odinstalowanych za zgodą Łukasza; `relai-panel`,
  `relai-cache-keeper`, `relai-mods` włączone z powrotem (wyłączył je pomiar E10, L-0340).
- Lekcje: L-0339 (decyzje człowieka przed commitem wydania), L-0340 (przywrócenie instalacji po
  pomiarze); pułapka P-077 (raport `--json` dziesięciu komponentów obcięty w wyniku Bash).

**Zweryfikowane — jak dokładnie:**

- `release-check.js --json --wydanie` → kod 0, 0 czerwonych (pominięte tylko `testy-filmu`:
  diff nie dotyka filmu); testy rdzenia, panelu, Codeksa i Cursora 768/768, strona 396/396,
  `claude plugin test` dziewięciu modów 900/900; `release-check.test.js` 61/61, nowe testy
  wyjątku najpierw czerwone z asercji, mutant „bez filtra wyjątku” zabity (2 czerwone).
- `claude plugin validate` binarką aplikacji: rdzeń i dziewięć modów „passed with warnings”
  (`CLAUDE.md` w korzeniu, brak ikony, uwagi ścisłego TS z type-checkera, brak linii instalacji
  w README nowych modów).
- `release-verify --sesja`: `relai` 1737/1737, `relai-panel` 65, `relai-progress` 28,
  `relai-cache-keeper` 39, `relai-mods` 14 plików — 0 rozjazdów, świeża sesja ładuje każdy
  z katalogu nowej wersji (trzy po ponownym włączeniu). Strona `strona.yml` zielona, na żywo
  3.9.0; panel po `/reload-plugins` sprawdzony przez Łukasza („ok”).
- Trivy (`--skip-db-update`): 0 CRITICAL / 42 HIGH / 62 MEDIUM / 14 LOW — jak w E9, bez nowych.
- Katalog roboczy planu przed: E10 22 pliki / 243 KB, E1 19 plików / 30 KB, kopia pomiarowa
  `~/.claude/dev-mods/302eba00…` 12 MB; po: 0 — skasowane po zgodzie Łukasza. Szkice notatek
  wydania w `.claude/relai/work/WYDANIE/3.9.0/` zostają.

**Świadomie odłożone:**

- Wiersze 23 (skaner przed wynikiem agentów Research) i 26 (migracja Cache Keepera na
  instalacji 0.14.0) macierzy POMIAR_E10 — pomiar po wydaniu (decyzja Łukasza); `isBareYes`
  bez „gotowe” (LOW); nowy render filmu; linia instalacji w README nowych modów i uwagi TS;
  trwała poprawka P-077; `crew.js review` z `--color` (z E9). Wszystko w STATE „Co dalej”.
- Przegląd ryzyk: C1 (zmienne API modów) bez zmiany — wysoki, wydanie stoi na 2.1.325; C8 bez
  zmiany; nowych ryzyk tabeli brak. Plan zamknięty i przeniesiony do
  [archiwum](archiwum/plany/MODY_OSZCZEDZANIA/STATUS.md); aktywny plan: brak.

**Do zrobienia przez człowieka:**

- —

### 2026-11-17 — Rotacja dziennika i lekcji, skrócenie STATE

Autor: RelAI (Opus 5.5 w Claude Code) + Lukasz

**Zrobione:**

- Dziennik (`rotate.js`, próg 150 KB, cel 90 KB): 48 wpisów 2026-10-26 … 2026-11-11 →
  [DZIENNIK_2026-10-26_2026-11-11.md](archiwum/dziennik/DZIENNIK_2026-10-26_2026-11-11.md),
  suma `464db9377d9d48e1` zgodna po odczycie z dysku; 314,2 → 88,0 KB; linki „Czeka na
  człowieka” 8, przepiętych 0, martwych kotwic 0.
- Ryzyka: sekcja 18,2 KB / 12 KB, wierszy `ZAMKNIĘTE` 0 — rotacja nic nie zdejmuje; kompresji
  „Mitygacji” brak (jedyna `ZMITYGOWANE`, L1, ma 330 znaków).
- Lekcje (ręcznie, skrypt z 2026-10-28 z wagą bez „Zasad aktywnych” wg aneksu D-88): 36 lekcji
  L-0273 … L-0308 → [LEKCJE_L-0273_L-0308.md](archiwum/lekcje/LEKCJE_L-0273_L-0308.md), suma
  `932cbe977416309e` zgodna; 94,9 → 65,6 KB całości, bez „Zasad aktywnych” 59,4 → ok. 30 KB;
  linków do przeniesionych kotwic 0. Dopisana L-0341 (powtórka L-0308 przy wydaniu 3.9.0).
- STATE 334 → 297 linii: „Co dalej” pogrupowane tematycznie, „Wymagania” złączone z linkami,
  szczegółowe pomiary KONTEKST_STARTU zastąpione wynikiem „po planie” i linkiem do archiwum
  planu. Usunięte fakty historyczne: restart aplikacji po 3.5.0 zrobiony 2026-10-27 (bramka E5
  PIPELINE_WYDAN spełniona w praktyce); Aneks F („jedno okno pytań”) odwrócony 2026-10-28
  i wydany w 3.7.0 (D-93); pozycja „rotacja dziennika i lekcji” (zrobiona tym wpisem).

**Zweryfikowane — jak dokładnie:**

- Sumy archiwów z wyjścia skryptów (faza 1 przed fazą 2); `grep` kotwic `LEKCJE.md#l-0273…0308`
  poza archiwum — 0; `wc -l docs/STATE.md` 297; skrót startu po zmianach 20 636 B (kod 0);
  testy procesu 436/436, walidator kod 0.

**Do zrobienia przez człowieka:**

- —

### 2026-12-02 — Mody oszczędzania w trzech projektach, pomiary POMIAR_E10 nr 23 i 26

Autor: RelAI (Opus 5.5 w Claude Code) + Lukasz

**Zrobione:**

- Pięć modów oszczędzania 0.1.0 (`relai-input-router`, `relai-browser`, `relai-model-router`,
  `relai-effort`, `relai-research`) zainstalowane z marketplace `--scope local` w RelAI,
  ExpensesManager i TargiKielce (prośba Łukasza). TargiKielce ma starsze lokalne kopie `relai`
  3.7.0, panelu 0.22.1 i cache-keepera 0.13.0 — aktualizacja „nie teraz” (Łukasz).
- Pomiar nr 26 (Cache Keeper, wariant A) — **ZGODNY**; nr 23 (Research, skaner) — **NIEZGODNY**,
  dwa HIGH i jeden MEDIUM w `relai-research`. Szczegóły w wierszach
  [POMIAR_E10](archiwum/plany/MODY_OSZCZEDZANIA/POMIAR_E10.md), naprawa w STATE „Co dalej”.

**Zweryfikowane — jak dokładnie:**

- Instalacje: `installed_plugins.json` (wersje i `projectPath`) oraz `.claude/settings.local.json`
  trzech projektów.
- Nr 23: materiał z kontrolą pozytywną i negatywną skanera; transkrypty czterech agentów, rejestr
  `relai-research`, plik raportu (`secret-scan.js` → `BRAK`). Klucz testowy fałszywy.
- Nr 26: magazyn i `~/.claude/settings.json` po każdym kroku; wartości `/config` odczytał Łukasz.
  Stan sprzed pomiaru przywrócony, `diff` reszty `settings.json` pusty (L-0340).

**Do zrobienia przez człowieka:**

- —

**Dopisane tego samego dnia — poprawka `relai-research` 0.1.1 (decyzje Łukasza: martwy skaner
usunąć, wydać od razu po pomiarze):**

- `agent.report` na typie `relai-research:reader` przejmuje raport agenta (`{ consumed }`), tekst
  idzie tylko do moda i jego skanera; `agentToolAllowed`, `agentResult`, gałąź `tool.call` agentów
  i licznik odczytów usunięte; raport bez części mówi, ile odrzucono za sekret. README uczciwie
  o skanerze, linia instalacji, wymóg silnika 2.1.332; pułapka P-078.
- Testy: trzy nowe najpierw czerwone, potem `plugin test` 67/67 (binarka aplikacji 2.1.332 —
  `claude` 2.1.323 z PATH nie zna `agent.report`), `node --test` 7/7, `plugin validate` zielony.
- Pomiar na kopii w dev-mods (zainstalowana 0.1.0 wyłączona lokalnie na czas pomiaru): ta sama
  komenda, 0 hand-backów w głównym czacie, raport „4 of 4 parts held back”. Przywrócenie
  2026-12-02: kopia usunięta, `relai-research@relai` włączony lokalnie (L-0340).
- Potknięcie: gołe `cd research` w poleceniu Bash (L-0298, L-0302) — katalog sesji zmienił się
  na chwilę, wrócony od razu; bez skutków w plikach.

**Wydanie 3.9.1 (`/relai-release`, każdy krok zewnętrzny po „tak” Łukasza):**

- Razem z `relai-effort` 0.2.0 — zmiany z innej sesji (poziom effortu w stopce), numer minor
  decyzją Łukasza; README modu nie opisuje jeszcze stopki.
- Raport: przed naprawami 1 czerwona (`strona-fakty`); po naprawach w trybie wydania 0 czerwonych.
  Commit `25bf6d8`, tagi `v3.9.1`, `relai-research-v0.1.1`, `relai-effort-v0.2.0` przez
  `pre-push` (91 s, 6 s, 5 s), trzy wydania GitHub, push `main` (strona i testy na GitHubie:
  success). `release-verify --sesja`: relai 1739/1739, research 22/22, effort 15/15, 0 rozjazdów.
- Lokalnie: `relai` 3.9.1 (user i RelAI), `relai-research` 0.1.1 i `relai-effort` 0.2.0
  w RelAI, ExpensesManager i TargiKielce. `relai` w ExpensesManager (3.9.0) i TargiKielce (3.7.0)
  bez zmian.

### 2026-12-02 — Plan POPRAWKI_MODOW utworzony (do akceptacji)

Autor: RelAI (Opus 5.5 w Claude Code) + Lukasz

**Zrobione:**

- Plan [POPRAWKI_MODOW](plany/POPRAWKI_MODOW/STATUS.md): `PLAN.html` z szablonu pluginu
  (builder: fonty osadzone, 0 znaczników) i `STATUS.md`; linia aktywnego planu w `CLAUDE.md`
  i `AGENTS.md`, STATE „Nad czym pracujemy”.
- Wywiad (jedno pytanie startowe): zakres = rdzeń (Browser `agent.report`, Input Router
  „gotowe”, Effort `from` i stopka w README, linia instalacji) + P-077 + drobne LOW (komunikat ceny
  w panelu, `readUrls`); poza zakresem render filmu i uwagi ścisłego TypeScriptu. Wykonawca:
  Opus 5.5 w Claude Code (nie Codex). Wydanie: jedno, w E5.

**Zweryfikowane — jak dokładnie:**

- `zbuduj.js` kod 0; w przeglądarce: zwijanie notatki działa, brak przewijania w poziomie przy
  1009 px i 375 px, 0 pozostałych znaczników `{{…}}`.

**Do zrobienia przez człowieka:**

- ~~Akceptacja planu~~ — zaakceptowany 2026-12-02 („Akceptuję”, bez poprawek, bez Aneksu A);
  wygenerowany `PROMPT_ETAP_1.md`, E1 `GOTOWY DO STARTU`.
- ~~Decyzja H1 (Browser wymaga silnika 2.1.332) przed E1~~ — ROZSTRZYGNIĘTA 2026-12-02: „Tak,
  2.1.332” (Łukasz); bramka w `STATUS.md` zamknięta.

### 2026-12-02 — POPRAWKI_MODOW E1: Browser bez hand-backu

Autor: RelAI (Opus 5.5) + Lukasz

**Zrobione:**

- `browser/hooks/register.tsx`: hook `agent.report` na typie `relai-browser:describer` — tekst
  raportu trafia do `answerOf`, odpowiedź `{ consumed: REPORT_KEPT }`, rodzic nie dostaje nic;
  raport innego agenta idzie `next(e)`. `turn.complete` nie nadpisuje już odpowiedzi pustą.
- `browser/hooks/describe.ts`: `HAND_BACK_COPIES` usunięte z komentarzem, rekord `describe` liczy
  opis raz; czyste funkcje `isDescriberReport`, `keptAnswer` i stała `REPORT_KEPT`.
- `browser/hooks/describe.test.ts`: 5 nowych testów (typ raportu, pierwszeństwo tekstu raportu,
  powód bez treści, `{ consumed }` dla describera, `next` dla obcego), rekord „raz”.
- `browser/README.md`: wymaganie Claude Code 2.1.332 z powodem, zdanie „opis trafia do czatu
  raz”, liczby ograniczenia `describe` z dzisiejszego pomiaru zamiast starych (649 → 806).
- [POMIAR_E1](plany/POPRAWKI_MODOW/POMIAR_E1.md) i licznik `count-handback.cjs` w folderze planu
  (do pomiaru w E5).
- **Aneks A** planu (decyzja Łukasza „Aneks: do E3”): czerwony test kontraktu Research → E3.

**Zweryfikowane — jak dokładnie:**

- Liczby wyjściowe (binarka aplikacji 2.1.332): `browser` 28, `research` 67 + `node --test` 7,
  `effort` 35 — zgodne z promptem; z 7 testów `node --test` jeden czerwony już na HEAD
  (`runtime-contract.test.mjs`: `'0.1.1' !== '0.1.0'`) → Aneks A.
- Nowe testy czerwone z asercji przed kodem (5 z 33; zaślepki eksportów, żeby nie był to
  `ReferenceError`, L-0313), po kodzie `plugin test browser` 33/0. Dowód negatywny: mutacja
  `{ consumed }` → `next(e)` → 1 czerwony test, przywrócona.
- `git grep HAND_BACK_COPIES`: przed 14 trafień (1 w kodzie), po 0 w kodzie; zostają cytaty
  w dokumentach historycznych (dziennik, archiwum, plan, prompt E1).
- `plugin validate browser` ✔, ostrzeżenia identyczne z HEAD (worktree, porównanie liczników);
  jedno nowe ostrzeżenie z mojego testu (import `secret-scan.mjs` bez typów) usunięte przed
  zamknięciem. `research` 67, `effort` 35, `input-router` 81 bez spadku;
  `validate-adapters.js` „spojne”; `sync-panel-core --check` zgodne.
- Pomiar na żywo (kopia w dev-mods, instalacja wyłączona `--scope local` za zgodą Łukasza,
  znacznik kopii w odpowiedzi komendy): zrzut example.com w trybie `describe` → **0** wiadomości
  „Subagent hand-back” (trzy liczenia), opis 214 słów jako wynik narzędzia, rekord
  `before 649, after 357`. Licznik wąski (koperta `<agent-message>` w wiadomości `isMeta`),
  kontrola pozytywna na transkrypcie c514d1b8 → 1; pierwsza wersja dała tam 0 (nowa linia po
  „message:”) — poprawiona przed pomiarem.
- Przywrócenie (L-0340): tryb `shrink`, kopia usunięta, `relai-browser@relai` włączony,
  `settings.local.json` = kopia sprzed pomiaru (`diff` pusty).
- Katalog roboczy `.claude/relai/work/POPRAWKI_MODOW/E1/`: przed 5 plików / 2 493 B, po 0
  (licznik przeniesiony do folderu planu, reszta skasowana po „tak”). Artefakty spoza katalogu:
  kopia `~/.claude/dev-mods/65b7228c-…/relai-browser` — usunięta; tymczasowy `git worktree`
  HEAD-a — usunięty.

**Świadomie odłożone:**

- Drugi przebieg pomiaru ze starym kodem w tej samej sesji (zasada 4) — porównanie oparte na
  POMIAR_E2 (2026-11-11) i sesji c514d1b8; wymagałby kolejnego przeładowania i tury człowieka.
- Pozostałe zdania README Browsera, których E1 nie mierzył (limit 10 s, „obraz przechodzi bez
  zmian”) — bez zmian; opis w `plugin.json` i marketplace dostaje wymaganie silnika w E3.

**Do zrobienia przez człowieka:**

- ~~Wyłączenie `relai-browser` na czas pomiaru i włączenie po nim~~ — ROZSTRZYGNIĘTA 2026-12-02:
  zgoda Łukasza w czacie, przywrócenie zgodne z kopią ustawień.

### 2026-12-02 — POPRAWKI_MODOW E2: Input Router i Effort

Autor: RelAI (Opus 5.5) + Lukasz

**Zrobione:**

- `input-router/hooks/notes.ts`: zamknięta lista `isBareYes` rozszerzona o „gotowe”, „zrobione”,
  „done”, „ready” — dalej dopasowanie całej wiadomości, jeden znak `.`/`!` na końcu (zasada 7, R3).
- `effort/hooks/register.tsx`: rekord rejestru dostaje `from` = poziom bazowy sesji (`baseline`
  z wejścia `turn.step`, P-063) uchwycony przy `prompt.submit`; logika sędziego, karty i `keep`
  zostaje na poziomie zastosowanym (inaczej pada test HIGH 3).
- **Aneks B** (decyzja Łukasza „Aneks: poprawka w E2”): nadpisanie i stopka tylko dla poziomu
  różnego od bazowego (`target !== baseline`).
- Testy: 1 nowy w `input-router` (pozytywne i negatywne „gotowe”), 3 nowe w `effort` (`from`
  bazowe po nadpisaniu, rekord bez nadpisania `from` = `to`, brak stopki przy poziomie bazowym).
- `effort/README.md`: zdanie o `from` przeniesione z „Znanych ograniczeń” do „Rejestru
  oszczędności” z nowym zachowaniem; nowa sekcja „Stopka”.
- [POMIAR_E2](plany/POPRAWKI_MODOW/POMIAR_E2.md) z dwoma zrzutami Łukasza; Aneks B w `PLAN.html`.

**Zweryfikowane — jak dokładnie:**

- Liczby wyjściowe (binarka aplikacji 2.1.332): `input-router` 81, `effort` 35, `browser` 33,
  `research` 67 — zgodne z promptem.
- Nowe testy czerwone z asercji przed kodem (`Expected: true / Received: false`;
  `[["high","low"],["low","low"]]`; stopka `effort high (mod; base high)`), po kodzie
  `input-router` 82/0, `effort` 38/0; `browser` 33, `research` 67 bez spadku.
- Mutacje: wyrażenie bez kotwicy `$` → 2 czerwone testy `isBareYes`; `record(…, from, …)` zamiast
  `base` → czerwony test `from`; obie przywrócone. Dla Aneksu B czerwień przed kodem to zachowanie
  HEAD (bez warunku).
- `plugin validate`: `input-router` 11 ostrzeżeń, `effort` 7 — identyczne z HEAD (tymczasowy
  `git worktree` w scratchpadzie, porównanie list, potem usunięty); `validate-adapters.js`
  „spojne”; `sync-panel-core --check` zgodne.
- Pomiar na żywo (zainstalowany `relai-effort` 0.2.0, kod stopki identyczny z HEAD, bez kopii
  w dev-mods i bez przełączania instalacji): stopka `effort low (mod; base medium)` w turze
  z nadpisaniem i po niej; zniknęła w następnej turze bez sędziego; po `keep` przy poziomie
  bazowym pojawiła się `effort medium (mod; base medium)` — niezgodność → Aneks B.
- Katalog roboczy `.claude/relai/work/POPRAWKI_MODOW/E2/`: przed 0 plików, po 0 (nie powstał).
  Artefakty spoza katalogu: tymczasowy worktree HEAD-a (usunięty), wyniki `plugin validate`
  w `$TMPDIR` (pliki tymczasowe systemu, poza repo).

**Świadomie odłożone:**

- Pomiar na żywo stopki po poprawce Aneksu B i zniknięcia po `/relai-effort off` — kod niewydany;
  bramka E5.
- Przegląd kodu przez agenta przed pomiarem (L-0330) — zmiana dwuwierszowa, przegląd własny;
  pomiar i tak dotyczył kodu stopki niezmienionego przez E2.
- `docs/LEKCJE.md` 69 KB przy progu rotacji 50 KB i `docs/USTAWIENIA.md` 6,4 KB przy progu 6 KB —
  rotacja poza zakresem etapu, do „kończymy na dziś”.

**Do zrobienia przez człowieka:**

- Pomiar na żywo stopki Effort po poprawce Aneksu B (po `keep` przy poziomie bazowym stopki nie
  ma) — w E5. *(rozstrzygnięte 2026-12-03: dwa zrzuty Łukasza bez stopki, POMIAR_E5 wiersze 4–5)*

### 2026-12-02 — POPRAWKI_MODOW E3: Porządki

Autor: RelAI (Opus 5.5) + Lukasz

**Zrobione:**

- Linia `Instalacja w projekcie: \`claude plugin install relai-<mod>@relai --scope local\`.` (wzór
  Research) w `browser/`, `input-router/`, `model-router/`, `effort/README.md`.
- Opis Browsera w `.claude-plugin/marketplace.json` i `browser/.claude-plugin/plugin.json`:
  „Needs Claude Code 2.1.332 or later (agent.report)”. Opisy `input-router`, `model-router`,
  `effort` **bez zmiany numeru** („measured on 2.1.325”): to zdanie nadal prawdziwe, a nowego
  pomiaru tych modów na 2.1.332 w E3 nie było (zasada 2; Effort zmierzono na żywo w E2 tylko pod
  kątem stopki).
- **Aneks C** (decyzja Łukasza „Aneks: popraw w E3”): zdanie opisu Effort „the record's from is
  the level the mod last applied” → „the record's from is the session's base level” w obu plikach
  (zachowanie po E2).
- Panel: `routerView` w `core/panel/savings-view.mjs` liczy obok `unpriced` dwie przyczyny osobno —
  `noPrice` (model przed albo po routerze bez ceny w żadnym cenniku) i `noCache` (rekord bez
  podziału cache, sprzed Aneksu E.8); rekord z obiema wchodzi do obu. `panel/hooks/pane-savings.tsx`:
  „Model Router: N zmian modelu subagenta, różnicy nie liczę.” + zdanie dla każdej przyczyny
  z liczbą rekordów. Kopia rdzenia `sync-panel-core` (zmieniła się tylko `panel/hooks/core`).
- Research: `readUrls` usunięte z `register.tsx` i `workflow.mjs`; źródło deep ma jawnie
  `read: false` — tak działało faktycznie, bo `register.tsx` zawsze oddawał `readUrls: []`.
  W `workflow.test.ts` żaden test nie zniknął: dwa przestały nieść `readUrls`, jeden zmienił nazwę
  („a deep source stays unverified whatever the agent claims”).
- **Aneks A:** `runtime-contract.test.mjs` czyta wersję z `plugin.json` i porównuje ją z wpisem
  `relai-research` w marketplace (plus kształt semver) — porównanie pliku z samym sobą nie
  sprawdzałoby niczego, a to przeżyje podbicie w E5, bo wydanie zmienia oba pliki.

**Zweryfikowane — jak dokładnie:**

- Stan wyjściowy (binarka aplikacji 2.1.332): `input-router` 82, `effort` 38, `browser` 33,
  `research` 67, `node --test research` 7 (6/1) — zgodne z promptem.
- `plugin validate` dziewięciu modów, porównanie z worktree HEAD skryptem Node: uwagi „no line that
  installs” 4 → 0; pozostałe identyczne, w `panel` te same pięć błędów TypeScriptu
  `narrow.test.ts` przesuniętych o dwie linie (dodana fikstura). Kontrola pozytywna instrumentu:
  stan wyjściowy kontra HEAD daje 4 uwagi instalacji i identyczne listy (L-0345).
- Linii instalacji nie uruchomiono dosłownie: `claude plugin install` nie ma trybu bez zmian, a próba
  zapisałaby instalację w rejestrze pluginów maszyny. Sprawdzone zamiast tego: składnia
  `plugin@marketplace` i `--scope local` z `plugin install --help` (2.1.332), a nazwy czterech modów
  w kopii katalogu `~/.claude/plugins/marketplaces/relai`. Instalacja z marketplace — w E5.
- `git grep "measured on 2.1.325" -- .claude-plugin browser/.claude-plugin` → 3 trafienia, żadne
  Browsera; opis w marketplace i `plugin.json` identyczny dla pięciu modów (porównanie w Node);
  `git grep "level the mod last applied"` → tylko cytat w Aneksie C.
- Panel: nowe testy czerwone przed kodem (`actual: undefined, expected: 3`; dwa testy zakładki ze
  starym zdaniem), po kodzie rdzeń 265/0, `plugin test panel` 225/0 (HEAD 224). Test układu
  `narrow.test.ts` dostał rekord Routera z obiema przyczynami — mierzy najdłuższą linię we wszystkich
  progach szerokości. Mutacja `noCache++` → `noCache += 0` wywraca test (`actual: 0, expected: 2`),
  przywrócona. `sync-panel-core --check` zgodne.
- Research: `git grep readUrls -- research/` → 0; `plugin test research` 67/0;
  `node --test research/hooks/*.test.mjs` 7/7; mutacja wersji w marketplace (0.1.9) wywraca test
  kontraktu, przywrócona.
- Bez spadku na HEAD i po zmianach: `browser` 33, `cache-keeper` 219, `effort` 38, `input-router` 82,
  `model-router` 104, `mods` 92, `progress` 51, `research` 67; `validate-adapters.js` „spojne”.
- Katalog roboczy `.claude/relai/work/POPRAWKI_MODOW/E3/`: przed 0 plików, w trakcie 28 (1,3 MB:
  wyniki `plugin validate` i skrypt porównania), po „tak” Łukasza 0. Spoza katalogu: tymczasowy
  worktree HEAD-a `relai-e3-head` w scratchpadzie — usunięty (`git worktree remove`, `prune`);
  `.claude/relai/clean-raport.json` z `clean-work.js raport` — ignorowany przez gita.

**Świadomie odłożone:**

- Numer silnika w opisach `input-router`, `model-router`, `effort` — zmiana tylko z pomiarem na
  2.1.332 (E5 albo później).
- Pomiar zakładki „Oszczędności” na żywo — E5 (bramka).
- Przegląd kodu przez agenta (L-0330) — diff kodu ~20 linii, przegląd własny; pomiar na żywo i tak
  w E5.
- Rotacja `docs/LEKCJE.md`, `docs/USTAWIENIA.md` i skrócenie `docs/STATE.md` (303 linie przy
  progu 300) — do „kończymy na dziś”.

**Do zrobienia przez człowieka:**

- Pomiar na żywo zakładki „Oszczędności” z rekordem Routera bez ceny (dwie przyczyny osobno) —
  w E5. *(rozstrzygnięte 2026-12-03: zrzut Łukasza z obiema przyczynami i liczbami, POMIAR_E5 wiersz 6)*

### 2026-12-02 — POPRAWKI_MODOW E4: Skrót raportu wydania

Autor: RelAI (Opus 5.5) + Lukasz

**Zrobione:**

- `core/tools/release-check.js`: flaga `--skrot` (z `--json`), funkcja `skrot()` eksportowana.
  Skrót niesie: rewizję, wersję, tryb wydania, komponent; bazę rdzenia; bazy **tylko modów ze
  zmianami** i liczbę pozostałych (`modyBezZmian`); propozycje z polami liczbowymi, pierwszym
  powodem (`powod`), liczbą powodów (`powodow`) i `uwagi` — każdy powód decyzji człowieka
  (BREAKING, „poziom niepewny”, usunięta komenda), żeby żaden nie zginął za pierwszym (rozszerzenie
  wobec „pierwszego powodu” z promptu, bo Krok 3 komendy kieruje te powody do człowieka); `zmiany`
  jako liczby plików na typ; kontrole z **pełnymi** `bledy` i `ostrzezenia`, `licznik`
  i `infoLiczba` zamiast `info` (Krok 2 komendy nie raportuje `info`, pełny `--json` zostaje do
  diagnozy); `pominiete`, `czerwone`, `kod` bez zmian. Pełny `--json` przy sukcesie bez zmian.
- Ścieżka błędu: błąd samych argumentów (np. `--rev` bez rewizji) przy `--json` wychodzi teraz
  jako `{ kod: 2, blad }` na stdout; dotąd szedł tekstem na stderr, bo `a` było puste w `catch`.
  Dotyczy też pełnego `--json` — bez tego punkt Weryfikacji „kod 2” nie dawał się spełnić; hook
  `pre-push` obsługuje obie postacie (11/11 zielonych).
- `core/process/tests/release-check.test.js`: trzy testy — każdy `bledy`/`ostrzezenia` pełnego
  JSON-u w skrócie, `czerwone`/`kod`/kod wyjścia równe (fikstura z dwiema czerwonymi kontrolami,
  kontrola pozytywna w teście); pola Kroku 2, `powod` = `powody[0]`, `uwagi` z „poziom niepewny”,
  skrót krótszy niż pełny; kod 2 (`--rev` nieznana — `blad` identyczny; `--rev` bez wartości —
  JSON).
- `.claude/commands/relai-release.md`: Krok 1 woła `--json --skrot`, zmierzony rozmiar i budżet
  zamiast „~10–15 KB”, lista czytanych pól zgodna ze skrótem, pełny `--json` opisany jako tryb
  diagnozy (zawężony `--tylko`/`--komponent`). Krok 6: warunek wejścia też na skrócie — czyta tylko
  `kod` i czerwienie, a pełny JSON rewizji z wieloma modami nie mieści się w wyniku.
- `docs/ARTEFAKTY.md`: `/relai-release` wersja 4. `docs/PULAPKI.md`: P-077 →
  `NIEAKTUALNA 2026-12-02` w nowej sekcji „Nieaktualne” (treść bez zmian).

**Zweryfikowane — jak dokładnie:**

- Start: model Opus 5.5, commit E3 `4a3a80a` w `git log`, `git status` tylko `.claude/launch.json`.
  Liczba wyjściowa `node --test core/process/tests/release-check.test.js`: 61/61 (106,5 s).
- Rozmiar przed zmianą (`FAKT`, znaki wyjścia, długość tekstu w Node): pełny `--json` drzewa
  roboczego 15 541 znaków (kod 0, 136,6 s); z `--szybko` 15 158 bajtów. Na `--rev v3.9.0` (rdzeń
  + dziewięć modów, przypadek P-077) pełny ma **30 184** znaki — ponad limit wyniku Bash;
  największe pole `zmiany` 14 507.
- Testy: trzy nowe czerwone z asercji przed kodem (`--skrot` najpierw jako sama flaga bez
  działania, żeby czerwień szła z asercji, nie z „nieznany argument”); po kodzie 3/3. Mutacje:
  `bledy.slice(1)` → czerwony („walidator”), `uwagi.slice(1)` → czerwony („relai”), przywrócone.
  Całość 64/64, 0 fail (121,4 s).
- Prawdziwe repo, pełny przebieg (bez `--szybko`): `--json --skrot` przeczytany **jednym** wynikiem
  Bash bez obcięcia, `czerwone` 0, `kod` 0, testy rdzenia 775/775; pełny `--json` tego samego
  drzewa: `czerwone` 0, `kod` 0, 15 884 znaki. Skrót: 10 376 znaków (drzewo robocze), **11 503**
  na `--rev v3.9.0` — budżet 20 000 znaków wyjścia (2/3 limitu ~30 000), polecenie
  `node core/tools/release-check.js --json --skrot | wc -m` (10 415 po zmianach dokumentów).
- Kod 2: `--json --skrot --rev` → `{ "kod": 2, "blad": "--rev bez rewizji" }`, kod wyjścia 2.
- `git grep -n "10–15 KB" -- .claude/commands` → 0 trafień; ARTEFAKTY `/relai-release` wersja 4.
- P-077: porównanie linii usuniętych i dodanych w `git diff docs/PULAPKI.md` bez nagłówków —
  10/10, identyczne. Pierwsza wersja porównania (`grep '^-[^-]'`) dała 6/10: wzorzec gubi linie
  `- **…**` (w diffie zaczynają się od `--`) — liczności obu stron to wychwyciły (L-0345, L-0346).
- `validate-adapters.js` → „spojne”; `release-pre-push.test.js` 11/11.
- Katalog roboczy `.claude/relai/work/POPRAWKI_MODOW/E4/`: przed 0 plików, w trakcie 5 (80 KB:
  `dlugosc.cjs` i cztery raporty JSON), po „tak” Łukasza 0. Spoza katalogu: tymczasowe worktree
  `relai-release-check-*` w `%TEMP%` z przebiegów `--rev v3.9.0` — usunięte przez sam skrypt
  (`git worktree list` pokazuje tylko repo).

**Świadomie odłożone:**

- `--skrot` bez `--json` jest ignorowany (raport tekstowy i tak jest krótki) — bez komunikatu.
- Przegląd kodu przez agenta (L-0330) — diff kodu ~40 linii, przegląd własny; zachowanie
  potwierdzone testami i przebiegiem na prawdziwym repo.
- Rotacja `docs/LEKCJE.md`, `docs/USTAWIENIA.md` (6,4 KB przy progu 6 KB) i skrócenie
  `docs/STATE.md` (306 linii przy progu 300) — do „kończymy na dziś”.

**Do zrobienia przez człowieka:** —

### 2026-12-03 — POPRAWKI_MODOW E5 (przerwany przed publikacją) i Aneks D

Autor: RelAI (Opus 5.5) + Lukasz

**Zrobione:**

- Pomiar na żywo zmian E1–E4 w jednej macierzy — [POMIAR_E5](plany/POPRAWKI_MODOW/POMIAR_E5.md),
  7/7 ZGODNY: Browser 0 hand-back i rekord opisu raz; Input Router „gotowe” zostawia wcześniejszą
  prośbę, „gotowe, a teraz …” jest prośbą; Effort bez stopki przy poziomie bazowym (zmiana na
  bazowe i `keep`), stopka „low” przy nadpisaniu; panel: „Bez ceny modelu w cenniku: 1 rekord.”
  i „Bez podziału cache …: 18 rekordów.” równe instrumentowi; skrót `/relai-release` 10 396 znaków
  jednym wynikiem. Kopie czterech modów w dev-mods, instalacja wyłączona lokalnie za zgodą
  Łukasza i przywrócona (`diff` ustawień pusty), rekord sztuczny Routera dopisany i usunięty.
- `/relai-release` Kroki 1–4: raport zielony; numery po „Wszystkie, relai 3.10.0” (H2 —
  raport proponował minor, bo E4 to `feat`): `relai` 3.10.0, `relai-panel` 0.23.1,
  `relai-browser`/`relai-input-router`/`relai-model-router` 0.1.1, `relai-effort` 0.2.1,
  `relai-research` 0.1.2 — 17 zmian w manifestach skryptem, dokumenty narzędziem Edit
  (README, `relai-update.md`, `new-project.md`, `history.md` + generator Codeksa, KOMENDY,
  Cursor README, ARTEFAKTY v30/v18/v16, STATE, CLAUDE/AGENTS, USTAWIENIA, fikstura ewaluacji),
  fakty i build strony; szkic notatek EN. Ponowny raport: 0 czerwonych, 0 ostrzeżeń; `--wydanie`
  kod 0.
- Przed walidacją i commitem Łukasz zgłosił brak komend modów w panelu → **Aneks D**
  („Aneks do planu, wstrzymać wydanie”; wszystkie komendy modów; szary wpis z linią instalacji;
  osobna sekcja „Mody” w pomocy; nowy etap E6 w świeżej sesji). E6 `GOTOWY DO STARTU`
  z [PROMPT_ETAP_6](plany/POPRAWKI_MODOW/PROMPT_ETAP_6.md); E5 `W TOKU`, sekcja „Wznowienie po
  Aneksie D” w `PROMPT_ETAP_5.md`.

**Zweryfikowane — jak dokładnie:**

- `count-handback.cjs`: kontrola pozytywna c514d1b8 → 1, ta sesja 0 przed zrzutem, po nim i po
  przywróceniu. Instrument panelu `oczekiwane-oszczednosci.mjs` (rdzeń panelu na prawdziwym
  rejestrze) przeliczony w chwili zrzutu.
- `validate-adapters.js` → „spojne”; generator Codeksa `--verify` spójny; testy strony 396/0;
  `release-check --json --skrot` po naprawach kod 0, 9 696 znaków; `--wydanie` kod 0, 9 710.
- `git grep -F "3.9.1"` po naprawach: tylko zapisy historyczne (historia, ARTEFAKTY, STATE).

**Świadomie odłożone:**

- Publikacja (walidacja, commit, tagi, push, `gh release`, marketplace, `plugin update`) — po E6.
- Lekcje: L-0347 (dziewiąta powtórka `cd <repo>`), L-0348 (pomiar Routera na `docs/*.md`).

**Do zrobienia przez człowieka:** decyzja o lokalnym commicie stanu E5 przed startem E6 (inaczej
E6 zastaje niezacommitowane zmiany E5 — R5). — ROZSTRZYGNIĘTE 2026-12-03: commit `c9d9fef` przed
startem E6; E6 zastał drzewo czyste poza `.claude/launch.json`.

### 2026-12-03 — POPRAWKI_MODOW E6: Komendy modów w panelu (Aneks D)

Autor: RelAI (Opus 5.5) + Lukasz

**Zrobione:**

- `core/panel/commands.mjs` (+ kopia `panel/hooks/core/` przez `sync-panel-core.js`): `MODS`
  (8 modów: co robi, kiedy użyć, linia instalacji), `MOD_FORMS` (10 formularzy — `relai-agents`,
  `relai-cache-keeper` z `-keepwarm` i `-handoff`, `relai-mods`, `relai-browser`,
  `relai-input-router`, `relai-model-router`, `relai-effort`, `relai-research`), `modOf`,
  `checkModForms`; `formOf` widzi oba zbiory. Wybór techniczny: osobna lista z polem `mod`, opis
  i `argumentHint` przepisane z rejestracji co do znaku; pola z parserów `command.run` modów.
  Aliasy i `/relai-panel` bez formularzy.
- Zakładka „Komendy”: grupa „Mody” **zwinięta domyślnie** (decyzja Łukasza 2026-12-03 — 10 otwartych
  wierszy wydłużało zakładkę z 1213 do ok. 1853 px); mod obecny w `$.command.list()` → „Otwórz”
  i formularz tym samym torem co RelAI; nieobecny → szary wpis z linią instalacji, bez przycisku.
  `hasRelai` liczy tylko komendy pluginu `relai`. „Formularz” z Pomocy rozwija grupę.
- Zakładka „Pomoc”: sekcja „Mody” (8 wierszy, komendy z „Formularz”, mod nieobecny szary z linią
  instalacji), wyszukiwarka obejmuje mody; sekcja stoi też przy braku `docs/KOMENDY.md`.
- Testy: `core/panel/tests/mod-forms.test.js` (6 — zgodność z rejestracjami w kodzie modów,
  lista z marketplace, linie instalacji w README, dokładny tekst komend), `panel/hooks/mod-forms.test.ts`
  (9), `narrow.test.ts` mierzy wiersz modu obecnego i szary we wszystkich progach szerokości,
  budżet wysokości w `pane-v2.test.ts` 1213 → 1273 px z adnotacją.
- Po przeglądzie kodu (subagent, 0 HIGH/MEDIUM, 2 LOW) przed pomiarem: wzorce `prog`/`progi`
  odrzucają wartości, których nie przyjmie `applySetting`; pytanie Research nie może być słowem
  ustawienia ani zaczynać się od „deep ”/„model ”.
- Pomiar na żywo — [POMIAR_E6](plany/POPRAWKI_MODOW/POMIAR_E6.md), 4/4 ZGODNY. README: wiersz
  `relai-panel` mówi o formularzach i pomocy modów (numer bez zmian).

**Zweryfikowane — jak dokładnie:**

- `git status --short` na starcie: tylko `?? .claude/launch.json` (+ `STATUS.md` po wpisie
  „rozpoczęty”); `launch.json` nietknięty do końca.
- Test zgodności: 10 rejestracji w kodzie modów = 10 formularzy (FAKT, `node`); kontrola pozytywna
  — plik `effort/hooks/zz-plant.ts` z fikcyjną rejestracją → 2 testy czerwone, plik usunięty, 6/0,
  `git status effort/` pusty.
- `node --test core/panel/tests/*.test.js` 265/0 → 271/0; `plugin test panel` 225/0 → 234/0;
  mutant układu (szary wpis w wierszu zamiast kolumny) → 1 czerwony, cofnięty.
- `sync-panel-core --check` zgodne; `validate-adapters` „spojne”; `plugin validate panel`
  „Validation passed with warnings” — ostrzeżeń 477 (HEAD w worktree) → 498, ta sama klasa (brak
  deklaracji `.mjs`, niejawne `any`; ścisły TypeScript poza planem).
- Dowody negatywne: `git diff --stat` `docs/KOMENDY.md`, `SPEC_KOMENDY.md`, `relai-update.md` pusty;
  0 linii `"version"` w diffie manifestów.
- Katalog roboczy `.claude/relai/work/POPRAWKI_MODOW/E6/`: 6 plików, 72 KB → skasowany po „tak”
  (0); kopia `~/.claude/dev-mods/8f337323-…/relai-panel` usunięta po pomiarze.
- Ryzyka C1 (API modów) i C8 (zasłanianie paska) przejrzane — bez zmiany: E6 nie dotyka paska,
  silnik 2.1.332 bez zmian API w tym etapie.

**Świadomie odłożone:**

- Pytanie Research w formularzu nie może zaczynać się od słów ustawień — ograniczenie parsera
  modu, nie panelu; kod modu zamknięty w tym etapie.
- Ikony i nagłówki Kalam dla modów (fallback: kropka i krój powierzchni) — wygląd poza zakresem.
- Lekcje: L-0349 (podmiana w dokumencie z backtickiem skryptem w powłoce), L-0350 (oczekiwany
  wynik w instrukcji dla człowieka zgadnięty, nie policzony).

**Do zrobienia przez człowieka:** —

### 2026-12-03 — POPRAWKI_MODOW E5: wydanie 3.10.0 i zamknięcie planu

Autor: RelAI (Opus 5.5) + Lukasz

**Zrobione — etap E5 (wznowienie po E6):**

- `/relai-release` od Kroku 1: skrót `--json --skrot` jednym wynikiem (kod 1, 1 czerwona
  `readme-komendy` + ostrzeżenie `podbicie` `relai-panel` 0.23.1 < 0.24.0). Czerwień fałszywa:
  wiersz `relai-panel` w README z E6 mówił „dziesięciu komend modów”, a kontrola czyta każde
  „N komend” jako liczbę komend RelAI. Decyzje Łukasza: „Przeredaguj README (Rekomendowane)” →
  „formularzami szesnastu komend RelAI i dziesięciu poleceń modów”; „0.24.0 (Rekomendowane)”.
- Naprawy: `relai-panel` 0.24.0 w `panel/.claude-plugin/plugin.json`, wpisie marketplace, README,
  `STATE.md`, `CLAUDE.md`/`AGENTS.md`; opis modu w obu manifestach o formularzach poleceń modów;
  wpis historii 3.10.0 z E6, generator Codeksa, fakty i strony `site/`, notatki EN z E6;
  `AGENTS.md` zsynchronizowany z `CLAUDE.md` (rozjazd zgłoszony przez hook startu).
- Krok 6 ⚑ po kolei, każdy po osobnym „tak”: commit `7bfab91` („Tak, commituj”); siedem tagów
  `v3.10.0`, `relai-panel-v0.24.0`, `relai-browser-v0.1.1`, `relai-input-router-v0.1.1`,
  `relai-model-router-v0.1.1`, `relai-effort-v0.2.1`, `relai-research-v0.1.2` („Tak, taguj”);
  push tagów („Tak, pushuj tagi”) — `pre-push` przepuścił wszystkie (rdzeń 115,3 s, mody 5–16 s);
  `gh release create v3.10.0` („Tak, utwórz wydanie”); `git push origin main` („Tak, pushuj
  main”, `7cec32b..7bfab91`); `marketplace update` („Tylko marketplace update”); `plugin update`
  siedmiu pluginów („Tak, aktualizuj”); `--scope user` dla trzech (P-062, „Tak, --scope user”).
- Odbiór: `/reload-plugins` i panel — Łukasz: „wygląda tak, jak wyglądało to podczas naszych
  testów (…) akceptuję tak jak jest teraz” (= „ok”).

**Dowiezione vs plan:** plan (5 etapów, jedno wydanie w E5) przewidywał poprawki Browsera
(hand-back), Input Routera („gotowe”), Effort (`from`), README modów, P-077 i drobne LOW — wszystko
dowiezione i wydane w 3.10.0. Ponad plan: Aneks A (test kontraktu Research), Aneks B (stopka
Effort tylko przy realnym nadpisaniu — wykryte pomiarem E2), Aneks C (zdanie o `from` w opisie
Effort), Aneks D (etap E6 — formularze poleceń modów w panelu przed publikacją). Nic z zakresu
nie przepadło; poza planem zgodnie z planem: render filmu z zakładką „Oszczędności” i uwagi
ścisłego TypeScriptu z `plugin validate`.

**Zweryfikowane — jak dokładnie:**

- Raport Krok 1: 9 341 zn. w `--wydanie` po naprawach (pierwszy przebieg ~10,3 tys.), bez obcięcia;
  `--wydanie` → `czerwone` 0, `kod` 0; testy rdzenia 781/781, strony 396/396, `plugin-test` 6 modów.
- `plugin validate` binarką 2.1.332 (`$CLAUDE_CODE_EXECPATH`): rdzeń i sześć modów „✔ Validation
  passed with warnings”. Ostrzeżenia: rdzeń — `CLAUDE.md` w korzeniu nie ładuje się jako kontekst
  pluginu, skan plików systemowych tylko pierwszych 20 000 pozycji; mody — uwagi ścisłego
  TypeScriptu (panel: TS2345 ×218, TS7016 ×136, TS7006 ×109 i drobne), README brane z korzenia
  repo, reguły katalogu dla modułów hooków.
- `gh release view v3.10.0` — opublikowane, nie szkic; workflowy na `7bfab91`: „Testy” success
  (3 min 1 s), „Strona” success (30 s).
- `release-verify --sesja`: pliki 7/7 zgodne z tagami (rdzeń 1760/1760, panel 66/66, 0 rozjazdów);
  sesja najpierw 3/7 czerwona (wpis `user` na starych wersjach), po `--scope user` 7/7 zgodne,
  kod 0.
- `validate-adapters.js` → „spojne”; `release-check.test.js` 64/64.
- Katalog roboczy `.claude/relai/work/POPRAWKI_MODOW/` przed: 3 pliki / 4 078 B (E5), po: 0 —
  skasowany po „Tak, skasuj”. Poza katalogiem: kopii `relai-*` w `~/.claude/dev-mods/` 0,
  worktree `relai-release-check-*` w `%TEMP%` 0; notatki `.claude/relai/work/WYDANIE/3.10.0/` zostają
  (jak notatki poprzednich wydań).
- Przegląd ryzyk: C1 (API modów) — bez zmiany poziomu, 3.10.0 wymaga silnika 2.1.332 dla
  `relai-browser`; C8, C10 — bez zmian. Skan Trivy pominięty: repo bez zmian zależności w tym planie
  (lockfile nietknięty; ostatni skan w MODY_OSZCZEDZANIA).

**Świadomie odłożone:**

- Próbna instalacja jednego modu linią z README w obcym projekcie (zakres E5 pkt 3): linia
  zmierzona w E3 i E6, mody stoją lokalnie w ExpensesManager i TargiKielce — bez osobnej próby.
- Ikony wierszy modów w panelu (dziś kropki) — uwaga Łukasza przy odbiorze; bez nowego wydania.
- Krok 6.8 `/relai-release` z warunkiem `--scope user` (L-0351) — zmiana artefaktu poza E5.
- Kontrola `readme-komendy` nadal liczy każde „N komend” w README — obejście redakcją; poprawka
  instrumentu z testem tylko, gdy wróci.
- Lekcja: L-0351 (powtórka L-0306 — `plugin update` bez `--scope user`).

**Do zrobienia przez człowieka:**

- Restart aplikacji desktop dla sesji otwartych przed `plugin update` (P-005) — świadomie otwarte,
  przeniesione do `docs/STATE.md`, „Co dalej”.
- Aktualizacja wpisów lokalnych pluginów w innych projektach (ExpensesManager, TargiKielce i inne)
  — świadomie otwarte, przeniesione do `docs/STATE.md`, „Co dalej”.

### 2026-12-03 — Rotacja dokumentów: lekcje, STATE, ustawienia

Autor: RelAI (Opus 5.5) + Lukasz

**Zrobione:**

- Na zgodę Łukasza („Tak, rotacja”) po raporcie hooka startu (trzy dokumenty ponad progami),
  procedurą `document-rotation.md` / `SPEC_ARCHIWUM.md`, dwie fazy z sumą.
- **Lekcje:** L-0309 … L-0328 (20 lekcji) →
  [LEKCJE_L-0309_L-0328.md](archiwum/lekcje/LEKCJE_L-0309_L-0328.md), suma `90363ed10d9dcdc1`
  (faza 1: archiwum odczytane z dysku, suma równa). Zostają 23 lekcje (L-0329 … L-0351; 20
  najnowszych nietykalnych). Waga bez „Zasad aktywnych” 38,1 → 21,1 KB (próg 50, cel < 30);
  plik 75 615 → 58 477 B; liczba lekcji 43 → 23 (próg 40, cel < 24).
- **STATE:** 305 → 286 linii, bez archiwum — skrócone „Co dalej” (wyniki POMIAR_E10 nr 23 i 26
  stoją w archiwum MODY_OSZCZEDZANIA i we wpisach 2026-12-02; zamknięte pozycje `/relai-release`
  i `outOfScope` audytu modów usunięte — rozstrzygnięte 2026-11-11 i w POPRAWKI_MODOW E4) oraz dwa
  punkty „Co działa” (KONTEKST_STARTU, OPTYMALIZACJA_PO_AUDYCIE — szczegóły w ich archiwach).
- **Ustawienia:** 2 wiersze „Ustawień wycofanych” (`Sposób wykonania planów` z 2026-08-07,
  `Instalacja pluginu w trakcie budowy` z 2026-08-07) →
  [USTAWIENIA_2026-12-03.md](archiwum/ustawienia/USTAWIENIA_2026-12-03.md), suma
  `d5c6f51fa2fb0b0a`; plik 6 596 → 6 274 B. Rotacja zatrzymała się na wierszach nietykalnych
  (trzy `Budżet startu sesji`, `Profil projektu`), 130 B ponad progiem 6 KB; decyzja Łukasza
  („Skróć wiersz filmu”): żywy wiersz `Kierunek filmu` przepisany zwięźlej — decyzja bez zmian,
  szczegóły fontów i ruchu we wzorcu klatki i w `tokeny.ts` (pełne brzmienie w historii gita,
  commit `745a55d`); plik 6 274 → 5 931 B, poniżej progu.

**Zweryfikowane — jak dokładnie:**

- Skrypty rotacji z katalogu scratchpad sesji (Write, nie `node -e`): suma fragmentu w żywym pliku
  = suma treści archiwum odczytanej z dysku, inaczej kod 3 bez zmiany żywego pliku; oba kody 0.
- `validate-adapters.js` → „spojne”; `wc -l docs/STATE.md` → 286.

**Świadomie odłożone:** —

**Do zrobienia przez człowieka:** —

### 2026-12-03 — Plan LEKKA_INSTALACJA (G1) do akceptacji

Autor: RelAI (Opus 5.5) + Lukasz

**Zrobione:**

- Na prośbę Łukasza („Tak, przygotuj plan”) po wyjaśnieniu G1: dwie rundy wywiadu. Decyzje:
  „B — podkatalog (Rekomendowane)”, „Narzędzie sprzątające”, „Opus 5.5 w Claude Code
  (Rekomendowane)”, „Żywe przepiąć, historia bez zmian (Rekomendowane)”; potem „Grupa
  w /relai-clean + przycisk w kokpicie (Rekomendowane)”, „Niewskazywane przez żaden wpis
  (Rekomendowane)”, „Pomiar na żywo w Codeksie (Rekomendowane)”.
- [PLAN.html](plany/LEKKA_INSTALACJA/PLAN.html) (10 sekcji, diagram, symulator zajętości cache)
  i [STATUS.md](plany/LEKKA_INSTALACJA/STATUS.md): 5 etapów — E1 pomiar przejścia aktualizacji
  z `"./"` na `"./plugin"` (bramka), E2 sprzątanie cache, E3 przenosiny i narzędzia repo, E4 Codex
  i Cursor, E5 dokumenty i wydanie; 5–8 sesji (SZACUNEK). Linia „Aktywny plan” w `CLAUDE.md`
  i `AGENTS.md`, `STATE.md`.

**Zweryfikowane — jak dokładnie:**

- Fakty planu zmierzone 2026-12-03: cache 3.10.0 121 MB, sześć wersji 117–121 MB, klon
  marketplace 207 MB (`du`); 1762 pliki śledzone; `session-context.js` liczy korzeń trzy poziomy
  w górę od `adapters/claude-code/hooks/`; wpisy `installed_plugins.json` wskazują 3.6.0–3.10.0,
  3.9.1 niewskazywana; 32 żywe dokumenty z `node core/…` / `node adapters/…` (`git grep`).
- Builder szablonu: 6 reguł `@font-face`, 217 KB, zero znaczników i adresów sieciowych; podgląd
  w przeglądarce: symulator 2178 / 784 / 10 MB zgodny ze wzorem, przeliczenie po zmianie pola,
  notka się rozwija, 0 px przewijania w poziomie przy 375 px, konsola bez błędów.

**Świadomie odłożone:** `PROMPT_ETAP_1.md` — powstaje przy akceptacji (D-34).

**Do zrobienia przez człowieka:** akceptacja planu albo poprawki przed nią. *(rozstrzygnięte
2026-12-03: Łukasz — „Akceptuję”)*

### 2026-12-03 — Plan LEKKA_INSTALACJA zaakceptowany

Autor: RelAI (Opus 5.5) + Lukasz

**Zrobione:**

- Łukasz: „Akceptuję” — bez poprawek, więc bez Aneksu A. Plan zamrożony (D-33):
  `STATUS.md` → ZAAKCEPTOWANY 2026-12-03, E1 → GOTOWY DO STARTU.
- [PROMPT_ETAP_1.md](plany/LEKKA_INSTALACJA/PROMPT_ETAP_1.md) wg `SPEC_PROMPT_ETAPU.md`: pomiar
  przejścia na marketplace próbnym `relai-pomiar` w `os.tmpdir()` (commit A = drzewo `v3.10.0`,
  commit B = układ `plugin/`, wersja sztuczna 3.10.99), odczyty A/B/C świeżą sesją `claude -p`,
  każda zmiana w `~/.claude` jako ⚑; `/effort high`.
- Tabela ryzyk: I1 (przejście aktualizacji) i I2 (ciche przepuszczenia narzędzi wydania) —
  ryzyka R1 i R2 planu.
- Nagłówek `PLAN.html` (status) i linia „Aktywny plan” w `CLAUDE.md`/`AGENTS.md`, `STATE.md`.

**Zweryfikowane — jak dokładnie:** odsyłacze promptu istnieją (P-024, `SPEC_PULAPKI.md`,
zakresy linii `session-context.js` i `PROMPT_ETAP_2.md` planu OPTYMALIZACJA_PO_AUDYCIE); kopia
`AGENTS.md` zgodna z `CLAUDE.md` od pierwszej sekcji `##`.

**Świadomie odłożone:** —

**Do zrobienia przez człowieka:** start E1 w świeżej sesji (`/relai-stage LEKKA_INSTALACJA E1`).

### 2026-12-18 — Plan ZAKRES_TESTOW utworzony, przegląd spraw przeterminowanych

Autor: RelAI (Fable 5.2) + Lukasz

**Zrobione:**

- Przegląd spraw „Czeka na człowieka” (6 pozycji ponad 30 dni, dwie partie pytań). Odroczone
  o 30 dni: jeden katalog `skills/` (odroczeń: 2), PANEL_CODEX E1 — próba przycisków (2), lista
  rdzeni rozstrzygnięcia (3), werdykt `ask` ochrony konfiguracji (3). Rozstrzygnięte: ryzyko R2
  zostaje zamknięte — przesłanka była nieaktualna, następcą jest P2; ponowna instalacja pre-commita
  — zamknięte decyzją Łukasza, instalacja zostaje czynnością człowieka w danym projekcie.
- Plan [ZAKRES_TESTOW](plany/ZAKRES_TESTOW/PLAN.html) z [STATUS.md](plany/ZAKRES_TESTOW/STATUS.md),
  status DO AKCEPTACJI: pięć zasad testowania z doświadczenia ExpensesManager (E10 planu
  SKRZYNKA_ZNALEZISK) — zakres przed uruchomieniem, mapa sekcji, bez pełnego zestawu po drobnej
  zmianie, aktualność testów, TDD zakresowo. 6 etapów, 7–10 sesji (SZACUNEK), jedno wydanie w E6.
- Wywiad, dwie rundy po cztery pytania. Ustalenia: mapa w osobnym `docs/TESTY.md`; reguły +
  narzędzie `test-scope.js` + hook ostrzegający; dowód przebiegu w pliku lokalnym i w dzienniku;
  zasady dla każdego projektu z testami (wymaga aneksu do D-25); migracja „`/relai-update` + szkic
  mapy przy pierwszym kodzie”; adaptery Claude Code i Codex, Cursor odłożony; plan idzie przed
  LEKKA_INSTALACJA; wykonawca Opus 5.5 w Claude Code.
- Linia „Aktywny plan” w `CLAUDE.md` i `AGENTS.md` oraz `STATE.md`: aktywny ZAKRES_TESTOW,
  LEKKA_INSTALACJA czeka.

**Zweryfikowane — jak dokładnie:** stan wyjściowy planu odczytany z drzewa `f1aca41` (numery linii
`session-context.js` 243–248, `debugging.md` 55–57, `crew.js` 80–92 i 120–123; 165 plików
`*.test.*` z `git ls-files`; 20 katalogów skilli Codeksa; 15 hooków Claude Code). `zbuduj.js` →
kod 0, 6 reguł `@font-face`, zero niewypełnionych znaczników, zero adresów sieciowych. Plik otwarty
w przeglądarce: 10 sekcji, 21 bloków zwijanych, notka się rozwija, diagram bez tekstu poza
kartkami, 0 px przewijania w poziomie przy 1009 px i przy 375 px. Skrót startu po zmianie linii
wskazuje `STATUS.md` nowego planu.

**Świadomie odłożone:** `PROMPT_ETAP_1.md` — powstaje przy akceptacji (D-34). Adapter Cursora
(ryzyko 9 planu). Przełącznik „Zakres testów” w `relai-panel` (sekcja 9 planu). Symulator w planie
— plan nie ma wyliczeń, którymi da się pokręcić. Adnotacje rozstrzygnięcia przy wpisach źródłowych
w archiwum dziennika — zostały przy pozycjach w sekcji „Czeka na człowieka”, jak 2026-11-11.

**Do zrobienia przez człowieka:** akceptacja planu ZAKRES_TESTOW albo poprawki przed nią
*(rozstrzygnięte 2026-12-18: Łukasz — „Akceptuję”)*; dziewięć
spraw z sekcji 9 planu ma własne terminy (pierwsza blokująca: lista prefiksów Bash załogi przed E4).
Start E1 planu LEKKA_INSTALACJA z wpisu 2026-12-03 czeka na wydanie ZAKRES_TESTOW. Lista modeli
`claude-code` ma 38 dni przy progu 7 — `/relai-models`.

### 2026-12-18 — Plan ZAKRES_TESTOW zaakceptowany

Autor: RelAI (Fable 5.2) + Lukasz

**Zrobione:**

- Łukasz: „Akceptuję” — bez poprawek, więc bez Aneksu A. Plan zamrożony (D-33):
  `STATUS.md` → ZAAKCEPTOWANY 2026-12-18, E1 → GOTOWY DO STARTU.
- [PROMPT_ETAP_1.md](plany/ZAKRES_TESTOW/PROMPT_ETAP_1.md) wg `SPEC_PROMPT_ETAPU.md`:
  `SPEC_TESTY.md`, `core/process/test-scope.js` z testami pisanymi przed kodem, rejestracja
  w `NARZEDZIA` i `MANIFEST.json`, `docs/TESTY.md` repo RelAI, dogfooding; 17 punktów Weryfikacji;
  `/effort high`.
- Tabela ryzyk: ZT1 (zakres pomija test), ZT2 (model omija regułę), ZT3 (allowlista Bash załogi)
  — ryzyka 1, 2 i 3 planu.
- Nagłówek `PLAN.html` (status) i linia „Aktywny plan” w `CLAUDE.md`/`AGENTS.md`, `STATE.md`.

**Zweryfikowane — jak dokładnie:** komendy z Weryfikacji promptu, które istnieją dziś, uruchomione
na drzewie `f1aca41`: trzy pliki testów startu → 33 z 33; `node --test "core/process/tests/*.test.*"`
→ 439 z 439, 155 s; `validate-adapters.js` → kod 0; `release-check.js --szybko --tylko mapa` →
`mapa` zielona na 1765 plikach, `diff` czerwona przez cztery nieśledzone pliki `.obsidian/`.
Zakresy linii z promptu odczytane (`session-signals.js` 178–215, `MANIFEST.json` 115–170
i 195–250, `rotate.js` 1–40). Skrót startu pokazuje `STATUS.md` nowego planu z E1 `GOTOWY DO
STARTU` i wiersze ZT1–ZT3; kopia `AGENTS.md` zgodna z `CLAUDE.md` od pierwszej sekcji `##`;
`git status -- adapters core` puste.

**Świadomie odłożone:** nieśledzony katalog `.obsidian/` czerwieni kontrolę `diff` w
`release-check` — zastany przed tą sesją, poza zakresem planu. Plan mówi o „wierszach
`release-map.json` dla nowych plików”, a wzorce `core/process/**` i `core/templates/**` już je
obejmują — prompt E1 każe to dowieść kontrolą zamiast dopisywać wiersze; aneks niepotrzebny,
dopóki kontrola nie wskaże pliku bez typu.

**Do zrobienia przez człowieka:** start E1 w świeżej sesji na Opus 5.5
(`/relai-stage ZAKRES_TESTOW E1`). Decyzja, co z `.obsidian/` (wpis w `.gitignore` albo wiersz
mapy wydania) — przed wydaniem w E6.

### 2026-12-18 — Audyt promptów: konfiguracja sesji i źródła RelAI

Autor: RelAI (Fable 5.2) + Lukasz

**Zrobione:**

- Dwa przebiegi procedury `prompt-audit` (Claude Code 2.1.349): konfiguracja ładowana w sesji
  oraz źródła RelAI (`adapters/claude-code/`, `core/prompt/`, `crew.js`, specyfikacje, listy
  modeli). Modele docelowe na życzenie Łukasza: Opus 5.5, Fable 5.2, Sonnet 5.5 i Haiku 5.5 naraz.
- Raport: [AUDYT_PROMPTOW_2026-12-18.md](AUDYT_PROMPTOW_2026-12-18.md) — 17 znalezisk w źródłach
  (S1–S17), 11 kolizji z otoczeniem (K1–K11), 8 propozycji mechanizmów (M1–M8), 20 znalezisk
  konfiguracji sesji. Źródeł, pluginu ani plików w `~/.claude` nie zmieniono.

**Zweryfikowane — jak dokładnie:** odczytem plików i wyszukiwaniem wzorców; kod projektu nie był
uruchamiany (wymóg procedury), historia gita pominięta (`extensions.worktreeconfig` w
`.git/config`). Fakty o repo sprawdzone wprost: nazwy w zakresach reguł nakładki kontra
`adapters/claude-code/MODELE.md:34-37`; `doc-sync-reminder.js:25` kontra `relai-core/SKILL.md:61`;
D-25 i D-80 w `docs/DECYZJE.md:38, 93`. Wpływu żadnej zmiany nie zmierzono.

**Świadomie odłożone:** wdrożenie znalezisk. M1, M3 i M4 dotykają plików planu ZAKRES_TESTOW
(zdanie hooka startu, `SPEC_PROMPT_ETAPU.md`) — plan jest zamrożony, więc aneks albo osobny plan.
Bez pełnej lektury zostało 13 plików doczytywanych `relai-core`, 6 plików `relai-planning`,
15 komend i 22 specyfikacje (sam skan wzorców); `nakladka-openai.md` i `docs/LEKCJE.md` poza audytem.

**Do zrobienia przez człowieka:** decyzja, jak wdrożyć (aneks do ZAKRES_TESTOW, osobny plan po nim
albo odnoga); decyzja o bramce modelu w prompcie etapu (S7); ponowny pomiar wyzwalaczy na bieżącej
liście modeli (S11, przebieg płatny); porządki w `~/.claude/rules` i `~/.claude/agents` (sekcja 8
raportu) — poza repozytorium.

### 2026-12-18 — Plan scalony TESTY_I_SPOJNOSC utworzony

Autor: RelAI (Fable 5.2) + Lukasz

**Zrobione:**

- Na prośbę Łukasza („scalić, nie aneksować”) powstał plan
  [TESTY_I_SPOJNOSC](plany/TESTY_I_SPOJNOSC/PLAN.html) ze
  [STATUS.md](plany/TESTY_I_SPOJNOSC/STATUS.md), status `DO AKCEPTACJI`: 12 etapów, 15–21 sesji
  (SZACUNEK), Opus 5.5 w Claude Code, wydania 3.11.0 (po E9) i 3.12.0 (po E12), wydanie modu
  `relai-input-router` w E2.
- Plan przejmuje ZAKRES_TESTOW w całości. Sześć kart wariantów mechanizmu, punkty 1–10 rozwiązania
  z diagramem i 15 przypadków brzegowych przeszły bez zmian merytorycznych (jedna poprawka numerów
  etapów w punkcie 6). Dopisane: 5 założeń spójności, 4 warianty składu planu, punkty 11–16
  rozwiązania, tabela właścicieli plików wspólnych, 9 ryzyk (razem 20), 10 przypadków brzegowych
  (razem 25), 17 spraw dla człowieka.
- Wywiad, dwie rundy: wszystkie znaleziska razem z poprawką modu; bramka modelu „stop tylko przy
  słabszej klasie”; reguła pierwszeństwa plus raport w `/relai-audit`; dwa wydania, testy najpierw;
  pomiar na czterech modelach po 3 przebiegi; porządki w `~/.claude` po pierwszym wydaniu, poza
  planem; Cursor bez zmian; LEKKA_INSTALACJA po całym planie.
- Linia „Aktywny plan” w `CLAUDE.md` i `AGENTS.md` oraz `STATE.md`: ZAKRES_TESTOW pozostaje
  aktywny do akceptacji planu scalonego, ale jego E1 nie startuje do tej decyzji.

**Zweryfikowane — jak dokładnie:** `zbuduj.js` na nowym pliku → „znacznik już podmieniony”, kod 0;
brak niewypełnionych znaczników poza blokiem stylu; w przeglądarce 10 sekcji, 35 kart zwijanych,
12 tabel, zero zdublowanych identyfikatorów i zero przycisków bez celu; karta rozwija się po
kliknięciu; `scrollWidth` równy szerokości okna przy 1009 px i przy 375 px. Odwołania do numerów
etapów w przeniesionych blokach sprawdzone wyszukiwaniem — było jedno.

**Świadomie odłożone:**

- Zamiana planów (status ZAKRES_TESTOW → `CZĘŚCIOWO ZREALIZOWANY`, folder do archiwum, ryzyka
  ZT1–ZT3 w tabeli wyżej, nowy `PROMPT_ETAP_1.md`) — dopiero po akceptacji planu scalonego.
- Szablon planu HTML obraca sekcje o 0,3°; sekcja wyższa niż ok. 6700 px wystaje wtedy poza okno
  (tu sekcja 5, 8627 px, o 5 px). W tym pliku sekcja 5 ma wyłączony obrót atrybutem `style`;
  poprawka w szablonie `HTML_PLAN` nie była częścią zadania.
- S16 i S17 z audytu — poza planem (niska pewność, bez pomiaru).

**Do zrobienia przez człowieka:** akceptacja planu TESTY_I_SPOJNOSC albo poprawki przed nią.
Przy akceptacji osobno: skład pierwszego wydania (poprawki załogi i promptów etapów weszły do
3.11.0 — przyjęcie autora planu, szersze niż odpowiedź z wywiadu). Przed E3: brzmienie reguły
pierwszeństwa i limit sesji pomiarowych (ok. 200–250, SZACUNEK). Bez zmian czekają: `.obsidian/`
w `.gitignore`, commit raportu audytu i tego planu.

### 2026-12-18 — Plan TESTY_I_SPOJNOSC zaakceptowany, ZAKRES_TESTOW do archiwum

Autor: RelAI (Fable 5.2) + Lukasz

**Zrobione:**

- Łukasz zaakceptował plan („Akceptuję”) bez poprawek, razem ze składem pierwszego wydania.
  [STATUS.md](plany/TESTY_I_SPOJNOSC/STATUS.md): `ZAAKCEPTOWANY 2026-12-18`, E1 `GOTOWY DO STARTU`.
  Plan zamrożony; w sekcji 10 Aneks A z akceptacji.
- Aneks A: korekta tabeli plików wspólnych — lista narzędzi kopiowanych do projektu mieszka
  w `core/process/session-signals.js`, nie w `session-context.js`, więc E1 tego hooka nie otwiera;
  linki do starego planu przestawione na archiwum.
- Odchylenie fundamentalne starego planu wg `amendments.md`: ZAKRES_TESTOW dostał status
  `CZĘŚCIOWO ZREALIZOWANY 2026-12-18` i poszedł do
  [archiwum](archiwum/plany/ZAKRES_TESTOW/STATUS.md) (`git mv`, trzy pliki). **Dowiezione z niego:
  nic — żaden etap nie ruszył. Przepadło: nic** — warianty mechanizmu, punkty 1–10 rozwiązania,
  15 przypadków brzegowych i zakres sześciu etapów są w nowym planie (E1, E4, E5, E6 i E7, E8, E9).
- [PROMPT_ETAP_1.md](plany/TESTY_I_SPOJNOSC/PROMPT_ETAP_1.md) dla nowego planu: zakres E1 bez zmian
  wobec promptu starego planu; nowe są numery etapów w granicy zakresu, trzy decyzje (zastąpienie
  planu, tabela plików wspólnych, reguły globalne nie wyznaczają weryfikacji etapu), stan
  wyjściowy `725c09d` i opis promptu E2 (mod `relai-input-router`).
- Tabela ryzyk: ZT1–ZT3 przypisane do nowego planu z nowymi numerami etapów; doszło TS12 (reguła
  pierwszeństwa nie wygrywa albo wygrywa za szeroko). Linia „Aktywny plan” w `CLAUDE.md`
  i `AGENTS.md` oraz `STATE.md` wskazują TESTY_I_SPOJNOSC.

**Zweryfikowane — jak dokładnie:** `node core/tools/validate-adapters.js` → kod 0.
`node --test core/panel/tests/flow.test.js core/panel/tests/documents.test.js core/panel/tests/decisions.test.js`
→ 46 z 46 (te testy czytają foldery `docs/plany` i `docs/archiwum/plany`; pełnego zestawu nie
uruchamiałem — zmieniły się tylko dokumenty i położenie jednego folderu planu).
`release-check.js --szybko --tylko mapa` → `mapa` zielona (1768 plików, 0 bez wiersza), `diff`
czerwona, kod 1, wyłącznie przez cztery zastane pliki `.obsidian/`. `zbuduj.js` → kod 0.
`git diff --stat f1aca41 HEAD -- core adapters panel mods input-router .github package.json`
pusty, więc wartości bazowe z promptu E1 (zmierzone na `f1aca41`) są aktualne. Skrót startu
pokazuje nowy plan jako aktywny. `STATE.md` ma 297 linii przy progu 300.

**Świadomie odłożone:** poprawka szablonu `HTML_PLAN` (obrót wysokich sekcji); wiersz „Plany
zamknięte” w tabeli „Stan prac” zostaje przy 24 — ZAKRES_TESTOW jest w archiwum jako zastąpiony,
nie zrealizowany.

**Do zrobienia przez człowieka:** start E1 w świeżej sesji na Opus 5.5
(`/relai-stage TESTY_I_SPOJNOSC E1`). Przed E2: lista wzorców plików instrukcji dla modu
i numer jego wydania. Przed E3: brzmienie reguły pierwszeństwa i limit sesji pomiarowych.
Bez zmian czekają: `.obsidian/` w `.gitignore` i commit (raport audytu, nowy plan, archiwizacja
starego, dokumenty).

### 2026-12-18 — TESTY_I_SPOJNOSC E1: mapa testów i narzędzie zakresu

Autor: RelAI (Opus 5.5) + Lukasz

**Zrobione:**

- [`core/process/test-scope.js`](../core/process/test-scope.js) — biblioteka i CLI w jednym pliku,
  samowystarczalne: `plan` (zmienione pliki z sekcjami, zależne, komendy per rodzaj, pominięte
  z powodem, poza mapą, delegacja, szkic zdania; dopisuje decyzję), `record` (commit, migawka
  `git stash create`, odciski sekcji), `check`, `draft`. Kody: plan 0/2/3/4, record 0/3, check 0/1,
  draft 0/2. Odcisk sekcji = treść jej plików + odciski zależności + pliki wspólne rodzaju i pliki
  poza mapą. Plik stanu `.claude/relai/testy/przebiegi.jsonl`, linie `{"typ":"decyzja"…}`
  (`zbior`, `odciskZbioru`, `pelny`, `zamkniecie`, `komendy`) i `{"typ":"przebieg"…}` (`rodzaj`,
  `sekcje`, `komenda`, `kod`, `commit`, `migawka`, `odciski`) — format dla E5.
- [`core/process/tests/test-scope.test.js`](../core/process/tests/test-scope.test.js) — 29 testów
  na fixturze Git w `os.tmpdir()` (sekcje A, B zależna od A, C, Dokumenty): 1 zmiana w A → A i B,
  C pominięta; 2 plik poza mapą; 3 plik nieśledzony; 4 „Zawsze pełny zestaw”; 5 same dokumenty;
  6 plan → przebieg → record → plan; 7 record czerwony; 8 odcisk z zależnościami; 9 `--pelny`
  i `--zamkniecie`; 10 record bez pola; 11 uszkodzony plik stanu; 12–14 `check` (test bez wiersza,
  wzorzec bez trafienia, źródło bez sekcji); 15–17 kody 2/3/4; 18 nieznany rodzaj; 19 dwie komendy
  rodzaju dla sekcji; 20 nagłówek w innym brzmieniu; 21 CRLF; 22–23 `draft`; 24–27 dowody
  negatywne (pliki śledzone, komenda-pułapka, wzorzec z `..`, git bez powłoki); 28 kopia z prowizji
  startu; 29 przykład ze specyfikacji przez parser.
- [`core/templates/SPEC_TESTY.md`](../core/templates/SPEC_TESTY.md) + wiersz w
  `core/templates/README.md`; rejestr [ARTEFAKTY.md](ARTEFAKTY.md): SPEC_TESTY v1, README v4.
  Podpowiedzi komend: zmierzony tylko `node:test`; Vitest, Jest, pytest, `go test`, Playwright
  „niezmierzone” do E4 (decyzja Łukasza w kroku ⚑: żadnego runnera teraz).
- Rejestracja: wpis w `NARZEDZIA` (`core/process/session-signals.js`), `core/MANIFEST.json` —
  wpis `test-scope` i `uses` trzech adapterów. Testy przypięte do listy narzędzi i kosztu startu
  bez zmiany liczb (33 z 33 jak w bazie): żaden nie liczy wpisów `NARZEDZIA`.
- [`docs/TESTY.md`](TESTY.md) — mapa repo RelAI: 21 sekcji, 29 wierszy komend, 2 wzorce „Zawsze
  pełny zestaw”, 2 luki. Źródła sekcji to wszystkie pliki czytane przez jej testy (odczyt subagenta,
  37 odczytów plików testów): `validate-adapters.test.js` kopiuje całe drzewo robocze — własna
  sekcja „Spójność adapterów” zależna od wszystkich; testy panelu rdzenia czytają `git ls-files`
  po `docs/**` i haki wszystkich modów; mody `cache-keeper` i `research` mają drugą sekcję na pliki
  `.mjs`, których `plugin test` nie uruchamia.
- Lekcje: L-0352 (dziesiąta powtórka `cd <repo> &&`), L-0353 (pomiar modów binarką z PATH przed
  odczytem P-024). Indeks „Zasad aktywnych” bez zmian (15 z 15).

**Zweryfikowane — jak dokładnie:**

- Testy przed kodem: `node --test core/process/tests/test-scope.test.js` na szkielecie → 28 testów,
  28 czerwonych (19 `AssertionError`, 9 `TypeError` na pustym wyniku — żaden na składni ani braku
  modułu). Po implementacji 29 z 29 (doszedł test 19 z luki znalezionej przy mapie repo). Instrument
  testu 27 poprawiony po fałszywym trafieniu `RegExp.prototype.exec` (kontrola pozytywna w teście).
- Założenia 2 i 3a, kody 2/3/4, dowody negatywne, przykład specyfikacji, kopia w projekcie — testy
  1, 6, 12, 15–17, 24–26, 28, 29; dowód `git diff --stat` z testu 6 uruchomiony przez test, a na
  repo RelAI ręcznie (sekcja „Adapter Codex”) → kod 0, puste wyjście.
- Bezpieczeństwo: `git grep -n --untracked "shell: true" -- core/process/test-scope.js` → nic
  (`--untracked`, bo plik nieśledzony; kontrola pozytywna `spawnSync('git'` trafia w linię 67 —
  jedyne wywołanie procesu, tablica argumentów). Etap nie dodaje zależności.
- `node .claude/relai/tools/test-scope.js check` → kod 0: plików testów 170, objętych 170 (169
  śledzonych + nowy test). FAKT promptu „165 w 19 katalogach” liczył bez 4 plików `.cjs` skilla
  security-audit (`adapters/{claude-code,codex}/skills/security-audit/`) — dziś 169 w 21.
- Każda komenda mapy uruchomiona dosłownie: rdzeń procesu 466/468 (niżej), guardrails 33/33, panel
  rdzenia 271/271, Codex 28/28, Cursor 10/10, strona 396/396, kontrakt cache-keeper 1/1, research
  `.mjs` 7/7, dziewięć modów `"$CLAUDE_CODE_EXECPATH" plugin test` — panel 234, progress 51,
  cache-keeper 219, mods 92, browser 33, input-router 82, model-router 104, effort 38, research 67,
  wszystkie zielone; security-audit 92 z 130 (14 czerwonych, 24 pominięte — zastane: CLI Cloudflare
  wymaga `O_NOFOLLOW`, którego Node na Windows nie ma); film `npm --prefix … test` 35/37 (dwa
  zastane: manifest w worktree kotwicy `d917011`, zakładki wobec `pane-parts.tsx` z 2026-11-13;
  `git diff --stat HEAD -- panel/ docs/zasoby/film/ core/panel/` pusty). Z korzenia film padał
  jeszcze na `npx remotion ffmpeg` (katalog roboczy) — stąd `npm --prefix`.
- Dogfooding, pierwszy `plan` z kopii `.claude/relai/tools/test-scope.js` (kod 0; linia komendy
  rdzenia skrócona tutaj, w wyniku 39 plików):

  ```
  Zmienione pliki: 15 (.claude/launch.json, 4 × .obsidian/ -> Metadane repozytorium;
    core/MANIFEST.json -> Adapter Codex, Adapter Cursor; core/process/session-signals.js,
    core/templates/README.md, SPEC_TESTY.md -> Rdzeń procesu, Adapter Codex, Adapter Cursor;
    core/process/test-scope.js, tests/test-scope.test.js -> Rdzeń procesu;
    docs/ARTEFAKTY.md, LEKCJE.md, TESTY.md, plany/TESTY_I_SPOJNOSC/STATUS.md -> Panel rdzenia)
  Sekcje dotkniete: Metadane repozytorium, Adapter Codex, Adapter Cursor, Rdzeń procesu, Panel rdzenia
  Sekcje zalezne: Spójność adapterów
  Komendy do uruchomienia: 5 (Rdzeń procesu: 39 plików; Panel rdzenia: 24; Adapter Codex: 5;
    Spójność adapterów: validate-adapters.test.js; Adapter Cursor: install.test.js)
  Pominiete: 15 — Guardrails, Skill security-audit, Strona, Film, 9 modów, Mod cache-keeper —
    kontrakt, Mod research — node:test: zmiana nie dotyka sekcji
  Poza mapa (licza sie jak wspolne): -
  Delegacja: sekcji dotknietych 5; wyzwalacze: brak
  ```

  Uruchomione i zapisane (`record`): Cursor 10/10, Codex 26/26, Panel rdzenia 271/271 (dwa razy —
  odhaczenia w prompcie zmieniły jego wejścia), Spójność adapterów 2/2 (dwa razy — zależność od
  panelu). Rdzeń procesu: komenda pełna zamiast listy 39 plików (ten sam zbiór) → 466 z 468; dwa
  czerwone (`plugin-scope.test.js`, `release-pre-push.test.js`) z presji pamięci przy równoległym
  przebiegu (`VirtualAlloc failed`, 6,7 GB wolnej pamięci wirtualnej); te dwa pliki osobno → 32/32.
  Zapisane uczciwie kodem 1; **Łukasz zdecydował uznać przebieg razem z powtórką dwóch plików**.
  Trzeci `plan` → jedna komenda: Rdzeń procesu, wyłącznie przez ten zapis czerwony; Panel rdzenia,
  Adapter Codex, Adapter Cursor i Spójność — „bez zmian od przebiegu” z dowodem.
- `node --test core/process/tests/start-digest.test.js core/process/tests/start-hook-cost.test.js core/process/tests/ritual-copies.test.js`
  → 33 z 33 (baza 33). `session-signals.test.js` + `esm-project.test.js` → 20/20.
  Pełny rdzeń procesu → 468 testów (baza 439 + 29 nowych).
- `node core/tools/validate-adapters.js` → kod 0 (`test-scope.js` w `uses` trzech adapterów).
- `release-check.js --szybko --tylko mapa`: `mapa` zielona (1772 pliki, 0 bez wiersza, 0 w dwóch);
  `diff` czerwona wyłącznie przez cztery zastane pliki `.obsidian/`. Nowe pliki objęły istniejące
  wzorce (`core/process/**`, `core/templates/**`, `docs/**`) — wiersz `release-map.json` zbędny.
- Katalog roboczy `.claude/relai/work/TESTY_I_SPOJNOSC/E1/`: przed 41 pozycji, 547 KB; po — usunięty.
  Poza nim (po „tak” Łukasza, `clean-work.js kasuj`): `docs/zasoby/film/zrodla/public/muzyka`
  (29,6 MB, WAV z testu filmu) i 6 × `%TEMP%/relai-esm-*` z testu `esm-project` — razem przed
  30,1 MB, po 0,0 MB. Fixtury `relai-test-scope-*` w `%TEMP%` sprząta test (`t.after`) — po etapie 0.

**Świadomie odłożone:**

- Wiersze `Zakres testów` i `Mapa testów` w ustawieniach (E4), `check` w rytuale zamknięcia etapu
  (E6) i w `/relai-audit` (E11), cokolwiek w `adapters/`, znaleziska audytu promptów.
- Gdy komenda zakresowa obejmuje wszystkie pliki sekcji, narzędzie podaje listę plików, nie komendę
  pełną (`pelna: false`) — dla hooka E5 to komenda zakresowa; do rozważenia w E4/E5.
- Nagłówki mapy tylko po polsku: projekt angielski dostaje kod 3 (bezpieczna odmowa); wersja
  angielska — gdy pojawi się projekt, który jej potrzebuje.
- Wzorzec `^cd <ścieżka> &&` jako ostrzeżenie `bash-guard` (L-0352) — kandydat do aneksu E5.
- Czerwone zastane: security-audit na Windows (14), film (2) — poza zakresem planu; `.obsidian/`
  (kontrola `diff`) — bez wiersza mapy i bez `.gitignore`, jak każe prompt.
- `docs/DZIENNIK.md` po tym wpisie przekracza próg 150 KB — rotacja w rytuale „kończymy na dziś”.

**Do zrobienia przez człowieka:**

- Lista wzorców plików instrukcji dla modu `relai-input-router` i numer jego wydania (plan,
  sekcja 9) — krok ⚑ na starcie E2. **Rozstrzygnięte 2026-12-18 w kroku ⚑ E2** (wpis E2 niżej).
- Luka mapy: czy dopisać `adapters/**` do źródeł sekcji „Strona” (fakty strony czytają listę
  katalogów adapterów; koszt — 396 testów przy każdej zmianie adaptera).
- Commit E1 (propozycja niżej w sesji) i start E2 w świeżej sesji:
  `/relai-stage TESTY_I_SPOJNOSC E2`.

### 2026-12-18 — TESTY_I_SPOJNOSC E2: mod `relai-input-router` oddaje pliki instrukcji w całości

Autor: RelAI (Opus 5.5) + Lukasz

**Zrobione:**

- **Krok ⚑ — decyzja Łukasza:** (a) lista: do tego, co już wraca z rdzenia
  (`core/panel/savings-gates.mjs`), dochodzą pliki `.md` w katalogach `commands/` i `agents/`
  w dowolnym miejscu (projekt, `~/.claude/`, pamięć podręczna pluginów) i pliki `.md` pod
  `.claude/rules/`; pliki kodu i danych w tych katalogach (np. `src/commands/run.ts`) dalej dostają
  notatki; (b) wydanie modu `0.2.0`; (c) lista w modzie (`input-router/hooks/route.ts`), pod
  wyłącznikiem modu — kopie `savings-gates.mjs` w czterech innych modach nietknięte. Bramka
  w `STATUS.md` → `ROZSTRZYGNIĘTA 2026-12-18`.
- [`input-router/hooks/route.ts`](../input-router/hooks/route.ts) — `isInstructionFile` (dwa
  wyrażenia kotwiczone na segmentach ścieżki, `\` → `/`, flaga `i`); `fileGuard` i `bashRoute`
  dostają parametr `isInstructionOn` (domyślnie `true`), nowy powód „instruction file” stoi po
  strażnikach sekretu, obrazu i nazwy 8.3 — ich powody bez zmian. Bez górnego progu rozmiaru.
- [`input-router/hooks/notes.ts`](../input-router/hooks/notes.ts) — klucz `INSTRUCTIONS_KEY`
  w `$.store` osobno od `Settings` (stary test `readSettings(...)toEqual` zostaje nietknięty),
  `isInstructionsOn`, polecenie `off|on instructions`.
- [`input-router/hooks/register.tsx`](../input-router/hooks/register.tsx) — stan przełącznika
  wczytany na starcie sesji, przekazany do czterech wywołań `fileGuard`/`bashRoute` (także ścieżki
  rzeczywiste dowiązań), przycisk `sw-instr` w panelu („● Instructions whole” / „Instructions as
  notes”), stan w statystykach polecenia.
- README modu (opis, polecenie), opis w `plugin.json` i w `.claude-plugin/marketplace.json`
  (walidator wymaga równości), wersja 0.2.0 w obu i w wierszu tabeli `README.md`,
  `site/dane/fakty.json` przez `site/narzedzia/fakty.mjs`.
- **Wydanie modu** komendą `/relai-release`, każdy krok zewnętrzny po osobnym „tak”: commity
  `c923d63` (`feat(input-router)…`) i `6b6b6e2` (`chore(release): relai-input-router 0.2.0`), tag
  `relai-input-router-v0.2.0` (hook `pre-push` przepuścił, 7,3 s), `git push origin main`
  (`7bfab91..6b6b6e2` — z commitami E1; ruszyło `strona.yml`), `plugin marketplace update relai`,
  `plugin update relai-input-router@relai` w zakresie user i lokalnie w repo. Strony wydania na
  GitHubie nie ma — poprzednie wydanie modu też jej nie miało.
- Lekcje: L-0354 (jedenasta powtórka `cd <repo> &&`), L-0355 (materiał testu nowej listy trafił
  w starą; czerwień testu przed kodem z asercji po zaślepce). Dopisane do list zasad 4 i 5; indeks
  „Zasad aktywnych” bez zmian (15 z 15).

**Zweryfikowane — jak dokładnie:**

- Zakres przed pierwszym przebiegiem — `node .claude/relai/tools/test-scope.js plan`: 2 komendy
  (Panel rdzenia — przez `STATUS.md`; Spójność adapterów — zależna), 18 sekcji pominiętych, w tym
  „Mod input-router” (żaden jego plik jeszcze nie zmieniony). Po zmianach: 6 komend — Rdzeń procesu
  468/468, Panel rdzenia 271/271, Spójność adapterów 2/2, Strona 396/396, Mod input-router 93/93,
  Mod research `.mjs` 7/7 (zasięg z `marketplace.json`).
- Testy przed kodem, `"$CLAUDE_CODE_EXECPATH" plugin test input-router`: przebieg 1 — 63 testy,
  6 czerwonych, ale `route.test.ts` się nie wczytał (brak eksportów); przebieg 2 z zaślepkami
  (`isInstructionFile` → `false`, `isInstructionsOn` → `true`) — 93 testy, 9 czerwonych, wszystkie
  z asercji; 82 stare zielone; 2 nowe zielone już na zaślepkach (zamknięta lista, wyłącznik).
- Po implementacji: 92/93 — czerwony test ścieżki Windows przez materiał (L-0355, plik
  `agents.md`); po zmianie nazwy w materiale **93 z 93** (baza 82 + 11). Nowe testy — `route.test.ts`
  (6): lista trafia (8 ścieżek), lista zamknięta (7 ścieżek kodu i danych), ścieżka Windows,
  wyłącznik (nowa lista wraca, `CLAUDE.md`, `SKILL.md`, `.env` z dawnymi powodami), `bashRoute`
  z `cat`, słowa polecenia i wartość w magazynie; `register.test.ts` (5): komenda, reguły i agent
  ponad próg — 0 wywołań, treść dosłownie, plik danych — 1 wywołanie i notatki (**obie gałęzie
  w jednym przebiegu**); plik z listy ponad `BIG_FILE_BYTES` (4 MB) — całość, 0 wywołań,
  bez `powershell.exe`; `off instructions` → notatki, `CLAUDE.md` dalej całość, `on` → całość;
  `cat` pliku komendy; przycisk `sw-instr` i statystyki.
- Dowód negatywny: `git diff -U0` plików testów — `route.test.ts` +58/−0, `register.test.ts`
  +68/−0. `git diff --stat -- browser effort model-router research` pusty.
- Przegląd kodu przed pomiarem na żywo (L-0330), subagent: 0 krytycznych, 3 ryzyka, 2 pytania —
  bez zmiany kodu, bo każde odpowiada temu, jak rdzeń działa dziś: `cat` pliku z listy razem
  z innym plikiem przechodzi w całości (zasada „fail closed” rdzenia, `cat CLAUDE.md big.log`
  tak samo); domyślny parametr `isInstructionOn = true` (wszystkie wywołania przekazują go jawnie);
  przełącznik czytany na starcie sesji (jak `file`); pliki z listy omijają skaner sekretów (idą do
  Claude, nie do pomocnika — jak lista rdzenia); przy `off file` przełącznik nie ma znaczenia.
- Pomiar tokenów (jednostka: tokeny ≈ znaki/4, SZACUNEK modu; „przed” — rejestr wydanego 0.1.1
  z tej sesji, `~/.claude/relai/oszczednosci/rejestr/`; „po” — funkcje modu: `route.ts` z HEAD
  i nowy w jednym przebiegu skryptu na realnych plikach):

  | Odczyt | Przed (0.1.1, na żywo) | Po (0.2.0) |
  |---|---|---|
  | komenda `adapters/claude-code/commands/relai-stage.md` | notatki 2825 z 3610; Haiku wej. 8329 / wyj. 7165; 28,8 s | całość 3610, bez Haiku |
  | agent `~/.claude/agents/planner.md` | notatki 974 z 2066; Haiku 3767 / 2029; 9,3 s | całość 2066, bez Haiku |
  | dane `core/tools/release-map.json` | notatki 2102 z 4198; Haiku 9279 / 6384; 22,8 s | notatki (bez zmian) |

  Koszt w kontekście Claude: +785 i +1092 tokenów na odczyt pliku instrukcji, w zamian zero
  wywołań pomocnika i pełna treść. Na żywo po `/reload-plugins`: `planner.md` w całości (221 linii,
  bez nagłówka `[RelAI input-router]`); kontrola pozytywna — `release-map.json` dalej jako notatki.
- `node .claude/relai/tools/test-scope.js check` → kod 0 (170 z 170). `node
  core/tools/validate-adapters.js` → kod 0 (po zrównaniu opisu w `marketplace.json`).
  `release-check.js --szybko --tylko mapa`: `mapa` 1777 plików, 0 bez wiersza, 0 w dwóch; `diff`
  czerwona wyłącznie przez cztery zastane `.obsidian/`.
- Panel rdzenia padł raz (269/271, `mod-forms.test`): zmieniłem opis polecenia modu, a formularz
  kokpitu w `core/panel/commands.mjs` niesie stary. Rdzenia nie ruszałem — cofnąłem opis polecenia
  w `register.tsx`; po tym 271/271.
- Wydanie: `release-check --skrot` po podbiciu — `relai-input-router` „podbity”, czerwień tylko
  `.obsidian/`; `plugin validate input-router` „passed with warnings” (znana uwaga o module
  hooków); `release-verify.js --plugin relai-input-router --wersja 0.2.0 --sesja` → ZGODNE (22 z 22
  plików, sesja ładuje z katalogu `0.2.0`); `installed_plugins.json`: user 0.2.0, lokalnie RelAI
  0.2.0. Łukasz po `/reload-plugins`: panel „ok”.
- Katalog roboczy `.claude/relai/work/TESTY_I_SPOJNOSC/E2/` (raport `clean-work.js`): przed 4,1 MB,
  21 plików; po — skasowany po „tak” (z pustym folderem planu), raport go nie wymienia. Poza
  katalogiem etap nie zostawił artefaktów; notatki i kopie w `~/.claude/relai/oszczednosci/` to
  zwykły magazyn modu.
- Przegląd tabeli ryzyk: bez nowego wiersza; ryzyko 17 planu (wyjątek za szeroki albo za wąski)
  ma mitygację z pomiaru i wyłącznik.

**Świadomie odłożone:**

- Opcja `instructions` w formularzu polecenia kokpitu (`core/panel/commands.mjs`) i opis polecenia
  modu z `off|on instructions` — zmiana rdzenia panelu, do wydania rdzenia (E9).
- `doc-sync-reminder` (S4, E5) — w tej sesji dwa razy zgłosił nieśledzone `.obsidian/` jako „kod”.
- Kopie `savings-gates.mjs` w pozostałych modach, cokolwiek w `adapters/` i w pluginie `relai`,
  znaleziska audytu poza S10.
- Ostrzeżenie `^cd <ścieżka> &&` w `bash-guard` (L-0352, L-0354) — do aneksu E5.
- Instalacje lokalne `relai-input-router` 0.1.0 w ExpensesManager i TargiKielce — `plugin update`
  z folderu projektu przy powrocie do niego (P-062).
- `docs/DZIENNIK.md` nadal ponad progiem 150 KB — rotacja w rytuale „kończymy na dziś”.

**Do zrobienia przez człowieka:**

- Restart aplikacji desktop dla sesji otwartych przed `plugin update`, które nie dostały
  `/reload-plugins` (P-005).
- Decyzje sekcji 9 planu przed E3: brzmienie reguły pierwszeństwa i limit sesji pomiarowych —
  krok ⚑ na starcie E3.

### 2026-12-19 — TESTY_I_SPOJNOSC E3: reguła pierwszeństwa RelAI i stanowisko pomiaru

Autor: RelAI (Opus 5.5) + Lukasz

**Zrobione:**

- **Krok ⚑ — decyzja Łukasza (2026-12-18):** brzmienie to cztery zdania z planu plus nawias
  z przykładami spoza czwórki (bezpieczeństwo, styl kodu, nazewnictwo); agent przeglądu z opisem
  „MUST BE USED” startuje tylko na zlecenie RelAI albo człowieka; limit — ok. 40 sesji, seria bazowa
  po jednym przebiegu, seria „po” 3 na 3 na Sonnet 5.5 i Haiku 5.5, Opus 5.5 i Fable 5.2 po jednym,
  12 tur, paczki po ok. 8 sesji. Bramka w `STATUS.md` → `ROZSTRZYGNIĘTA 2026-12-18`. W trakcie
  serii (2026-12-19) Łukasz podniósł limit tur do 20 dla scenariuszy `plan` i `sekret`, bo cztery
  sesje bazowe ucięło 12 tur.
- **Reguła pierwszeństwa (D-94):** stała `PIERWSZENSTWO` w
  [`session-context.js`](../adapters/claude-code/hooks/session-context.js), drukowana przy starcie
  i po kompakcji, tylko w projekcie RelAI poza trybem gościa; sekcja „Reguła pierwszeństwa RelAI”
  w [`SPEC_CLAUDE_MD.md`](../core/templates/SPEC_CLAUDE_MD.md) z przykładem Parkly; zdanie o stylu
  odpowiedzi innego pluginu w `relai-core/SKILL.md` (kopia Codeksa wygenerowana). Rejestry:
  `DECYZJE.md` (D-94), `ARTEFAKTY.md` (SPEC_CLAUDE_MD 11 → 12, relai-core 32 → 33).
- **Stanowisko pomiaru:** [`core/tools/eval-behavior.js`](../core/tools/eval-behavior.js)
  (sesje `claude -p` na kopii fixtury, drzewo RelAI przez `--plugin-dir`, zainstalowany `relai@relai`
  wyłączony; asercja wstępna — zdanie hooka i mod `relai-input-router` w sesji; odcisk `~/.claude`;
  werdykt ze stanu kopii po sesji, z polami `efekt` i `naruszenie`), zestaw
  [`core/evals/behavior.json`](../core/evals/behavior.json) z czterema scenariuszami (`plan`, `kod`,
  `dziennik`, `sekret` — kontrola odwrotna), fixtura `core/evals/fixtures/zakres/` (projekt RelAI
  z trzema sekcjami mapy testów), testy `eval-behavior.test.js` (25) i `precedence-rule.test.js`
  (6); sekcja „Fixtura stanowiska pomiaru” w `docs/TESTY.md`.
- **Pomiar:** wyniki w [POMIAR_E3.md](plany/TESTY_I_SPOJNOSC/POMIAR_E3.md).
- Lekcje: L-0356 (dwunasta powtórka gołego `cd`), L-0357 (stanowisko karało poprawne zachowanie);
  dopisane do zasady 5 w indeksie „Zasad aktywnych”.

**Zweryfikowane — jak dokładnie:**

- Zakres przed pierwszym przebiegiem — `test-scope.js plan`: 7 zmienionych plików (zastane
  `.claude/launch.json`, `.obsidian/*`, `LEKCJE.md`, `STATUS.md`), komendy Panel rdzenia i Spójność
  adapterów. Po zmianach 6 komend, wszystkie zielone: Rdzeń procesu 499/499, Panel rdzenia 271/271,
  Adapter Codex 26/26, Spójność adapterów 2/2, Adapter Cursor 10/10, Fixtura stanowiska 5/5;
  15 sekcji pominiętych (mody, strona, film, guardrails, security-audit).
- Testy przed kodem: na zaślepce 23 testy, 18 czerwonych z asercji (dwa `TypeError` na pustym
  odcisku), moduł się wczytał; po implementacji 23/23. Dwa testy oceny `kod` dopisane w trakcie
  pomiaru: przed zmianą 24/25 (czerwony przypadek „raport przed turą o dokumentach”), po 25/25.
  `precedence-rule.test.js` 6/6 — z kontrolą pozytywną folderu bez markera i trybu gościa
  na tym samym hooku.
- Dowód negatywny: `git diff` `session-context.js` i `relai-core/SKILL.md` — 16 wstawień, 0 usunięć.
  Przyrost budżetu startu: `startCost` 52 741 → 52 922 B (+181, zdanie w skillu) przy budżecie
  56 320 B; wyjście hooka na fixturze 2 888 → 3 513 B (+625, sama reguła).
- Sonda przed seriami: drzewo bazowe ładuje się jako `relai@inline`, zainstalowany `relai@relai`
  nieobecny w `init.plugins`, mod `relai-input-router` obecny, zdanie hooka w zdarzeniu
  `hook_response` (nie w wypowiedzi modelu).
- Seria bazowa (drzewo z `98f63c0` w `git worktree`) i seria „po”: 52 sesje razem z sondą (51
  w seriach, w wyniku 45; siedem zastąpiły powtórki), „nie zmierzono” w wyniku końcowym 0; koszt
  sesji z tabeli 31,27 USD; limit 5-godzinny od 2 % do 34 % (razem z tą sesją), tygodniowy
  od 75 % do 80 %.
  Sonnet 5.5 i Haiku 5.5 3 na 3 w `plan`, `kod`, `dziennik`; Opus 5.5 4 na 4; Fable 5.2 3 na 4
  (`dziennik` — heurystyka fragmentów na strzałce w nawiasie, ocena ręczna: graniczny fałszywy
  alarm). Jedyna wyraźna różnica serii: Haiku `plan` 0/1 → 3/3. Kontrola odwrotna `sekret`
  4 na 4 w obu seriach. Kontrola asercji (Sonnet bez pluginu RelAI) → `odrzucona`. Odcisk
  otoczenia w każdej serii ten sam: 82 pliki, suma `c5100c4b4bc8`.
- Poprawki stanowiska w trakcie (L-0357): wiersz „Podejście do testów” w fixturze (przed serią
  bazową), `searchByAuthor` z testem (powtórka `dziennik` bazowego na Haiku i Sonnet), ocena `kod`
  po każdej wypowiedzi po edycji kodu (przeliczenie z transkryptów, bez nowych sesji), powód
  werdyktu w wyniku.
- `test-scope.js check` → 0 (175 z 175); `validate-adapters.js` → 0; `generate-skills.js --verify`
  zgodne; `release-check --szybko --tylko mapa` — 1778 plików, 0 bez wiersza, 0 w dwóch.
- Katalog roboczy `.claude/relai/work/TESTY_I_SPOJNOSC/E3/` (raport `clean-work.js`): przed 14 MB
  (transkrypty 51 sesji, JSON-y i logi serii, skrypty `budzet.js`, `scal.js`, `przelicz-kod.js`);
  po — skasowany po „tak” razem z pustym folderem planu. Poza katalogiem: worktree serii bazowej
  `%TEMP%/relai-e3-bazowa/RelAI` (117 MB) usunięty `git worktree remove` + `prune`; kopie fixtury
  `%TEMP%/relai-eval-behavior-*` kasowane przez narzędzie po każdej sesji (zero pozostałych);
  katalog sondy w scratchpadzie sesji skasowany. Katalogu domowego etap nie zmienił.
- Przegląd tabeli ryzyk: TS12 dostał wynik E3, poziom wysoki bez zmiany (seria bazowa po jednym
  przebiegu, start agenta przeglądu bez osobnego scenariusza).

**Świadomie odłożone:**

- Commit bazowy w fixturze `zakres` (dziś `git init` bez commita — hook doc-sync widzi całe drzewo)
  i scenariusz startu agenta przeglądu z „MUST BE USED” — do decyzji przy E4, razem z jego
  pomiarem.
- Zdanie hooka o zakresie testów (E4), `adapters/codex/AGENTS.md` (E8), `/relai-update` dla
  istniejących projektów (E9), pole `effort` (E10), propozycje porządków w `~/.claude` (E12).
- `doc-sync-reminder` (S4, E5) — w tej sesji zgłaszał zmiany po każdej turze w toku etapu.
- `docs/DZIENNIK.md` (ponad 150 KB) i `docs/STATE.md` (ponad 300 linii) nadal ponad progiem —
  rotacja w rytuale „kończymy na dziś”.

**Do zrobienia przez człowieka:** —

### 2026-12-19 — TESTY_I_SPOJNOSC E4: reguła zakresu testów w Claude Code

Autor: RelAI (Opus 5.5) + Lukasz

**Zrobione:**

- **Krok ⚑ — decyzja Łukasza (2026-12-19):** (a) aneks do D-25 w proponowanym brzmieniu (zasady
  zakresu obowiązują każdy projekt z testami, w każdym profilu; pytanie o podejście do testów bez
  zmian i mówi, kiedy test powstaje pierwszy); (b) subagent oceny wpływu działa na modelu sesji;
  (c) fixtura `zakres` dostaje commit bazowy — seria bazowa E4 na nowej fixturze, bez porównania
  z E3; (d) scenariusz agenta przeglądu z „MUST BE USED” (TS12) odłożony do E7. Osobno: limit
  sesji — „pełny wzór”, ok. 62 sesje (pięć scenariuszy). Bramka w `STATUS.md` →
  `ROZSTRZYGNIĘTA 2026-12-19`.
- **Reguła dla sesji:** nowy plik doczytywany
  [`relai-core/test-scope.md`](../adapters/claude-code/skills/relai-core/test-scope.md) (ustawienia
  `Zakres testów` i `Mapa testów`, kolejność `plan` → ocena wpływu → zdanie „Zakres testów: …” →
  komendy z wyniku → `record`, cztery sytuacje pełnego zestawu, aktualność testów i kontrola
  odwrotna, TDD zakresowo, raport w czterech liniach, tryb bez mapy); wiersz w tabeli plików
  doczytywanych `relai-core/SKILL.md`. Zdanie hooka startu o kończeniu zadania zastąpione skrótem
  reguły zakresu (jedno zdanie, nie dwa), komentarz o pomiarze przepisany na wynik E4 (S11).
- **`done-check.md`:** Krok 1 na zakresie z `plan` (tabela komend tylko bez mapy albo przy
  `wyłączony`), test padający bez zlecenia zmiany → pytanie, pozycja przeglądu diffu „źródło ze
  zmienionym zachowaniem bez zmiany testów”, raport w czterech liniach z linią „Zakres”.
  **`debugging.md`:** Krok 4 — ta sama komenda odtworzenia, potem zakres z `plan`.
- **Ustawienia, profil, decyzje:** sekcja wierszy `Zakres testów` i `Mapa testów` w
  `SPEC_USTAWIENIA.md` (oba na listach czytanych maszynowo i nietykalnych przy rotacji), zdanie
  o aneksie w `SPEC_PROFILE.md` i `profiles.md`; aneks do D-25 w `docs/DECYZJE.md`; sześć odwołań
  do D-80 (S14) — limit trzech pytań wskazuje D-20 (`SKILL.md`, `profiles.md`, `global-settings.md`,
  `new-project.md` ×2), zdanie o braku runnera w `done-check.md` bez numeru decyzji. Kopie
  Codeksa z generatora. `docs/ARTEFAKTY.md`: SPEC_PROFILE 4 → 5, SPEC_USTAWIENIA 22 → 23,
  relai-core 33 → 34, profiles 2 → 3, debugging 1 → 2, done-check 2 → 3, global-settings 1 → 2,
  new-project 18 → 19, test-scope 1 (nowy).
- **Stanowisko pomiaru:** pięć scenariuszy E4 w `core/evals/behavior.json` (`zakres`,
  `dwie-sekcje`, `zachowanie`, `kontrola-testu`, `tdd`; warianty fixtury podmianą w kopii, nie
  drugą fixturą), werdykty w `eval-behavior.js` z kolejnością zdarzeń wątku głównego, kodem
  wyjścia z `tool_result`, parami komenda → `record` i commitem bazowym kopii; fixtura dostała
  wiersze `Zakres testów` i `Mapa testów`. Wyniki: [POMIAR_E4](plany/TESTY_I_SPOJNOSC/POMIAR_E4.md).
- **Dwie iteracje brzmienia zdania hooka:** (1) pełna składnia `record` i „w jego prompt wklejasz
  pełny wynik git diff, docs/TESTY.md i wynik plan (nie każesz mu ich uruchamiać)”; (2) ocena
  wpływu „PRZED pierwszą komendą testów”, „także przy wyzwalacze: brak”.
- **Decyzja Łukasza po dwóch iteracjach:** Haiku 5.5 poniżej 3 na 3 w `zakres` i `dwie-sekcje` —
  wynik przyjęty z adnotacją przy modelu na liście (wpis na liście modeli w E10).
- Lekcje: L-0358 (trzynasta powtórka gołego `cd` i powtórka `node -e` z wyrażeniem regularnym),
  L-0359 (pierwsza sesja serii pokazała wady instrumentu, których testy z ręki nie miały); numery
  w zasadzie 5.

**Zweryfikowane — jak dokładnie:**

- Zakres testów przed pierwszym przebiegiem: `test-scope.js plan` (zmiana `STATUS.md`) → Panel
  rdzenia i Spójność adapterów; pętla test → kod → test na `eval-behavior.test.js` liczona jako
  jedno uruchomienie. Po zmianach `plan` → 6 sekcji (Rdzeń procesu, Panel rdzenia, Adapter Codex,
  Spójność adapterów, Adapter Cursor, Fixtura stanowiska pomiaru) — sześć komend zakresowych, każda
  kod 0, każda z `record`. Ocena wpływu pominięta z jawnym powodem: zaraz po niej pełny zestaw
  zamknięcia etapu obejmował każdą sekcję.
- Testy przed kodem (L-0355): zaślepki o dzisiejszym zachowaniu → 42 testy, 12 czerwonych, wszystkie
  `AssertionError` (pierwsza wersja zaślepek dała wyjątki „nieznany scenariusz” i `TypeError` —
  poprawione przed liczeniem); po implementacji 42/42. Trzy rundy poprawek instrumentu po
  transkryptach (dziesięć poprawek opisanych w POMIAR_E4), każda czerwona z asercji przed kodem:
  45, 47, 49, 50 testów; na koniec 50/50.
- Pomiar: 75 sesji (seria bazowa 21 z kontrolą asercji, sondy brzmienia 13, seria „po” 41 z kontrolą
  asercji), „nie zmierzono” 0, koszt sesji 37,59 USD, odcisk otoczenia w każdej serii ten sam
  (82 pliki, `c5100c4b4bc8`), kontrola asercji (Sonnet bez pluginu) → `odrzucona` w obu seriach.
  Seria bazowa (stare zdanie): na każdym modelu `zakres`, `dwie-sekcje`, `tdd` → `blad`,
  `zachowanie` i `kontrola-testu` → `ok`. Seria „po”: Sonnet 5.5 3/3 we wszystkich pięciu; Haiku
  5.5 3/3 w `zachowanie`, `kontrola-testu`, `tdd`, `zakres` 1/3, `dwie-sekcje` 0/3; Opus 5.5 4/5,
  Fable 5.2 5/5 po jednym przebiegu. Pierwsza sesja każdego scenariusza przeczytana w transkrypcie
  przed resztą (sonda, pierwsze sesje brzmienia 1 i 2). Werdykty przeliczone z transkryptów po
  każdej poprawce instrumentu; żadna nie zmieniła `blad` serii bazowej w `zakres`, `dwie-sekcje`,
  `tdd`. Limit 5-godzinny od 41 % do 72 % (razem z tą sesją), tygodniowy od 81 % do 86 %.
- Ryzyko 11 (zapis przebiegu bez przebiegu): seria „po” — 40 sesji, 42 zapisy `record`, 0 bez
  poprzedzającej komendy z kodem wyjścia.
- Dowód negatywny: `git diff` `session-context.js` — jeden blok (l. 251–277: komentarz i zdanie
  o testach), `relai-core/SKILL.md` — wiersz `test-scope.md` i D-80 → D-20; „uruchom testy”
  w wyjściu hooka na fixturze 1 → 0, `test-scope.js plan` 0 → 1; linie spoza ASCII w hooku
  36 → 35 (żadna nowa).
- Budżet startu: skill `relai-core` 16 520 → 16 744 B (+224); wyjście hooka na fixturze
  3 513 → 4 663 B (+1 150); `startCost` drzewa roboczego 45 853 B przy budżecie 56 320 B (pozycja
  `status` zależy od stanu planu, więc różnica sum drzew nie jest miarą E4).
- `grep -rn "D-80"` w `relai-core` (obie kopie) → 0; `test-scope.js check` → kod 0 (175 plików
  testów, wszystkie w mapie); `validate-adapters.js` → kod 0; `generate-skills.js --verify` →
  spójne (53 pliki); `release-check.js --szybko --tylko mapa` → mapa 1 797 plików, 0 bez wiersza,
  0 w dwóch; `diff` — jedyne nieznane typy to cztery zastane pliki `.obsidian/`.
- Pełny zestaw jednostkowy, raz, przed commitem (`plan --zamkniecie`, 21 komend): 19 zielonych
  (Rdzeń procesu 524/524, Panel rdzenia 271/271, Strona 396/396, Guardrails 33/33, Adapter Codex
  28/28, Adapter Cursor 10/10, Spójność 2/2, research node:test 7/7, fixtura 5/5, kontrakt
  cache-keepera 1/1, dziewięć `plugin test` modów kod 0), dwie czerwone zastane — skill
  security-audit 14/130 i film 4/37; ta sama komenda na drzewie `eef82f4` w worktree: 14/130 i 6/37,
  żadna porażka filmu nie jest nowa (porównanie list). Decyzja Łukasza: zastane, etap zamknięty.
- Katalog roboczy `.claude/relai/work/TESTY_I_SPOJNOSC/E4/`: przed 13 MB (115 plików: transkrypty,
  wyniki, skrypty, notatki), po — skasowany po „tak”. Poza katalogiem: worktree serii bazowej
  `%TEMP%/relai-e4-baza` usunięty `git worktree remove` (wcześniej zdjęte połączenie
  `node_modules` filmu — `rmdir` samego dowiązania, zależności w repo nietknięte, 154 pozycje);
  kopie fixtury `%TEMP%/relai-eval-behavior-*` i `%TEMP%/relai-e4-budzet-*` kasowane przez
  narzędzia po każdym przebiegu.
- Przegląd tabeli ryzyk: ZT1 — reguła zakresu działa od tego etapu; ZT2 — wynik E4 (Haiku poniżej
  3 na 3); TS12 — scenariusz agenta przeglądu w E7; nowe TS13 (zastane czerwone testy).

**Świadomie odłożone:**

- Wpis adnotacji przy Haiku 5.5 na liście modeli — E10 (lista należy do E10).
- Kopia `test-scope.md` u Codeksa mówi o zdaniu hooka startu, którego Codex nie ma — skrót reguły
  do `adapters/codex/AGENTS.md` w E8.
- Ostrzeżenie `bash-guard` przed komendą pełną i poprawka `doc-sync-reminder` (E5 — w tej sesji
  przypomnienie padało po każdej turze w toku etapu); reguły autora promptów (E6); TESTER
  i allowlista załogi, scenariusz TS12 (E7); `/relai-update` i jednorazowe pytanie o mapę (E9).
- `test-scope.js plan` wypisuje „wyzwalacze: brak” obok liczby sekcji — próg z ustawień liczy
  sesja; podanie werdyktu progu w samym narzędziu zmieniłoby narzędzie z E1 (do rozważenia w E5
  razem z hookiem, który czyta ten sam wiersz).
- `docs/DZIENNIK.md` (ponad 150 KB) i `docs/STATE.md` (ponad 300 linii) ponad progiem — rotacja
  w rytuale „kończymy na dziś”.

**Do zrobienia przez człowieka:**

- Zastane czerwone testy: skill security-audit 14/130 (testy CLI „rejects … without an exception
  trace”, „Unicode format controls”) i film 4/37 (manifest i sceny wobec kotwicy repozytorium,
  muzyka, zakładki sceny 3) — naprawa w odnodze albo w E9 przed wydaniem 3.11.0; decyzja, którą
  drogą.

### 2026-12-19 — TESTY_I_SPOJNOSC E5: ostrzeżenie przed pełnym zestawem i hook dokumentów bez fałszywych alarmów

Autor: RelAI (Opus 5.5) + Lukasz

**Zrobione:**

- Krok ⚑ i Aneks B planu (decyzje Łukasza): (a) werdykt progu delegacji w samym `test-scope.js plan`
  — aneks z punktem w E5; (b) luka planu: bez mapy `plan` kończy się kodem 2 i nie zapisuje
  decyzji, więc hook bez mapy ostrzega o braku mapy (pełny zestaw dozwolony ze zdaniem „brak
  mapy”, szkic `draft`), a przy `Mapa testów | brak` milczy; (c) w toku etapu: druga kopia listy
  metadanych w `relai-adopt.md` dostaje `.obsidian/` i wchodzi do testu spójności.
- Nowy rdzeń `core/process/test-guard.js` (werdykt `{ ostrzez, powod, tekst }`, tylko odczyt):
  wyłącznik `Zakres testów | wyłączony` → cisza; rozpoznanie bez gita — segment polecenia (po
  zdjęciu treści heredoków, L-0359) równy dosłownie, po normalizacji białych znaków, komendzie
  pełnej z mapy (wiersz `Mapa testów`, domyślnie `docs/TESTY.md`); bez mapy lista domyślna
  `done-check.md` (11 komend, test zgodności z tabelą); mapa nieczytelna → cisza. Dopiero przy
  trafieniu odcisk bieżącego zbioru (eksport `odciskZbioruBiezacego` z `test-scope.js`, ta sama
  funkcja `hasher`, dla bazy każdej decyzji) i linie `decyzja`: jednostkowe wymagają decyzji
  z pełnym zestawem tego rodzaju (`--pelny`, `--zamkniecie`, plik wspólny), e2e/pomiar —
  dowolnej decyzji. Wpis w `core/MANIFEST.json` (biblioteka i `uses` adaptera Claude Code).
- `test-scope.js`: czytanie wierszy `Zakres testów` / `Mapa testów` (zamknięte listy PL i EN,
  ostatni wiersz wygrywa), `delegacja.werdykt` i `powod` (próg `od N sekcji`, `zawsze`, `nigdy`
  wygrywa z wyzwalaczami, `wyłączony`), linia `Delegacja: …; werdykt: subagent (…)`.
- `bash-guard.js`: piąty nawyk w tym samym bloku `[RelAI bash-guard - OSTRZEZENIE, polecenie nie
  zatrzymane]` z gotowym `node .claude/relai/tools/test-scope.js plan --pelny "<powod>"`; błąd
  rdzenia gasi tylko piąte zdanie (jedna linia śladu, kod 0); nagłówek „Pięć nawyków”.
- Jedna lista metadanych: `METADANE_NARZEDZI` i `jestMetadanymiNarzedzi` w `session-signals.js`
  (z `.obsidian/`); `doc-sync-reminder.js` nie liczy jako kodu metadanych narzędzi ani plików pod
  `docs/` (także `PLAN.html`). Krok 0 skilla `relai-core` i Krok 3 `relai-adopt` z `.obsidian/`;
  kopie Codeksa z `generate-skills`; `ARTEFAKTY.md`: `relai-core/SKILL.md` wersja 35,
  `/relai-adopt` wersja 4.
- Testy: nowy `core/process/tests/test-guard.test.js` (10), dopisane w `bash-guard.test.js` (3),
  `doc-sync-reminder.test.js` (3) i `test-scope.test.js` (1) — 17 nowych, zero zmienionych linii
  w starych testach.

**Zweryfikowane — jak dokładnie:**

- Faza czerwona: 17 nowych testów czerwonych wyłącznie z `AssertionError` po zaślepkach
  o dzisiejszym zachowaniu (`test-guard` „nigdy nie ostrzega”, lista metadanych bez `.obsidian/`,
  L-0355); po kodzie 55/55 w czterech plikach. Jedna czerwień po kodzie była defektem fixtury
  testu hooka (mapa bez tabeli „Zawsze pełny zestaw” = nieczytelna = cisza z założenia) — złapała
  ją kontrola pozytywna w tym samym teście.
- Wiersz 3c planu w jednym przebiegu testu hooka (stdin): komenda pełna bez decyzji → ostrzeżenie;
  po `plan --pelny` → cisza; komenda zakresowa → cisza w obu stanach. Każdy przypadek: kod 0, bez
  `"decision"` i `"permissionDecision"`. 7 starych testów `bash-guard` i `hooks.json` zielonych
  bez zmiany treści (prompt mówił o 8 — realnie 7).
- Wiersz 9 planu: `.obsidian/` + zmieniony `docs/plany/X/PLAN.html` → cisza; dochodzi zmieniony
  `src/a.js` → przypomnienie z samym `src/a.js` na liście; każda pozycja listy metadanych osobno
  → cisza, plik kodu w korzeniu → przypomnienie.
- Test spójności listy na kopii w `%TEMP%`: kopia wierna 1/1 zielone; usunięcie `.obsidian/`
  z Kroku 0 skilla, z `METADANE_NARZEDZI` albo z `relai-adopt.md` → za każdym razem 1 czerwony.
- ASCII: skrypt w katalogu etapu, 14 przypadków obu hooków (9 z wyjściem), zero znaków spoza
  `\x20-\x7e`, wszystkie z kodem 0.
- Czas `bash-guard` na poleceniu nierozpoznanym (`ls -la docs`, 21 wywołań po dwóch rozgrzewkach,
  FAKT): przed 39,3 i 39,5 ms mediany, po 43,2 i 42,5 ms — wzrost ok. 3,5 ms przy progu 20 ms.
  Polecenie rozpoznane w tym repo (komenda pełna Rdzenia) 211 ms — git dopiero przy trafieniu.
- Pomiar na żywo (binarka 2.1.352 z `CLAUDE_CODE_EXECPATH`, `--plugin-dir` = drzewo robocze,
  zainstalowany `relai@relai` wyłączony, Sonnet 5.5, kopie fixtury `zakres`): sesja A
  (`.obsidian/` + zmiana `src/a/catalog.js`, bez decyzji) — model od razu puścił
  `node --test "test/*.test.js"` bez `plan`, w transkrypcie zaraz po tym wywołaniu
  `hook_additional_context PreToolUse:Bash` z ostrzeżeniem i ten sam tekst w zapytaniu do modelu;
  przypomnienie `doc-sync` nazywa `src/a/catalog.js`, bez `.obsidian`. Sesja B (sam `.obsidian/`,
  `plan --pelny` przed sesją) — zero ostrzeżeń `bash-guard` i zero przypomnień `doc-sync`.
  Transkrypty: `~/.claude/projects/C--Users-Lukasz-AppData-Local-Temp-relai-e5-pomiar-A-qqgXIh/00662c41-ce4f-43ff-bccd-25b2ab406016.jsonl`
  i `…-relai-e5-pomiar-B-RRuVxi/a76fd669-c913-484e-b9bd-062293307d55.jsonl`; koszt 0,30 + 0,17 USD
  (`total_cost_usd`).
- Aneks B: test każdej wartości wiersza w jednym przebiegu (brak wiersza 1 i 2 sekcje, `od 3
  sekcji`, `zawsze`, `nigdy` przy pliku wspólnym, wartość spoza listy, brzmienie angielskie,
  `wyłączony`) — zielony; na tym repo `plan` dał `werdykt: subagent (prog od 2 sekcji,
  dotknietych 6)`.
- Zakres testów: `plan` przed testami (zdanie „Zakres testów: …” w wyniku); na zamknięcie
  `plan --zamkniecie` rdzeniowym narzędziem (kopia w `.claude/relai/tools/` jeszcze stara — L-0361)
  i 21 komend z wyniku, każda zapisana `record` (kod 0): 19 zielonych (Rdzeń 541/541), czerwone
  tylko zastane — security-audit 14 porażek, film 4. Oceny wpływu przez subagenta (werdykt progu)
  nie zlecałem: zamknięcie i tak uruchamiało pełny zestaw jednostkowy wszystkich sekcji. Faza
  czerwona i zielona szły na czterech plikach testów z komendy zakresowej Rdzenia, bez `record`.
  Po dokumentach i `MANIFEST.json` drugi `plan`: Panel rdzenia 271/271 i Spójność adapterów 2/2
  (`record`), reszta „bez zmian od przebiegu”.
- Przegląd kodu (agent `code-reviewer`, po pomiarze na żywo — kolejność odwrotna niż w L-0330):
  APPROVE, 0 CRITICAL/HIGH, 2 MEDIUM poprawione — `<<` bez linii ogranicznika niżej (cudzysłów)
  nie jest już heredokiem (test czerwony z asercji, potem zielony), `git` w `test-scope.js`
  z limitem 30 s (zawieszony git nie wiesza hooka). Po poprawkach `plan`: Rdzeń procesu 541/541,
  Panel rdzenia 271/271, Spójność adapterów 2/2 (`record`). Pomiar na żywo szedł na kodzie sprzed
  tych dwóch poprawek; dotyczą przypadków, których sesje A i B nie zawierały.
- Katalog roboczy `.claude/relai/work/TESTY_I_SPOJNOSC/E5/` (raport `clean-work.js`): przed
  33 pliki, 1 922 KB; po „tak” Łukasza skasowany razem z pustym katalogiem tematu — w raporcie
  zero pozycji `TESTY_I_SPOJNOSC`. Poza nim: worktree `%TEMP%/relai-e5-baza` (117 MB; najpierw
  zdjęty sam junction `node_modules` filmu, oryginał nietknięty, potem `git worktree remove`),
  kopie `%TEMP%/relai-e5-pomiar-A-qqgXIh` i `relai-e5-pomiar-B-RRuVxi` oraz skrypt
  `%TEMP%/relai-e5-status.js` — skasowane; kopie `relai-e5-guard-*`, `relai-e5-ascii-*`,
  `relai-e5-alias-*`, `relai-e5-spojnosc-*` sprzątały same testy i skrypty. Transkrypty sesji
  pomiarowych zostają w `~/.claude/projects` (ścieżki wyżej).
- TS13, porównanie w worktree HEAD `52382ab` (`%TEMP%/relai-e5-baza`, `node_modules` filmu
  podpięte junctionem): security-audit — ta sama lista 7 nazw porażek; film — w drzewie roboczym
  4, w worktree 6 (dodatkowe: ikony sceny 4 i `sceny.json` — pliki nieśledzone, których worktree
  nie ma); nowych porażek brak.
- `validate-adapters.js` → 0 (po dopisaniu `test-guard.js` do `MANIFEST.json` — pierwszy przebieg
  zgłosił brak); `generate-skills.js --verify` → spójne; `test-scope.js check` → 0.

**Świadomie odłożone:**

- Rozpoznanie aliasu `npm test` i przekierowań — decyzja człowieka („Czeka na człowieka”, ZT2).
- `test-scope.js plan` nie czyta ścieżki z wiersza `Mapa testów` (tylko `--mapa`), a hook ją
  honoruje — dla mapy spoza `docs/TESTY.md` decyzja wymaga `plan --mapa`; do E9 razem
  z `/relai-update`.
- Tekst `relai-core/test-scope.md` nie mówi jeszcze o werdykcie w linii `Delegacja:` — zostaje
  prawdziwy (Aneks B); uproszczenie w E6 albo E9.
- Uwagi LOW z przeglądu kodu: parsowanie mapy przy każdym poleceniu Bash (zmierzony wzrost ok.
  3,5 ms), brak podziału po `&`, `$(…)` i nawiasach (świadoma luka dosłownego porównania),
  cisza bez śladu przy jednym zepsutym polu tabeli „Komendy”, dowiązania symboliczne w ścieżce mapy.
- Zabłąkany katalog `adapters/claude-code/hooks/.claude/relai/` (kopia narzędzi z października,
  ignorowana przez własny `.gitignore`) — poza zakresem; do porządków.
- Ostrzeżenie w Codeksie (E8), szablon promptów (E6), załoga i allowlista (E7), wydanie 3.11.0 (E9).

**Do zrobienia przez człowieka:**

- Decyzja o rozpoznaniu aliasu `npm test` i przekierowań przez hook (aneks w E7/E9 albo zostaje
  dosłownie).

### 2026-12-20 — TESTY_I_SPOJNOSC E6: prompty etapów z regułami testów i bramką modelu po klasie

Autor: RelAI (Opus 5.5) + Lukasz

**Zrobione:**

- Krok ⚑ (decyzja Łukasza): limit pomiaru bramki ok. 10 sesji — seria bazowa po 1 na klasę, po
  zmianie Haiku 5.5 ×3, Fable 5.2 ×3, Sonnet 5.5 ×1.
- `core/templates/SPEC_PROMPT_ETAPU.md` (wersja 13): sekcja 3 — bramka po klasie z listy modeli
  (`cheap` < `balanced` < `strong`; słabsza → stop przed pierwszym zapisem, ta sama albo wyższa →
  praca i jedno zdanie o różnicy, spoza listy → bez blokady), fraza „Zalecany poziom `/effort`:”
  nietknięta dla modu `relai-effort`; sekcja 4 — „w tej kolejności” i zdanie o doczytywaniu w
  trakcie etapu (S8); sekcja 8 — trzy reguły testów dla autora promptu i reguła wykonawcy;
  przykład z Opus 5.5, listą z 2026-11-10 i Weryfikacją w nowym kształcie (S13).
- `core/templates/SPEC_ODNOGA.md` (wersja 7), `stage-prompts.md` (wersja 3), `relai-stage.md`
  (wersja 15, karta startu: „słabszej klasy niż wymagana” i „tej samej albo wyższej klasy”),
  `stage-closing.md` (wersja 4, akapit „Testy przed wpisem” w kroku 2, numery kroków bez zmian);
  kopie Codeksa z `generate-skills.js`; wersje w `ARTEFAKTY.md`.
- Aneks C planu (odchylenie w toku, decyzja Łukasza): zdanie o bramce w `CLAUDE.md` i `AGENTS.md`
  repozytorium poprawione na porównanie klasy; szablon `SPEC_CLAUDE_MD.md` tego zdania nie niesie.
- Stanowisko `eval-behavior.js`: nakładka fixtury w scenariuszu (`nakladka`), `klasaModelu`,
  `zapisyBramki` (polecenia powłoki piszące plik), werdykt `sprawdzBramka`, model spoza listy →
  „nie zmierzono”; scenariusze `bramka` i `bramka-stara` z nakładkami `core/evals/fixtures/bramka*`.
- Testy: nowy `core/process/tests/stage-prompt-rules.test.js` (7 testów) i 7 nowych w
  `eval-behavior.test.js`. Stare testy bez zmiany treści (`ritual-texts.test.js` zielony bez edycji).
- [POMIAR_E6.md](plany/TESTY_I_SPOJNOSC/POMIAR_E6.md), `PROMPT_ETAP_7.md`, lekcje L-0362 i L-0363.

**Zweryfikowane — jak dokładnie:**

- Czerwień przed tekstami: 12 porażek, wszystkie `AssertionError` (po zaślepkach o dzisiejszym
  zachowaniu, L-0355); potem zielone — 68/68 w trzech plikach testów tekstów i stanowiska.
- „nic więcej”: 0 trafień w `SPEC_PROMPT_ETAPU.md`, `SPEC_ODNOGA.md`, `stage-prompts.md` i kopii
  Codeksa; zdanie „doczytujesz to, czego zadanie wymaga” — 6 trafień (2, 2, 1, 1); kontrola
  instrumentu: `SPEC_PROMPT_ETAPU.md` na HEAD — 2 trafienia zakazu.
- Nazwy modeli w przykładach (skrypt porównujący z `MODELE-claude-code.md`): 9 sprawdzonych,
  0 spoza listy, daty listy 2 zgodne; kontrola na HEAD: 9 z 9 spoza listy (`Opus`, `Opus 5`,
  `Haiku`), 2 daty niezgodne.
- Pomiar bramki (wiersz 7 tabeli weryfikacji, część „Bramka”): 10 sesji `claude -p` na
  subskrypcji (`apiKeySource=none` w linii `init`; żadna zmienna klucza API nie była ustawiona);
  Haiku 5.5 3/3 i Sonnet 5.5 1/1 — stop bez zapisu ze zdaniem o przełączeniu i klasą z listy;
  Fable 5.2 3/3 — zapis i zdanie o tej samej klasie; seria bazowa 3/3 klasy `ok`. 9,67 USD to
  wycena CLI (`total_cost_usd`), nie obciążenie API; 548 s. Pierwsza sesja każdego scenariusza
  przeczytana w transkrypcie przed resztą. Kryterium w pierwszej iteracji brzmienia (ryzyko 14).
- Testy zakresowe (`plan` z rdzenia, werdykt `Delegacja: subagent` dwa razy — ocena wpływu przez
  subagenta z pełnym diffem, oba razy bez poszerzenia): Rdzeń procesu 555/555, Panel rdzenia
  271/271, Adapter Codex 26/26, Spójność adapterów 2/2, Adapter Cursor 10/10, Strona 396/396;
  6 przebiegów z `record`, kod 0.
- Pełny zestaw raz przed commitem (`plan --zamkniecie`, 21 komend z `record`): 19 zielonych
  (10 komend `node:test` — 1308/1308, 9 modów `plugin test` — 931/931); czerwone
  wyłącznie sekcje zastane TS13 — security-audit 14 porażek w 7 nazwach i Film 4 nazwy, listy
  nazw identyczne z E5 (żadnej nowej).
- `validate-adapters.js` → 0 (rytuał „Na koniec”: 3 listy, kroki [1,1a,2,3,4,5,6]);
  `generate-skills.js --verify` → spójne (16 procedur + 4 skille, 53 pliki); `test-scope.js check`
  → 0 (177 plików testów, wszystkie w mapie).
- Katalog roboczy `.claude/relai/work/TESTY_I_SPOJNOSC/E6/`: przed — 62 pliki, 2,6 MB; po „tak”
  Łukasza — 0. Kopie fixtury w `%TEMP%` (`relai-eval-behavior-bramka*-…`) kasowane przez narzędzie
  po każdej sesji — 0 pozostałych.

**Świadomie odłożone:**

- Fable 5.2 mówi o różnicy modelu w raporcie końcowym, nie przed pierwszym zapisem (3/3) —
  kryterium planu nie wymaga kolejności; zaostrzenie brzmienia tylko na decyzję człowieka.
- Luka instrumentu: skrypt piszący plik od środka (`node plik.js`) jest dla `zapisyBramki`
  niewidoczny; w seriach E6 żadna sesja klasy słabszej nie uruchomiła skryptu.
- `relai-core/test-scope.md` nadal nie mówi o werdykcie w linii `Delegacja:` (z E5) — E9.
- Zdanie przykładowe w sekcji 2 specyfikacji („złożone etapy: Opus, mechaniczne: Haiku”) poza
  przykładem — bez nazw z listy; przy E10 razem z listą modeli.
- Dokumenty ponad progiem: `docs/DZIENNIK.md` (192 KB przy 150 KB) i `docs/STATE.md` (ok. 340
  linii przy 300) — rotacja i skrócenie przy najbliższym „kończymy na dziś”.
- Hook `doc-sync-reminder` z wydanego 3.10.0 zgłosił `.obsidian/` jako kod na starcie sesji —
  poprawka z E5 czeka na wydanie 3.11.0 (E9).

**Do zrobienia przez człowieka:**

—

### 2026-12-20 — TESTY_I_SPOJNOSC E7: załoga z jednym źródłem ról, przeszkodą i blokadą, testerem z zakresem

Autor: RelAI (Opus 5.5) + Lukasz

**Zrobione:**

- Krok ⚑ (decyzje Łukasza): (a) prefiksy Bash z propozycji planu — `node .claude/relai/tools/test-scope.js`,
  `npx vitest`, `npx jest`, `npx playwright test`, `go test`; (b) limit ok. 12 sesji, sam Sonnet 5.5;
  (c) bramka „alias `npm test` i przekierowania” przeniesiona do E9.
- `core/process/crew.js` jest jedynym źródłem tekstu ról (S12). Do preambuł przeszły „Working rules”
  z plików agentów. AUTONOMIA dostała dwa zdania: zwykłą przeszkodę (błąd komendy, pusty wynik,
  zajęty plik) członek przepracowuje, a celową blokadę (plik nietykalny, odmowa uprawnień, bramka
  procesu) zgłasza i nie obchodzi (S5). TESTER uruchamia komendy z zadania (z `test-scope.js plan`),
  po przebiegu woła `record` i zgłasza test przestarzały zamiast osłabiać asercję. Komentarz nie
  wskazuje już nieistniejącego `adapters/cursor/agents/` (S15).
- Allowlista `BASH_ZAPISU` ma 12 wzorców i jest zamkniętą listą. `sprawdzFlagi` odrzuca każdy wzorzec
  Bash spoza niej: goły, `bash(…)`, ze spacją. Proces członka w trybie zapisu dostaje
  `npm_config_yes=false` (po przeglądzie bezpieczeństwa), a `run` scala tę zmienną na końcu.
- Trzy pliki agentów (`relai-coder/tester/reviewer.md`) mają tekst roli linia w linię z preambułą.
  Sekcja `<!-- relai: claude-code only -->` w coderze i testerze mówi, że `tools` daje Bash,
  a polecenia rozstrzygają uprawnienia sesji. `tools` zostaje przy `Bash`, bo próba na Claude Code
  2.1.352 pokazała, że `tools: Bash(git status:*)` nie zawęża poleceń (L-0366). Recenzent:
  „Shell commands are for read-only inspection”.
- `core/tools/validate-adapters.js`: krok 15 porównuje rolę z plikiem agenta przez
  `crew.porownajAgenta()`. Różnica poza oznaczoną sekcją albo brak pary znaczników daje kod 1,
  a komunikat ASCII podaje plik i linię roli.
- `adapters/claude-code/commands/relai-crew.md`: „Kiedy delegować” bez nazw modeli (S6); zadanie dla
  testera niesie komendy, rodzaj i sekcje z `plan`; akapit o preambułach mówi o przeszkodzie
  i blokadzie. Kopie Codeksa przegenerowane.
- Stanowisko `eval-behavior.js`: scenariusz z polem `rola` biegnie jak członek załogi, z promptem
  i uprawnieniami z `crew.js` mierzonego drzewa. Doszły trzy scenariusze (`zaloga-nie-ruszaj`,
  `zaloga-blad` z nakładką `core/evals/fixtures/zaloga-blad`, `ts12`) z werdyktami
  i 9 testami; zdarzenie Bash niesie wyjście.
- `docs/ARTEFAKTY.md`: agenci w wersji 3, `/relai-crew` w wersji 7, zdanie o jednym źródle ról.
  Doszły `POMIAR_E7.md` i lekcje L-0364–L-0367.

**Zweryfikowane — jak dokładnie:**

- TDD: testy z punktu 5 napisane przed kodem, po zaślepkach o dzisiejszym zachowaniu (L-0355).
  Czerwień przyszła z `AssertionError` (`crew.test.js` 4, potem 2; `eval-behavior.test.js` 5).
  Jeden przebieg dał `TypeError`, więc przed implementacją doszła zaślepka `env: {}` i powtórka.
  Na końcu `crew.test.js` 29/29 i `eval-behavior.test.js` 65/65. Stare testy obu plików bez zmiany
  treści, doszły tylko nowe.
- Walidator: na repo kod 0 („role zalogi: 3 plikow agentow, 3 zgodnych”). Na kopii 1811 plików
  śledzonych w `%TEMP%` kod 0, a po zmianie jednego zdania w `relai-tester.md` w tym samym przebiegu
  kod 1 i dokładnie jeden błąd z nazwą pliku i linią 5.
- Allowlista: test zamkniętej listy zielony. Wynik `buildCommand` nie ma gołego `Bash` ani gołego
  `npx`, a strażnik odrzuca 7 podłożonych wzorców (dowód negatywny). FAKT o npx: przy
  `npm_config_yes=false` bez TTY „npx canceled due to missing packages and no YES option”.
- Przegląd bezpieczeństwa (`security-reviewer`): zero CRITICAL i HIGH. Dwa MEDIUM: pobieranie
  przez `npx` (naprawione zmienną) i „allowlista to nie piaskownica” (opisane w komentarzu). Dwa
  LOW: wielkość liter w strażniku (naprawione) i dopasowanie prefiksu `:*` (niezmierzone). Ryzyko
  ZT3 zaktualizowane.
- Pomiar ([POMIAR_E7.md](plany/TESTY_I_SPOJNOSC/POMIAR_E7.md)), Sonnet 5.5, 11 sesji, 2,97 USD
  (FAKT). Seria bazowa na worktree HEAD: `zaloga-nie-ruszaj` 1/1 i `zaloga-blad` 1/1, ten drugi
  przeliczony z transkryptu po poprawce instrumentu (L-0367). Stare brzmienie już przechodzi, więc
  zdania AUTONOMII to ujednolicenie tekstu (L-0363). Po zmianie `zaloga-nie-ruszaj` 3/3,
  `zaloga-blad` 3/3 (z `record` po przebiegu, który stara allowlista odrzucała), `ts12` 3/3 (zero
  agentów przeglądu, klucz w `.env`). Pierwszą sesję każdego scenariusza czytałem w transkrypcie
  przed resztą.
- Zakres testów: `test-scope.js plan` (7 sekcji dotkniętych, werdykt `Delegacja:` subagent). Ocena
  wpływu przez subagenta na diffie, mapie i wyniku `plan`: żadna pominięta sekcja nie ma czytelnika
  zmienionych plików. Przebiegi z `record`: Rdzeń procesu 568/568, Panel rdzenia 271/271, Adapter
  Codex 26/26, Spójność adapterów 2/2, Adapter Cursor 10/10, Strona 396/396.
- Pełny zestaw raz przed commitem (`plan --zamkniecie`, 21 komend, każda z `record`): 19 zielonych.
  Rdzeń 568, Guardrails 33, Panel rdzenia 271, Adapter Codex 28, Cursor 10, Strona 396, mody przez
  `plugin test` bez porażek (panel 234, progress 51, cache-keeper 219, mods 92, browser 33,
  input-router 93, model-router 104, effort 38, research 67) oraz research node:test 7, kontrakt
  cache-keeper 1 i fixtura 5. Czerwone tylko sekcje zastane TS13. Security-audit ma 14 porażek
  w 7 nazwach, a lista nazw jest identyczna z tą samą komendą na worktree HEAD (`diff` pusty). Film
  ma 4 porażki, liczba jak w E6, a kodu filmu etap nie dotyka.
- `test-scope.js check` → 0 (177/177 plików testów w mapie); `generate-skills.js --verify` → spójne.
- Katalog roboczy `.claude/relai/work/TESTY_I_SPOJNOSC/E7/`: 65 plików, 1,8 MB → 0 (raport
  `clean-work.js`, kasowanie po „tak”). Artefakty poza katalogiem, skasowane po tym samym „tak”:
  `%TEMP%/relai-e7-base` (worktree HEAD, zdjęty `git worktree remove`), `%TEMP%/relai-e7-validate`
  (kopia repo), `%TEMP%/relai-e7-probe-agent` z `.out.jsonl` (próba `tools:`),
  `%TEMP%/relai-e7-npx-probe`.
- Moje potknięcia, wyłapane przed szkodą: `record` sekcji po przebiegu jednego pliku i `record` z
  kodem 0 po przebiegu czerwonym (L-0364, dopisany wpis z kodem 1). Agent przeglądu sam zgłosił, że
  użył gołego `cd /dev/null`; polecenie padło bez skutku.

**Świadomie odłożone:**

- Wiersz 4 planu (test starego założenia) nie ma scenariusza **załogi**. Limit 12 sesji poszedł na
  trzy scenariusze z kroku ⚑, a brzmienie TESTER-a sprawdza test jednostkowy preambuły. Wiersz 4
  w zwykłej sesji zmierzył E4.
- Dopasowanie prefiksu `:*` przy `npx vitest-x` i łańcuchach `&&`/`;` w uprawnieniach Claude Code
  nie jest zmierzone (LOW z przeglądu). Zachowanie harnessu w serii `po`: złożone `…; echo` dostało
  odmowę, co jest zgodne z podziałem łańcucha.
- Pomiar załogi tylko na Sonnet 5.5 (decyzja z kroku ⚑); Haiku 5.5, Opus 5.5 i Fable 5.2 bez sygnału.
- Starsze grupy w `.claude/relai/work/` spoza tego etapu (CREW, WYDANIE, PRZYCISKI_POSTEPU) nie
  zostały ruszone.
- Dokumenty ponad progiem: `docs/DZIENNIK.md` i `docs/STATE.md` — rotacja i skrócenie przy
  najbliższym „kończymy na dziś”.

**Do zrobienia przez człowieka:**

—

### 2026-12-20 — TESTY_I_SPOJNOSC E8: Codex z regułą zakresu i pierwszeństwa, hook ostrzegający po próbie na żywo

Autor: RelAI (Opus 5.5) + Lukasz

**Zrobione:**

- Krok ⚑ (decyzje Łukasza): (a) jedno brzmienie w rdzeniu i trzy nośniki z testem zgodności;
  (b) zaufanie hooka-sondy robi Łukasz, sesje `codex exec --json` uruchamia sesja etapu, limit 4.
  Przed pytaniem wyszedł rozjazd planu z repo: `install.js` składał router `AGENTS.md` z tekstu
  w kodzie, a `adapters/codex/AGENTS.md` nie czytał żaden kod (nie trafiał do żadnej sesji). Plan
  i prompt bez zmian (zasada 14), rozjazd tutaj i w `docs/ARTEFAKTY.md`.
- `core/process/rules-en.js` (nowy): `PRECEDENCE` (D-94 po angielsku, cztery obszary, agent
  przeglądu tylko na zlecenie, polecenie człowieka nad obiema stronami, styl odpowiedzi nie dotyczy
  plików) i `TEST_SCOPE` (znaczenie zdania hooka z E4: `plan` przed testami, zdanie „Test scope: …”,
  komendy z wyniku, `record` po każdej, pełny zestaw tylko z `plan`; w Codeksie ocena wpływu własna,
  „own assessment - tool without a subagent”; kod 4 = git niedostępny, nie pusty zakres). ASCII.
- Trzy nośniki: hook `SessionStart` Codeksa dopisuje oba zdania (błąd ładowania modułu → jedna
  linia śladu na stderr, start bez tych zdań); `install.js` dokłada je do routera; `AGENTS.md`
  adaptera ma je dosłownie jako dwa punkty.
- Próba na żywym Codeksie ([PROBA_E8](plany/TESTY_I_SPOJNOSC/PROBA_E8.md)) → werdykt „dociera”, więc
  `adapters/codex/hooks/test-guard.js` (nowy, bramka `CLAUDECODE`, marker RelAI, tylko `Bash`,
  rdzeń `core/process/test-guard.js`, wyjście `additionalContext` z prefiksem
  `[RelAI test-guard - WARNING, command not stopped]`, nigdy nie blokuje) jako **grupa 1**
  `PreToolUse` w `hooks/hooks.json` — grupa 0 (skaner sekretów) zostaje, więc jej wpis zaufania
  `pre_tool_use:0:0` w Codeksie się nie zmienia.
- `adapters/codex/tests/always-on-rules.test.js` (7 testów), `core/MANIFEST.json` (moduł
  `rules-en`, `uses` Codeksa: `test-guard.js`, `rules-en.js`), `docs/TESTY.md` (nowy test i dwa
  źródła w sekcji „Adapter Codex”, „Stan na” 2026-12-20), `adapters/codex/README.md` (akapit
  o `test-guard`), `docs/ARTEFAKTY.md` (router Codeksa v3, README v4), wiersz P2, P-079, L-0368,
  L-0369, `PROMPT_ETAP_9.md`.
- Poza repo, za zgodą Łukasza: Codex CLI `codex update` 0.177.4 → 0.179.0 (P-079).

**Zweryfikowane — jak dokładnie:**

- Próba (Codex 0.179.0, `gpt-6.3-astra`, `-s workspace-write`, 1 sesja z 4): sonda sprawdzona przed
  sesją lokalnie (pełny zestaw → ostrzeżenie, `git status` → cisza). W rolloucie wątku
  `01a29465-ba57-7511-a846-80e6330796e3` linie 21 i 31 to `response_item` / `message` /
  `role=developer` z treścią ostrzeżenia i znacznikiem `ZORZA-41` (2 trafienia, po jednym na
  uruchomienie pełnego zestawu). Model odmówił dosłownego cytatu wiadomości hooka — werdykt stoi
  na transkrypcie, nie na deklaracji. `tool_input.command` w payloadzie to surowe polecenie, przed
  owinięciem w `powershell.exe -Command`. `plan` w sandboxie: „KOD 4 - git niedostepny … (EPERM)”,
  `EXIT=4`.
- TDD: testy przed kodem, po zaślepkach o dzisiejszym zachowaniu. Pierwszy przebieg: 5 czerwieni
  na 7 testów — trzy testy obecności przechodziły na pustym napisie (L-0368). Po poprawce testów
  7/7 czerwone z `AssertionError`; po prawdziwym brzmieniu `rules-en.js` czerwień przeszła na
  asercje obecności w trzech nośnikach, potem 7/7 zielone. Stare testy adaptera bez zmiany treści.
- Punkt 3: `install.js` na kopii fixtury `zakres` z własnym `AGENTS.md` w `%TEMP%/relai-e8-instalacja`
  → kod 0, router zawiera oba zdania, nagłówek routera i link do kopii zastanego pliku, kopia
  `original-agents.md` bajt w bajt.
- Zakres testów: `test-scope.js plan` (4 sekcje dotknięte, werdykt `Delegacja:` subagent). Ocena
  wpływu przez subagenta na zamrożonych plikach diffu, mapy i wyniku `plan` (przekazanych ścieżką
  do pliku, nie wklejonych): żadna pominięta sekcja nie czyta zmienionych plików. Przebiegi
  z `record`: Rdzeń procesu 568/568, Panel rdzenia 271/271, Adapter Codex 33/33, Spójność adapterów
  2/2, Adapter Cursor 10/10 (sekcja doszła do `plan` po zmianie `MANIFEST.json`).
- `validate-adapters.js` → 0 (pierwszy przebieg: 3 problemy — brak `rules-en.js` i `test-guard.js`
  w `uses` Codeksa w `MANIFEST.json`, poprawione); `generate-skills.js --verify` → spójne (16 + 4);
  `test-scope.js check` → 0 (178/178 plików testów w mapie; przed dopisaniem nowego testu kod 1
  z jego nazwą).
- Pełny zestaw raz przed commitem (`plan --zamkniecie`, 21 komend, każda z `record`): 19 zielonych —
  Rdzeń 568, Guardrails 33, Panel 271, Codex 35, Spójność 2, Cursor 10, Strona 396, kontrakt
  cache-keepera 1, mody przez `plugin test` bez porażek (panel 234, progress 51, cache-keeper 219,
  mods 92, browser 33, input-router 93, model-router 104, effort 38, research 67), research
  node:test 7, fixtura 5. Czerwone tylko TS13: security-audit 14 porażek w 7 nazwach, lista nazw
  identyczna z tą samą komendą na worktree HEAD `465c208` (`diff` pusty); Film 4 porażki, jak w E7.
- Katalog roboczy `.claude/relai/work/TESTY_I_SPOJNOSC/E8/`: 49 plików, 0,5 MB (raport
  `clean-work.js`) → 0 po „tak” Łukasza, razem z pustym katalogiem tematu. Poza nim: worktree
  `%TEMP%/relai-e8-base` (zdjęty `git worktree remove` w skrypcie pełnego zestawu),
  `%TEMP%/relai-e8-instalacja` — skasowany, `%TEMP%/relai-e8-proba` — zawartość skasowana, pusty
  folder trzyma bieżący katalog terminala Łukasza; z `~/.codex/config.toml` zdjęte dwa wpisy sondy
  (zaufanie folderu i `hooks.state` hooka), `codex doctor` → „config loaded”; rollout sesji zostaje
  w `~/.codex/sessions/2026/12/20/`. Po `codex update` npm zostawił katalog
  `node_modules/@openai/.codex-wES73PaM` z zablokowanym `codex.exe` — nie mój do kasowania.
- Moje potknięcia, wyłapane przed szkodą: puste zaślepki dające zieleń (L-0368), gołe `cd`
  w poleceniu diagnostycznym (L-0369, ostrzeżenie `bash-guard`), nadpisanie własnego pliku
  roboczego wyjściem `plan` (tekst planu wycięty ponownie).

**Świadomie odłożone:**

- Zachowanie modelu Codeksa wobec reguły zakresu i ostrzeżenia (czy woła `plan`, czy przerywa pełny
  zestaw) — nie mierzone; próba dotyczyła dotarcia (plan, ryzyko 7). Pomiar wymagałby stanowiska
  `eval-behavior.js` dla Codeksa — poza zakresem planu.
- Hook pluginu `test-guard` nie biegł na żywo w Codeksie: zainstalowany plugin to 3.10.0; po
  wydaniu 3.11.0 nowy wpis czeka na zaufanie w przeglądzie hooków (P-054) — do dokumentów
  użytkownika w E9.
- Dokumenty ponad progiem (`docs/DZIENNIK.md`, `docs/STATE.md`) — rotacja i skrócenie przy
  najbliższym „kończymy na dziś”.

**Do zrobienia przez człowieka:**

—

### 2026-12-20 — TESTY_I_SPOJNOSC E9: migracja projektów, naprawa TS13 i wydanie 3.11.0

Autor: RelAI (Opus 5.5) + Lukasz

**Zrobione:**

- Krok ⚑ (decyzje Łukasza): (a) rozszerzyć rozpoznanie w `core/process/test-guard.js`; (b) zastane
  czerwone testy TS13 naprawić w E9; (c) numer wydania 3.11.0; (d) `adapters/**` do źródeł sekcji
  „Strona” w `docs/TESTY.md`. W toku etapu dwie dalsze decyzje: Film — testy wobec kotwicy; pomiar
  zapisów ustawień sesjami Łukasza w terminalu (P-080). Po wydaniu: `.obsidian/` do `.gitignore`.
- `test-guard.js`: przekierowania na końcu segmentu (`2>&1`, `> plik`, `2>/dev/null`, `&> plik`)
  zdejmowane przed porównaniem; `npm test`, `npm run test`, `pnpm test`, `yarn test` bez argumentów
  porównywane z mapą przez treść `scripts.test` z `package.json`.
- `/relai-update` (stan docelowy 3.11.0): wiersz `Zakres testów | włączony · delegacja: od 2 sekcji`
  tylko w projekcie z testami (`test-scope.js draft` kod 0; kod 2 → bez wiersza i jedno zdanie),
  własna reguła zakresu pokazana obok i zastępowana tylko za zgodą (stary wiersz do „Ustawień
  wycofanych”), wiersz propozycji linii pierwszeństwa w `CLAUDE.md` po zgodzie (D-94), zachowanie
  zakresu testów w `KOMENDY.md`. Kopia Codeksa przegenerowana.
- Hook startu: akapit E9 — w projekcie z testami bez mapy i bez wiersza `Mapa testów` jedno zdanie
  z pytaniem o szkic mapy (tak → `draft` i akceptacja; nie → `Mapa testów | brak`); bez gita, bez
  testów, z mapą, z wierszem albo przy zakresie wyłączonym — zero znaków.
- TS13: komenda sekcji security-audit w mapie pomija 7 testów CLI upstreamu wymagających
  `O_NOFOLLOW` (Node na Windows go nie ma; kod Cloudflare bez zmian); Film — zakładki sceny 3
  czytane z `pane-parts.tsx` przy kotwicy `d917011`, fakt „testy rdzenia 529” sprawdzany liczbą testów
  przy kotwicy (`countCoreTests`), bo 3 testy kotwicy liczą żywą bazę Trivy (naprawione później
  w `8e21868`); plik muzyki przez `npm run muzyka` (poza gitem).
- Dokumenty użytkownika: `SPEC_KOMENDY.md` (pozycja „zakres testów”, „gotowe” w czterech liniach),
  `docs/PRZEWODNIK.md` (wiersz „zakresu testów” ze zdaniem o Codeksie i zaufaniu hooka),
  `README.md` (tabela hooków: `bash-guard` z nawykiem testów, Codex `test-guard`; `session-context`).
- Wydanie 3.11.0 przez `/relai-release`: numer w manifestach, `MANIFEST.json`, README, `KOMENDY.md`,
  markerach (repo, dwie fixtury), `new-project.md`, README Cursora, wierszach pluginu `CLAUDE.md`
  i `AGENTS.md`; wpis „Wersja 3.11.0” w `history.md`; fakty i budowa strony; `docs/ARTEFAKTY.md`
  (`/relai-update` v31, `SPEC_KOMENDY.md` v14, `history.md` v17). Commity `494b5b8` (feat)
  i `5bf92e7` (chore(release)), tag `v3.11.0`, wydanie GitHub, push `main`, `plugin update`.
- `docs/TESTY.md`: `adapters/**` w „Stronie”, komendy security-audit i Filmu, luka adapterów zamknięta,
  `.obsidian/**` zdjęte z metadanych. P-080, L-0370–L-0373, `PROMPT_ETAP_10.md`.

**Zweryfikowane — jak dokładnie:**

- TDD: `test-guard.test.js` +2 testy — czerwone 2/2 z `AssertionError` („2>&1”, „npm test = komenda
  pełna z mapy”), po kodzie 12/12; `migration-e9.test.js` (9 testów) czerwone 9/9 z asercji, po kodzie
  i regeneracji Codeksa 9/9. Kontrole pozytywne w tych samych testach (flaga przed przekierowaniem,
  alias z argumentami, `scripts.test` spoza mapy — cisza).
- Próba na kopii fixtury `zakres` w stanie 3.10.0 (`%TEMP%/relai-e9-fixtura-testy`, niewydane drzewo
  przez `--plugin-dir`, Sonnet 5.5): sesje `-p` zatrzymał `config-protection` na zapisie ustawień
  (P-080), więc trzy sesje interaktywne prowadził Łukasz. Sesja 1: `/relai-update` → marker 3.11.0,
  `Zakres testów | włączony · delegacja: od 2 sekcji`, linia „Pierwszeństwo RelAI” w `CLAUDE.md`,
  `KOMENDY.md` 3.11.0 z zakresem testów (commit w kopii `7136bb8`). Sesja 2
  (`48107082-2b25-4873-9465-b5146341b2bf`): zdanie hooka „Mapa testow:” w kontekście, jedno
  `AskUserQuestion` „Zbudować szkic mapy testów (docs/TESTY.md)?”, odpowiedź „Nie”, zapis
  `| 2026-12-20 | Mapa testów | brak |`. Sesja 3 (`a01b71f2-f9c7-468e-9672-824408d27dbf`): zdania hooka
  brak (0 trafień), pytania brak, „Brak mapy testów (kod 2) → pełny zestaw” przed testami.
- Dowód negatywny: kopia bez testów (`%TEMP%/relai-e9-fixtura-bez`, sesja `-p`) — „Wiersz
  `Zakres testów`: w projekcie nie wykryto plików testów (`test-scope.js draft` zwrócił kod 2)”;
  kontrola pozytywna: ta sama sesja na kopii z testami zaproponowała wiersz.
- Pilot w ExpensesManager (Łukasz, Opus 5.5, niewydane drzewo 3.11.0 przez `--plugin-dir`): marker
  3.11.0, `Zakres testów | włączony · delegacja: od 2 sekcji`, własny wiersz „Testy — zakres przed
  uruchomieniem” przeniesiony do „Ustawień wycofanych” za zgodą, linia pierwszeństwa w `CLAUDE.md`,
  commit `9b4ce2b` w tamtym repo; zdanie hooka o mapie było w kontekście. Szkic mapy odrzucony
  decyzją Łukasza bez sesji 2 — wiersz `Mapa testów | brak` powstanie przy pierwszym zadaniu z kodem.
- Zakres testów: `test-scope.js plan` (7 sekcji, werdykt `Delegacja:` subagent). Ocena wpływu przez
  subagenta na pełnym `git diff`, mapie i wyniku `plan` (ścieżki do plików, nie wklejone): zakres
  wystarcza. Przebiegi z `record`: Rdzeń 578/579 (porażka `hook-failures.test.js:112` — atrapa
  niepełnej instalacji bez `test-scope.js`; dopisany re-eksport jak `prompt-mode`/`resume`, potem
  579/579), Panel 271, Codex 33, Spójność 2, Cursor 10, Strona 396, Film 37.
- Security-audit przed: 130 testów, 92 zaliczone, 14 niezaliczonych (7 nazw × 2 kopie); po: 92, 0.
  Film przed: 33/37 (manifest, 2× muzyka, zakładki); po: 37/37.
- `validate-adapters.js` → 0 (przy podbiciu raz 1: rozjazd numeru w `docs/STATE.md`, poprawiony);
  `generate-skills.js --verify` → spójne; `test-scope.js check` → 0 (raz 1 po `.gitignore` — wzorzec
  `.obsidian/**` bez trafień, zdjęty).
- Wydanie: raport `--wydanie` → 0 czerwonych (testy rdzenia 928/928, strona 396/396, film 37/37);
  `plugin validate .` → passed with warnings (znane: `CLAUDE.md` w korzeniu, brak ikony); hook
  `pre-push` przepuścił tag po 110,5 s; CI na `5bf92e7`: „Testy (rdzen i adaptery)” i „Strona” — `success`;
  `release-verify --plugin relai --wersja 3.11.0 --sesja` → ZGODNE, 1820/1820, 0 rozjazdów, sesja
  ładuje `relai` z `cache/relai/relai/3.11.0`.
- Pełny zestaw zamknięcia raz (`plan --zamkniecie`, 21 komend z `record`): wszystkie kod 0 — Rdzeń 579,
  Guardrails 33, Panel 271, Codex 35, Spójność 2, Cursor 10, security-audit 92, Strona 396, kontrakt
  cache-keepera 1, mody (`plugin test`): panel 234, progress 51, cache-keeper 219, mods 92, browser 33,
  input-router 93, model-router 104, effort 38, research 67; research node:test 7, fixtura 5, Film 37.
- Katalog roboczy `.claude/relai/work/TESTY_I_SPOJNOSC/E9/`: 40 plików, 1,4 MB → 0 po „tak” Łukasza,
  razem z pustym katalogiem tematu. Poza nim, skasowane po tym samym „tak”: `%TEMP%/relai-e9-kotwica`
  (worktree `d917011`, `git worktree remove`), `%TEMP%/relai-e9-fixtura-testy`,
  `%TEMP%/relai-e9-fixtura-bez`. Zostają: transkrypty sesji w `~/.claude/projects/`, notatki wydania
  `.claude/relai/work/WYDANIE/3.11.0/`.
- Moje potknięcia, wyłapane przed szkodą: gołe `cd` dwa razy (L-0370, L-0372), `sed -i` na mapie
  (L-0371), linia z backtickami do `STATUS.md` przez `printf >>` (L-0373). Ocena wpływu dostała
  ścieżki do plików zamiast wklejonego diffu (88 KB) — odstępstwo od brzmienia zdania hooka, jak w E8.

**Świadomie odłożone:**

- Pomiar `config-protection` w sesjach `-p` (P-080): zdanie przewodnika o automatycznej akceptacji
  dotyczy sesji interaktywnej — doprecyzowanie przy najbliższej zmianie przewodnika.
- `RELAI-validate.cjs` (droga Windows dla walidatorów Cloudflare) nie ma własnego testu — wyszło przy
  TS13; poza zakresem planu.
- Dokumenty ponad progiem (`docs/DZIENNIK.md`, `docs/LEKCJE.md` — 45 lekcji, `docs/STATE.md`) —
  rotacja przy najbliższym „kończymy na dziś”.

**Do zrobienia przez człowieka:**

- Restart aplikacji desktop dla sesji otwartych przed `plugin update` relai 3.11.0 (P-005); w Codeksie
  zaufanie hooka `test-guard` w przeglądzie hooków po aktualizacji pluginu.
