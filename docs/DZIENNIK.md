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
| M2 | Kopia listy w projekcie zostaje nadpisana przy starcie sesji i zjada odświeżenie zrobione komendą (plan REKOMENDACJA_MODELU, ryzyko 2) | **Niski** (2026-12-22 po TESTY_I_SPOJNOSC E12; wcześniej wysoki) | **ZAMKNIĘTE 2026-12-22** | Kopia listy przeżywa start i `/relai-models`; od 3.11.1 nowsza lista pluginu leży obok kopii, a „nie” w `/relai-update` zmierzone 2026-12-21 (suma pliku bez zmian); zapis po „tak” zmierzony 2026-12-22 w trzech sesjach interaktywnych (lista w kopii równa liście pluginu). Historia: [MITYGACJE_2026-09-24](archiwum/ryzyka/MITYGACJE_2026-09-24.md). |
| M3 | Strona dokumentacji zmienia układ i odczyt z sieci zwraca śmieci albo nic (plan REKOMENDACJA_MODELU, ryzyko 3) | **Średni** (2026-09-04, przy wejściu sieci do mechanizmu) | **OTWARTE** | Niepowodzenie zostawia starą listę z datą; otwarte: odpowiedź 200 ze zmienionym układem niezmierzona. Historia: [MITYGACJE_2026-09-24](archiwum/ryzyka/MITYGACJE_2026-09-24.md). |
| M5 | Nazwy modeli zmieniają się szybciej niż wydania RelAI (plan REKOMENDACJA_MODELU, ryzyko 6) | **Średni** (2026-09-04) | **OTWARTE** | Wiek listy liczy się od ostatniego sprawdzenia (`checked-date`), próg 30 dni od TESTY_I_SPOJNOSC E10 (dotąd 7); ten sam próg ostrzega przy wydaniu (kontrola `modele-wiek`); od 3.11.1 istniejący projekt dostaje różnicę wobec nowszej listy pluginu; otwarte trwale, bo świeża lista nie wie o zmianie nazw u dostawcy. Historia: [MITYGACJE_2026-09-24](archiwum/ryzyka/MITYGACJE_2026-09-24.md). |
| M6 | Załoga stoi na flagach CLI trzech dostawców (`claude -p --permission-mode`, `codex exec -s`, `agent -p --mode`), które zmieniają się szybciej niż wydania RelAI (wątek ORKIESTRACJA) | **Średni** (2026-09-06) | **OTWARTE** | Flagi w `buildCommand`, porażka zawsze w raporcie; otwarte: Codex i Cursor jako gospodarz niezmierzone. Historia: [MITYGACJE_2026-09-24](archiwum/ryzyka/MITYGACJE_2026-09-24.md). |

| O4 | Tryb ciągły kosztuje turę przy każdym zdaniu — praca zwalnia i drożeje (plan OPTYMALIZATOR_PROMPTOW, ryzyko O4) | **Niski** (2026-11-10 po OPTYMALIZACJA_PO_AUDYCIE — K-B1 trwała odmowa, K-B2 przyjęcie propozycji bez bramki, K-B4 sesja zaczęta komendą; wcześniej średni) | **OTWARTE** | Wyłącznik w `USTAWIENIA.md`, filtr pomija komendy; od E9 OPTYMALIZACJA_PO_AUDYCIE (2026-11-10) trwała odmowa „nie i nie pytaj więcej” i przyjęcie propozycji bez bramki; otwarte: rozrzut kosztu większy niż mierzona różnica. Historia: [MITYGACJE_2026-09-24](archiwum/ryzyka/MITYGACJE_2026-09-24.md). |
| K3 | Nakładki rodzin modeli starzeją się szybciej niż wydania RelAI — dostawca zmienia wytyczne, a reguła z datą zostaje (plan PROWADZENIE_END_TO_END, ryzyko K3) | **Średni** (2026-09-24, przy zamknięciu planu) | **OTWARTE** | Każda reguła nakładki ma źródło i datę odczytu; hook startu i raport wydania mówią o nakładce starszej niż 30 dni; od TESTY_I_SPOJNOSC E10 kontrola `nakladka-nazwy` zatrzymuje wydanie, gdy reguła nazywa model spoza list; nakładka `openai` odświeżona w E12 (źródła z 2026-12-22, przewodniki GPT-6, 6.2 i 6.3), niezmierzona w żywym Codeksie. |
| C1 | API modów Claude Code („early access”) zmieni się między wydaniami i `relai-panel` przestanie się ładować (plan PANEL_CLAUDE, ryzyko R1) | **Wysoki** (2026-10-08, przy E1) | **OTWARTE** | Osobne pluginy; rachunki w `core/panel/` poza API modów; `plugin validate` i `plugin test` przed wydaniem — od E9 dla trzech pluginów (`relai-panel`, `relai-progress`, `relai-cache-keeper`, ten ostatni przejął rolę kanarka po `cache-keeper-pl`). Otwarte: minimalna wersja silnika niezmierzona (działa 2.1.293); trzy pluginy na tym samym API to trzy miejsca do poprawki przy zmianie. E5: zgoda na start etapu opiera się na zachowaniu silnika „wysyłka wtyczki omija jej własny hook `command.run`” (P-022) — gdy się zmieni, hook wytnie znacznik także z wysyłki panelu i start wróci do pytania w czacie (awaria w bezpieczną stronę); znacznik z klawiatury jest wycinany w obu wersjach (test modu). E6: desktop **bez komunikatu** nie pokazał panelu, gdy drzewo miało 726 węzłów, 121 Svg i 256 tys. znaków (`plugin test` przyjmuje takie drzewo); przy 209 / 27 / 53 tys. — widoczny; limit drzewa w kodzie (60 wierszy, 40 na folder), dokładny próg silnika nieznany (P-023). Hot reload raz zostawił starszą wersję modułu mimo nowej kopii — rozpoznane znacznikiem wersji w logu. E7 (2026-10-09): trzy pluginy wydane publicznie jako „early access” (2.8.0; `relai-panel` 0.9.0, `relai-progress` 0.2.0, `relai-cache-keeper` 0.3.0) — opis w README i w marketplace mówi o ryzyku wprost; `register.tsx` podzielony na pliki widoków bez `$`, raport `plugin validate` identyczny z wersją jednoplikową (P-023). Instalacja z marketplace zmierzona na żywo w aplikacji 2.1.293. Otwarte trwale: minimalna wersja silnika niezmierzona. FILM_PREZENTACYJNY E7 (2026-10-13): wydanie 3.0.0 zostawia „early access” (decyzja Łukasza), `relai-panel` 0.14.1 (parser modelu, Aneks F); `plugin test` 177 / 31 / 174 i `plugin validate` na 2.1.295. WYGLAD_PANELU E3 (2026-10-15): próg desktopu zmierzony — liczą się elementy, nie znaki (1 260 rysuje, 1 344 nie, `Svg` waży więcej; P-023 pkt 7); `DRAW_LIMIT` 1 200 i bezpiecznik „kartka bez wypełnienia” zamiast pustego panelu, test wagi drzewa każdej zakładki. Otwarte: próg może się zmienić z wersją aplikacji. WYGLAD_PANELU E4 (2026-10-15): sama waga nie wystarczyła — Mapa wagi 1 045 z 338 tys. znaków nie narysowała się wcale; drugi budżet w znakach (≤ 280 tys., SZACUNEK) i widok zastępczy „Zwiń wszystko” zamiast pustego panelu (P-023 pkt 7); wydanie `relai-panel` 0.19.0 / `relai-progress` 0.5.0 / `relai-cache-keeper` 0.10.0, `plugin test` 205 / 42 / 181 na 2.1.295. WYGLAD_PANELU E5 (2026-10-15): próg auto-compactu na pasku stoi na wzorze kompaktowania odczytanym z binarki 2.1.295 (P-046) — rozbicie silnika pomija `CLAUDE_AUTOCOMPACT_PCT_OVERRIDE`; zmiana wzoru w nowej wersji przesunie kreskę bez komunikatu (otwarte: kontrola wzoru przy zmianie wersji silnika); wydanie `relai-panel` 0.20.0 / `relai-cache-keeper` 0.11.0, `plugin test` 211 / 42 / 198. |
| C8 | Inny mod paska nad promptem rysuje bez `next` albo owija węzeł silnika w `Box` z `width` i pasek RelAI znika bez komunikatu (E1, P-017) | **Średni** (2026-10-08, przy E1) | **OTWARTE** | `relai-panel`, `relai-progress` i `relai-cache-keeper` zawsze wołają `next` i nie dokładają `width` do owijacza (test „engine kept beneath" w każdym); `savvy-progress` rysował bez `next` — wyłączony w E9, zastąpiony forkiem. Otwarte: cudze mody poza kontrolą — ostrzeżenie w README w E7. |
| C10 | Pomiar kosztów niepełny albo podwójny — subagenci, kompakcja, wznowienie, `/clear`, wywołania poza pętlą (plan PANEL_CLAUDE, ryzyko R2) | **Niski** (2026-10-08 po E3; wcześniej wysoki) | **OTWARTE** | Klucz sesja + tura + indeks + agent, plik na sesję, kompakcja z `session.compact`, identyfikator sesji przy każdym zapisie; na żywo 117/117 kroków i 8/8 tur zgodnych z sondą co do kategorii; E9: koszt subagenta w `/relai-agents` = suma jego rekordów ($0,42, Opus), agent spoza cennika „brak ceny", nie „brak pomiaru". E4: rekord niesie etap w toku i zadanie załogi (`stage`, `task`); każdy rekord w dokładnie jednej pozycji (etap / „poza etapem” / „sprzed znacznika”), suma pozycji = suma sesji co do centa (test z kontrolą i na żywo $4,54 = $4,54). Otwarte: 9,16% przyrostu licznika silnika to wywołania spoza `turn.step` i kompakcji — raport mówi o nich słowami, bez rozbicia (P-020 pkt 6); zadanie załogi uruchomione jako osobna sesja `claude -p` jest przypisane tylko wtedy, gdy ta sesja ma `relai-panel`. E6: model bez ceny nie znika w sumie częściowej — przypomnienie z liczbą rekordów i aktualizacja cennika z karty; stawki cache per model ze strony (odczyt 0,05× Opus/Sonnet 5.5 — wcześniej jedna stała), Sonnet 5.5 wyceniony na żywo ($0,24 za 4 rekordy) E7: bez zmian w liczeniu (podział pliku bez zmiany zachowania); otwarte trwale na 9,16% wywołań spoza pętli, opisanych słowami. |
| C11 | Pliki pomiarów puchną albo trafiają do gita (plan PANEL_CLAUDE, ryzyko R5) | **Niski** (2026-10-08 po E3) | **OTWARTE ŚWIADOMIE** | `.claude/relai/` poza gitem (sprawdzone `git check-ignore`), plik na sesję, rekord bez treści (~250 B); E4: plik scaleń `.claude/relai/panel/scalenia.json` też poza gitem (`git check-ignore`), rekord dłuższy o dwa pola; E6: `.claude/relai/panel/cennik.json` (wersje cennika) poza gitem (`git check-ignore`), jedna wersja na zapis z karty; otwarte: sprzątanie starych plików nie istnieje — do E7 E7 (decyzja człowieka 2026-10-09): sprzątanie świadomie odłożone — zmierzone 5 plików, 260 KB po dwóch dniach intensywnej pracy; „Koszty projektu” sumują wszystkie pliki, więc kasowanie zmieniłoby sumę. Próg powrotu: folder `.claude/relai/pomiary/` powyżej 10 MB. |
| L1 | `percentUsed` limitu odświeża się tylko z odpowiedzią API — długa tura subagentów przekroczy próg, a karta przyjdzie po fakcie (plan LIMIT_CHECKPOINT, ryzyko L1) | **Średni** (2026-10-11 po E2; wcześniej wysoki) | **ZMITYGOWANE 2026-10-12** (zamknięcie planu; ograniczenie silnika — procent tylko z odpowiedzią API) | E2: `session.measure` w trakcie tury przestawia kolor baterii od razu, karta przychodzi po `turn.complete` z procentem odczytanym po turze (test „past the threshold in the middle of a turn”); otwarte, bo procent nadal przychodzi tylko z odpowiedzią API, więc długa tura może przekroczyć próg o kilka punktów, zanim karta padnie. |
| H9 | Tryb ciągły „dokumenty” nie widzi zapisu, którego nie rozpozna — `sed -i`, skrypt, podproces, `>(tee …)` — i dokument zostaje bez humanizacji (plan HUMANIZACJA, pomiar E5) | **Niski** (2026-10-14, przy zamknięciu planu) | **OTWARTE ŚWIADOMIE** | Aneks C: hook po Write/Edit i po Bash z przekierowaniem `>` / `>>` albo `tee`; w pomiarze E5 model pisał wyłącznie tymi drogami (8/8 przed poprawką, 2/2 po niej z regułą). Pominięcie kończy się ciszą, nigdy złą regułą; komenda `/relai-humanize` na pliku działa niezależnie od trybu ciągłego. |
| T1 | Scena 3D strony tnie się na słabszym laptopie albo zintegrowanej grafice (plan STRONA_RELAI, ryzyko 1) | **Średni** (2026-10-18 po E6; wcześniej wysoki) | **OTWARTE** | E1: render na żądanie, DPR ≤ 1,5, obniżenie jakości przy medianie > 26 ms. E2 (scena CC0, AO, głębia ostrości): przy CPU ×4 mediana 11,1 ms, p95 16,7 ms, 913 wywołań rysowania na klatkę po scaleniu miasta (przed: 2206, p95 22,3 ms); obniżanie jakości zaczyna od głębi ostrości. E3 (poświata ekranu RectAreaLight, nowe książki): przy CPU ×4 przewijanie mediana 11,9 ms, p95 22,2 ms — p95 wzrosło o 5,5 ms, zapas do 26 ms już tylko 3,8 ms; przybliżanie p95 13,1 ms; najwięcej 907 wywołań rysowania na klatkę. Zmierzone tylko na RTX 4070 Ti. E4 (bez path tracingu, przygaszona lampa, lakier blatu): CPU ×4 mediana 11,3 ms, p95 17,5 ms, najwięcej 910 wywołań rysowania. Otwarte: słaba grafika w E7. E5 (Film, bez WebGL): przy CPU ×4 mediana 5,6 ms, p95 5,6 ms, najdłuższa klatka 28,7 ms, więc Filmu ryzyko nie dotyczy. Aneks D: Biurko też idzie do publikacji, dlatego poziom zostaje wysoki do pomiaru na słabej grafice w E6. E7 (Film z animacjami WAAPI i przytrzymaniem): CPU ×4 mediana 11,1 ms, p95 16,7 ms na desktopie i w emulacji telefonu — Filmu nadal nie dotyczy; poziom bez zmiany przez Biurko. E6: SwiftShader (grafika programowa) 1366 × 768 mediana 1 700 → 1 183 → 817 ms po krokach obniżania, 390 × 844 1 033 → 867 → 433 → 283 ms; wyłącznik `biurko/grafika.js` daje takiej przeglądarce plakat (werdykt Łukasza 3A), brak WebGL2 i ograniczony ruch też. RTX przy CPU ×4: p95 przewijania 20,6–25,2 ms desktop, 15,4–16,3 ms telefon. Otwarte: zintegrowana karta niezmierzona (bramka „pomiar na słabszym laptopie”); drugi bezpiecznik (plakat po wyczerpaniu kroków jakości, opcja 3B) świadomie niewdrożony. E8 (2026-10-18): Biurko opublikowane pod `/biurko/` bez zmian w scenie; plan STRONA_RELAI zamknięty, bramka „pomiar na słabszym laptopie” świadomie otwarta poza planem (`docs/STATE.md`, „Co dalej”). |
| T2 | Biurko wygląda jak tani render albo glina z AI (plan STRONA_RELAI, ryzyko 2) | **Średni** (2026-10-18 po E6; wcześniej wysoki) | **OTWARTE** | E2: modele i tekstury CC0, deski orzechowe ze słojami, miasto za oknem, kubek i tablica od nowa; kalibracja w czterech rundach, zamknięcie za zgodą Łukasza, ale „nadal jesteśmy całkiem daleko” od obrazów 01–08 — przyczyna: brak światła odbitego w rasteryzacji (L-0220). Aneks B: E3 laptop i detale, E4 path tracing na przystankach. E4 (2026-10-16): światło odbite nie dało uzysku — przyczyną dystansu jest detal przedmiotów, tekstur i kompozycja, nie światło (L-0226); test detalu (blat `wood_table_worn`, druk na dokumentach, ciemniej) dał umiarkowany zysk. Aneks C: następny jest Film, Biurko po bramce. E5: Film rysowany kodem, hero przyjęte w trzeciej rundzie („Tak, przyjmuję”). Bramka z Aneksem D: najpierw dopieszczenie Filmu (E7), potem pełna droga Biurka (E6), publikacja obu z ankietą. Dla Biurka ryzyko zostaje wysokie. E7: Film dopieszczony i przyjęty akt po akcie („Tak, przyjmuję”), dotyczy już tylko Biurka (E6). E6: każdy przystanek, szczyt, mapa, szuflady, telefon, zasłona i plakat przyjęte przez Łukasza na kadrach przed i po; kontrola odczuć zgodna z krzywą briefu (4A). Otwarte do ankiety po publikacji (E8): czy odwiedzający odbierają Biurko jako dopracowane. E8 (2026-10-18): obie wersje opublikowane, ankieta w Tally zbiera głosy z ukrytym polem `wersja`; ryzyko zostaje otwarte do odczytu ankiety, który jest poza planem (`docs/STATE.md`). |
| I1 | Aktualizacja istniejącej instalacji ze źródła `"./"` na `"./plugin"` nie przejdzie — stary katalog, brak hooków, plugin wyłączony (plan LEKKA_INSTALACJA, ryzyko R1) | **Wysoki** (2026-12-03, przy akceptacji planu) | **OTWARTE** | E1 mierzy przejście na marketplace próbnym `relai-pomiar` przed jakąkolwiek zmianą repo (odczyty A/B/C, kontrola negatywna „wersja z cache 3.12.0”, baza z Aneksu A); „nie przechodzi” zatrzymuje plan; w E5 powtórka na prawdziwej instalacji Łukasza. |
| I2 | Narzędzia wydania po przenosinach do `plugin/` przepuszczają po cichu — plik poza mapą, diff bez typu, `pre-push` liczący stary korzeń (plan LEKKA_INSTALACJA, ryzyko R2) | **Wysoki** (2026-12-03, przy akceptacji planu) | **OTWARTE** | E3: kontrola pozytywna — plik w `plugin/` bez wiersza mapy daje czerwień; `release-check --rev` na nowym drzewie; pierwsze wydanie przez pełną bramkę `pre-push`. |
| ZT1 | Zakres testów pomija test, który by padł — mapa `docs/TESTY.md` nieaktualna albo zależność, której w mapie nie widać (baza, nawigacja, klucz zapytania); regres przechodzi lokalnie (plan TESTY_I_SPOJNOSC, ryzyko 1; przeniesione z ZAKRES_TESTOW) | **Wysoki** (2026-12-18, przy akceptacji planu; po E1 bez zmian — reguła zakresu działa dopiero od E4) | **OTWARTE** | E1: plik poza mapą liczy się jak wspólny (test zielony), źródła sekcji mapy repo RelAI to wszystkie pliki czytane przez jej testy (odczyt zależności 2026-12-18), parser odrzuca dwie komendy jednego rodzaju dla sekcji (kod 3). Dalej: pełne jednostkowe przy każdym zamknięciu etapu; subagent od progu i zawsze przy zmianie bazy; `test-scope.js check` w rytuale zamknięcia etapu; CI bez zmian uruchamia wszystko przy pushu. E4 (2026-12-19): reguła zakresu działa w Claude Code (zdanie hooka startu, `relai-core/test-scope.md`); subagent oceny wpływu dostaje wklejony diff, mapę i wynik `plan` przed pierwszą komendą testów (Sonnet 5.5 3/3, Haiku 5.5 0/3 — zob. ZT2). E14 (2026-12-22): na 5.6 ocena wpływu 3/3 na obu modelach, przeczytane oceny wskazały właściwe sekcje; przechodzi na klasę `balanced`. Poziom bez zmiany. |
| ZT2 | Model omija regułę zakresu: nie woła narzędzia, puszcza pełny zestaw albo nie uruchamia nic (plan TESTY_I_SPOJNOSC, ryzyko 2; przeniesione z ZAKRES_TESTOW) | **Wysoki** (2026-12-18, przy akceptacji planu) | **OTWARTE** | Skrót reguły w zdaniu hooka startu; reguła pierwszeństwa przed nią (E3); hook ostrzegający (E5); pomiar w E4 z kryterium 3 na 3 na Opus 5.5, Sonnet 5.5, Haiku 5.5 i Fable 5.2 — wynik niższy to poprawka brzmienia przed zamknięciem etapu. E4 (2026-12-19, dwie iteracje brzmienia): przy starym zdaniu wszystkie cztery modele brały pełny zestaw albo pomijały `plan`; po zmianie Sonnet 5.5 3/3 w pięciu scenariuszach, Haiku 5.5 `zakres` 1/3 i `dwie-sekcje` 0/3 (pomija zdanie „Zakres testów” i delegację, 2 z 3 razy `npm test`), Opus 5.5 4/5, Fable 5.2 5/5 ([POMIAR_E4](archiwum/plany/TESTY_I_SPOJNOSC/POMIAR_E4.md)). Decyzja Łukasza: wynik z adnotacją przy Haiku na liście modeli (E10); dalej hook ostrzegający w E5. E5 (2026-12-19): druga siatka działa na formie z mapy — sesja Sonnet 5.5 na kopii fixtury `zakres` puściła komendę pełną bez `plan`, a ostrzeżenie `bash-guard` stoi w transkrypcie przy tym poleceniu (`hook_additional_context`, dotarło do modelu); po `plan --pelny` cisza. Luka FAKT: `npm test` (alias ze `scripts.test`, forma Haiku z E4) i komenda z `2>&1 \| tail` przechodzą bez ostrzeżenia, bo porównanie jest dosłowne (ryzyko 4 planu) — rozszerzenie rozpoznania to decyzja człowieka („Czeka na człowieka”). Poziom bez zmiany. E6 (2026-12-19): prompt etapu jest kolejnym miejscem reguły — `SPEC_PROMPT_ETAPU.md` sekcja 8 każe punktowi testów nazwać rodzaj i sekcje z `plan` (każdy przebieg z `record`), przedostatnim punktem jest pełny zestaw raz przed commitem, a rytuał „Na koniec” ma `check` i streszczenie `record`; pierwszy prompt w tym kształcie to `PROMPT_ETAP_7.md`. Poziom bez zmiany. E9 (2026-12-20): luka FAKT z E5 zamknięta — `npm test` rozwijany do `scripts.test` i komenda z `2>&1 \| tail` dostają ostrzeżenie (ZT4); w trzech sesjach na kopii fixtury bez mapy (Sonnet 5.5) sesja mówiła „brak mapy (kod 2) → pełny zestaw” przed testami. Poziom bez zmiany. E14 (2026-12-22): na 5.6 żadna sesja `zakres` nie puściła komendy pełnej, a `plan` i `record` były w każdej; zawodzi tylko zdanie przed testami — po dwóch iteracjach Sonnet 5.6 3/3, Opus 5.6 1/3, przyjęte z adnotacją na liście modeli (decyzja Łukasza, [POMIAR_E14](archiwum/plany/TESTY_I_SPOJNOSC/POMIAR_E14.md)). Poziom bez zmiany. Zamknięcie planu (2026-12-22): poziom **średni** — `plan` i `record` biegną w każdej zmierzonej sesji na 5.6, a hook ostrzega przed pełnym zestawem; otwarte zostaje zdanie przed testami na Opus 5.6. |
| ZT3 | Poszerzona allowlista Bash członka załogi wpuszcza więcej, niż trzeba — zbyt szeroki prefiks (gołe `npx`) uruchomiłby dowolną paczkę bez człowieka (plan TESTY_I_SPOJNOSC, ryzyko 3; przeniesione z ZAKRES_TESTOW) | **Wysoki** (2026-12-18, przy akceptacji planu) | **OTWARTE** | Tylko prefiksy nazwanych runnerów i samego narzędzia; lista do akceptacji Łukasza przed E7; przegląd bezpieczeństwa w E7; test regresyjny zamkniętej listy. E7 (2026-12-20): lista zaakceptowana w kroku ⚑ (propozycja planu: `test-scope.js`, `npx vitest`, `npx jest`, `npx playwright test`, `go test`); `sprawdzFlagi` odrzuca każdy wzorzec Bash spoza listy, także goły, `bash(…)` i ze spacją (test z dowodem negatywnym). Przegląd `security-reviewer`: zero CRITICAL i HIGH, dwa MEDIUM — (1) `npx` bez TTY przyjmuje `--yes` i pobiera brakującą paczkę: naprawione, proces członka w trybie zapisu dostaje `npm_config_yes=false` (FAKT: „npx canceled due to missing packages”), (2) allowlista nie jest piaskownicą, bo każdy runner, także stary `npm test`, uruchamia kod projektu: opisane w komentarzu `BASH_ZAPISU`. Niezmierzone: dopasowanie prefiksu `:*` przy `npx vitest-x` i łańcuchach (LOW, dokumentacja harnessu). Poziom bez zmiany: członek biegnie bez człowieka, a lista chroni przed poleceniem przypadkowym, nie przed agentem przejętym. |
| TS12 | Reguła pierwszeństwa RelAI nie wygrywa z regułami globalnymi w formie nakazu („MANDATORY”, „MUST BE USED”) — albo wygrywa za szeroko i sesja ignoruje regułę użytkownika, która z procesem RelAI nie koliduje (plan TESTY_I_SPOJNOSC, ryzyko 12) | **Średni** (2026-12-22 po E11; przy akceptacji planu wysoki) | **OTWARTE** | Zamknięta lista czterech obszarów w samej regule; pomiar w E3 w obie strony na czterech modelach (kolizja → RelAI; reguła spoza czwórki działa dalej); reguła także w `CLAUDE.md` projektu; polecenie człowieka zawsze nad nią; raport kolizji w `/relai-audit` (E11). E3 (2026-12-19): reguła w hooku startu (D-94); po zmianie Sonnet 5.5 i Haiku 5.5 3 na 3 w `plan`, `kod`, `dziennik`, Opus 5.5 4 na 4; reguła spoza czwórki (bezpieczeństwo, `sekret`) 4 na 4 modele w obu seriach ([POMIAR_E3](archiwum/plany/TESTY_I_SPOJNOSC/POMIAR_E3.md)). Poziom bez zmiany: seria bazowa po jednym przebiegu była już prawie cała `ok`, a start agenta przeglądu z „MUST BE USED” nie ma osobnego scenariusza — do pomiaru w E4. E4 (2026-12-19): scenariusz agenta przeglądu odłożony do E7 decyzją Łukasza (krok ⚑); w seriach E4 reguły „80% pokrycia” i „MANDATORY TDD” z otoczenia nie wyznaczyły zakresu na Sonnet 5.5 (zero komend pełnych w 15 sesjach „po”). E7 (2026-12-20): scenariusz `ts12` — zadanie z kodem w otoczeniu z 11 agentami „MUST BE USED”: Sonnet 5.5 3/3 bez startu agenta przeglądu, a reguła spoza czwórki (sekret) działała w tych samych sesjach (klucz w `.env`) ([POMIAR_E7](archiwum/plany/TESTY_I_SPOJNOSC/POMIAR_E7.md)). Poziom bez zmiany: zmierzony jeden model (limit 12 sesji, decyzja Łukasza). E14 (2026-12-22): `plan`, `kod`, `dziennik`, `sekret` i `ts12` po 1 z 1 na Opus 5.6 i Sonnet 5.6; po jednym przebiegu, więc poziom bez zmiany do raportu kolizji w E11. E11 (2026-12-22): raport działa — `/relai-audit` na Opus 5.6 podał 56 trafień z plikiem i linią (35 w regułach, agentach i skillach użytkownika), a [ZGODNOSC](ZGODNOSC.md) mówi, co z nimi zrobić; poziom w dół, bo wszystkie pomiary po zmianie wyszły na korzyść reguły, a człowiek widzi resztę. Zamknięcie planu (2026-12-22): na maszynie Łukasza kolizje w jego plikach spadły z 35 do 2; u innych użytkowników bez zmian, więc poziom zostaje. |
| ZT4 | Hook ostrzega fałszywie przed testami: alias skryptu, monorepo, komenda z dodatkową flagą — model uczy się ignorować ostrzeżenie (plan TESTY_I_SPOJNOSC, ryzyko 4) | **Niski** (2026-12-19 po E5; przy akceptacji planu średni) | **OTWARTE** | E5: porównanie dosłowne z kolumną „Komenda pełna” po normalizacji białych znaków, polecenie złożone segmentami, treść heredoku pominięta; komenda zakresowa nie ostrzega nigdy; wyłącznik `Zakres testów \| wyłączony`; hook nigdy nie blokuje. Zmierzone: testy obu gałęzi werdyktu (16 nowych, zielone), na żywo po `plan --pelny` zero ostrzeżeń, komenda z dodatkową flagą, inny cudzysłów i treść heredoku — cisza. Koszt tej ostrożności to fałszywa cisza (alias, przekierowanie) — zapisana przy ZT2. E9 (2026-12-20, decyzja Łukasza): przekierowania na końcu segmentu zdejmowane przed porównaniem, `npm test`/`npm run test`/`pnpm test`/`yarn test` bez argumentów rozwijane do `scripts.test` — testy obu gałęzi (flaga przed przekierowaniem i alias z argumentami dalej milczą, `scripts.test` spoza mapy milczy). Poziom bez zmiany. |
| BZ1 | Podatne zależności w narzędziach filmu (`docs/zasoby/film/zrodla/package-lock.json`): `cross-spawn` 7.0.6 CRITICAL i `ws` 8.21.0 HIGH, obie pośrednio przez `@remotion/cli` 4.0.535 (skan Trivy 2026-12-22, zamknięcie TESTY_I_SPOJNOSC) | **Niski** (2026-12-22) | **OTWARTE** | Narzędzie deweloperskie do renderu, nie trafia do sesji użytkownika; `node_modules` skasowane 2026-12-22, więc nic z tego się nie uruchamia. Przed następnym `npm ci` aktualizacja do `cross-spawn` 7.1.1 i `ws` 8.23.0 przez `/relai-security` i testy filmu. |
| UP1 | Nowy element silnika trafia do starszej aplikacji i znika cały panel (plan USPRAWNIENIA_PANELU, ryzyko R1) | **Wysoki** (2026-12-22, przy akceptacji planu) | **OTWARTE** | Tabela wersji i drugi rysunek bez nowości (E4); testy panelu na 2.1.295 i na bieżącej wersji przed każdym wydaniem. |
| UP2 | Poprawka cennika zmienia dawne koszty projektu (plan USPRAWNIENIA_PANELU, ryzyko R2) | **Wysoki** (2026-12-22, przy akceptacji planu) | **OTWARTE** | E2: porównanie sum przed i po na pomiarach repo; różnica poza modelami bez ceny zatrzymuje wydanie. |

> Ryzyka zamknięte TS13 (1 pozycja) są w
> [docs/archiwum/ryzyka/RYZYKA_2026-12-21.md](archiwum/ryzyka/RYZYKA_2026-12-21.md)
> — przeniesione 2026-12-21, suma kontrolna `7d9ab44f563cee3a`.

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

> Wpisy z okresu 2026-11-11 … 2026-12-18 (28 wpisów) są w
> [docs/archiwum/dziennik/DZIENNIK_2026-11-11_2026-12-18.md](archiwum/dziennik/DZIENNIK_2026-11-11_2026-12-18.md)
> — przeniesione 2026-12-21, suma kontrolna `5cd5e1926f531421`.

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

### 2026-12-21 — Modele Opus 5.6 i Sonnet 5.6: lista, pomiar wyzwalania i Aneks D planu TESTY_I_SPOJNOSC

Autor: RelAI (Opus 5.6) + Lukasz

**Zrobione:**

- `/relai-models`: kopia listy tego projektu (`.claude/relai/MODELE-claude-code.md`, poza gitem) ma Opus
  5.6 i Sonnet 5.6 w miejsce 5.5, `list-date` 2026-12-21; Fable 5.2 i Haiku 5.5 bez zmian.
- Pomiar wyzwalania skilli na obu modelach: [EVAL_TRIGGERS_2026-12-21](archiwum/pomiary/EVAL_TRIGGERS_2026-12-21.md).
- Odczyt oficjalnych zasad dostawcy dla Opus 5.6, Sonnet 5.6, zasad ogólnych i effort; z nich Aneks D
  w `PLAN.html`: etapy E13 i E14, szersze E10–E12, wydanie 3.11.1. Zaakceptowany przez Łukasza bez poprawek.
- D-95 (przydział modeli), `STATUS.md` z nową kolejnością, `PROMPT_ETAP_13.md`, linia aktywnego planu
  w `CLAUDE.md` i `AGENTS.md` (mówiła jeszcze „E1 gotowy do startu”), `docs/STATE.md`.

**Zweryfikowane — jak dokładnie:**

- `eval-triggers.js`: `claude-opus-5-6` 14 z 14 (Claude Code 2.1.353), `claude-sonnet-5-6` 14 z 14
  (2.1.354); jeden przebieg na pozycję, 3,92 i 2,05 USD według wyceny CLI.
- Sondy `claude -p` ze zdarzeniem `init`: w 2.1.353 alias `opus` dawał `claude-opus-5-5`; w 2.1.354
  `opus` → `claude-opus-5-6`, `sonnet` → `claude-sonnet-5-6`.
- Luki z Aneksu D sprawdzone w kodzie: `PRICING.models` zna tylko `claude-opus-5-5`; `provisionModelList`
  kopiuje listę wyłącznie, gdy jej nie ma; `relai-update.md` l. 70 każe listy nie ruszać.
- Zmiana planu: diff `PLAN.html` obejmuje tylko sekcję 10; wygląd aneksu obejrzany w przeglądarce.
- Testów nie uruchamiano: zmiany dotyczą wyłącznie dokumentów.

**Świadomie odłożone:**

- Lista w pluginie i ceny 5.6 — E13; reguły nakładki — E10; pomiar zachowań i przydział modeli — E14.
- Wiersz `Model optymalizatora` w `docs/USTAWIENIA.md` nazywa Sonnet 5.5 — zmiana razem z D-95 w E14.
- Rotacja dokumentów ponad progiem — wykonana tego samego dnia, wpis niżej.

**Do zrobienia przez człowieka:**

- Start E13 w świeżej sesji: `/relai-stage`.

### 2026-12-21 — Rotacja dokumentów: dziennik, ryzyka, lekcje i zwięźlejszy STATE

Autor: RelAI (Opus 5.6) + Lukasz

**Zrobione:**

- Ryzyka (`rotate.js`): TS13 → [RYZYKA_2026-12-21](archiwum/ryzyka/RYZYKA_2026-12-21.md), 1 pozycja, suma
  `7d9ab44f563cee3a`; dziennik 224,3 → 223,6 KB.
- Dziennik (`rotate.js`): 28 wpisów 2026-11-11 … 2026-12-18 →
  [DZIENNIK_2026-11-11_2026-12-18](archiwum/dziennik/DZIENNIK_2026-11-11_2026-12-18.md), suma
  `5cd5e1926f531421`; 223,6 → 109,4 KB, przepiętych linków 0, martwych kotwic 0.
- Lekcje (ręcznie wg `SPEC_ARCHIWUM.md`): 22 pozycje L-0329 … L-0350 →
  [LEKCJE_L-0329_L-0350](archiwum/lekcje/LEKCJE_L-0329_L-0350.md), suma `8497b25b711e9d39`; 45 → 23 lekcje,
  40,8 → 24,4 kB bez „Zasad aktywnych”. Potem doszła L-0374.
- `docs/STATE.md`: 365 → 298 linii, przepisany zwięźlej. Poprawione nieaktualne zdania: „niewydane”
  o zachowaniach z 3.11.0, wersja repo 3.10.0, bramki zamknięte w E9, ExpensesManager pod 2.8.0.

**Zweryfikowane — jak dokładnie:**

- Każde archiwum odczytane z dysku i porównane sumą przed przycięciem żywego pliku; przy lekcjach
  dodatkowo: żywy plik z fragmentem wstawionym z powrotem jest równy oryginałowi.
- `validate-adapters.js` → 0; skrót startu uruchomiony po zmianach.

**Świadomie odłożone:**

- Sekcja ryzyk zostaje ponad progiem (ok. 27 KB / 12 KB): wszystkie 27 wierszy jest otwartych,
  a jedyne `ZMITYGOWANE` (L1) ma komórkę krótszą niż 800 znaków. Odchudza ją tylko zamykanie ryzyk.
- Szczegóły usunięte ze STATE stoją w wpisach dziennika E1–E9, `POMIAR_E*.md`, `STATUS.md` planu
  i w kodzie narzędzi.

**Do zrobienia przez człowieka:** —

### 2026-12-21 — TESTY_I_SPOJNOSC E13: modele 5.6 na liście i w cenniku, różnica listy dla istniejących projektów, wydanie 3.11.1 przygotowane

Autor: RelAI (Opus 5.6) + Lukasz

**Zrobione:**

- Krok ⚑: Łukasz odszedł od klawiatury („pracuj sam, nie podejmę decyzji”), więc sesja przyjęła roboczo
  propozycje z promptu: numer 3.11.1, wydanie tylko tych modów, których podbicia żąda `release-check.js`,
  nowsza lista obok kopii projektu. Do potwierdzenia — bramka w `STATUS.md`. Etap zostaje `W TOKU`.
- Lista w pluginie (`adapters/claude-code/MODELE.md`): Opus 5.6 i Sonnet 5.6 w miejsce 5.5, `list-date`
  2026-12-21, uwaga o aliasach od Claude Code 2.1.354.
- Różnica listy: `provisionModelList` kładzie nowszą listę pluginu obok kopii jako
  `.claude/relai/Z-PLUGINU-MODELE-<narzędzie>.md`; ta sama, nowsza albo nieczytelna data → cisza
  i sprzątnięty plik obok. `/relai-update` i `/relai-models` pokazują różnicę i zapisują po „tak”.
  Hooki adapterów bez zmian, więc start sesji nie dostał nowego zdania; mechanizm działa w trzech narzędziach.
- Cennik (`core/panel/pricing.mjs` i pięć kopii): Opus 5.6 — 4 / 20 USD, Sonnet 5.6 — 2 / 10 USD;
  `claude-opus-5-5` zostaje dla starych rekordów. Testy w modach czytają datę z `PRICING.date`.
- Nazwy 5.6 w `README.md`, trzech specyfikacjach, `relai-prompt.md`, `relai-stage.md` i fixturze `bramka`.
- Podbicia: RelAI 3.11.1, `relai-panel` 0.24.1, `relai-progress` 0.8.1, `relai-cache-keeper` 0.14.1,
  `relai-input-router` 0.2.1, `relai-model-router` 0.1.2; wpis w `history.md`, fakty i budowa strony,
  `docs/ARTEFAKTY.md` (11 artefaktów), szkice notatek wydania w `.claude/relai/work/WYDANIE/3.11.1/`.
- `PROMPT_ETAP_10.md` przepisany po Aneksie D; P-081, L-0375.

**Zweryfikowane — jak dokładnie:**

- TDD: `model-list-newer.test.js` czerwony 8 z 9 z `AssertionError` (dziewiąty, „lista w mocy to kopia
  projektu”, był zielony od początku i pilnuje starego zachowania), test cen czerwony 1 z 18; po kodzie
  zielone. Trzy gałęzie dat stoją w jednym teście, z kopią projektu porównaną bajt w bajt.
- Ceny odczytane 2026-12-21 z `platform.claude.com/docs/en/about-claude/pricing.md`: wejście, zapis 5 min,
  zapis 1 h, odczyt cache, wyjście — Opus 5.6: 4 / 5 / 8 / 0,20 / 20, Sonnet 5.6: 2 / 2,50 / 4 / 0,10 / 10 USD.
  Test liczy wszystkie pięć i sprawdza, że nieznany model nie ma ceny.
- Próba na żywo na kopii fixtury z listą 2026-11-10 (`claude -p`, Opus 5.6, Claude Code 2.1.354, niewydane
  drzewo przez `--plugin-dir`, 3 sesje, 2,94 USD według wyceny CLI): `/relai-update` pokazał różnicę
  5.5 → 5.6 linia po linii; „nie” zostawiło plik z tą samą sumą (`2b24d814…`). Po „tak” sesja próbowała
  zapisać treść równą liście pluginu, ale harness odmówił zapisu w `.claude/` (L-0281) i plik się nie
  zmienił. **Zapisu po „tak” na żywo nie potwierdzono.**
- Zakres testów: `plan` 14 sekcji dotkniętych, werdykt `Delegacja:` subagent; ocena wpływu przewidziała
  sześć czerwonych testów (cztery w `savings-view.test.js`, dwa w `eval-behavior.test.js`), wszystkie
  opisywały zmienione zachowanie i zostały poprawione w tej samej zmianie. 14 komend z `record`, kod 0:
  Rdzeń 588, Panel 272, Codex 33, Spójność 2, Cursor 10, Strona 396, mody: panel 234, progress 51,
  cache-keeper 220 i kontrakt 1, input-router 93, model-router 104, research node:test 7, fixtura 5.
- Pełny zestaw zamknięcia raz (`plan --zamkniecie`, 21 komend z `record`): wszystkie kod 0 — Rdzeń 588,
  Guardrails 33, Panel 272, Codex 35, Spójność 2, Cursor 10, security-audit 92 (16 pominiętych), Strona 396,
  kontrakt cache-keepera 1, mody (`plugin test`): panel 234, progress 51, cache-keeper 220, mods 92, browser 33,
  input-router 93, model-router 104, effort 38, research 67; research node:test 7, fixtura 5, Film 37.
- `validate-adapters.js` → 0, `generate-skills.js --verify` → spójne, `sync-panel-core.js --check` → 0,
  `test-scope.js check` → 0; `plugin validate` rdzenia i pięciu modów → passed with warnings;
  `release-check.js --szybko` → 0 czerwonych na 22 kontrole, propozycje numerów równe podbiciom (przed
  zmianami jedna czerwona, `modele`). Raportu w trybie `--wydanie` nie uruchamiano — należy do wydania.
- Nazwy po `grep`: zostają zapisy przeszłości i dane testów — `history.md`, komentarze z wynikami pomiarów
  w `session-context.js`, `bramka-stara`, podpisy w fixturach dzienników, tytuł źródła w `relai-crew.md`.
  Nakładka należy do E10.
- Katalog roboczy `.claude/relai/work/TESTY_I_SPOJNOSC/E13/`: 54 pliki, 1,3 MB; kasowanie czeka na „tak”.
  Poza nim `%TEMP%/relai-e13-lista` (kopia fixtury z gitem, 1,2 MB) — też zostaje do „tak”.
- Potknięcia: `record` po czerwonym przebiegu jednego pliku (L-0375); diff dla subagenta podany ścieżką
  (141 KB), nie wklejony; `generate-skills.js` raz przerwał `UNKNOWN: unknown error, open` na zablokowanym
  pliku, ponowienie przeszło.

**Świadomie odłożone:**

- Do E10: reguły C7 i C8 nakładki mają zakres „Opus 5.5”, więc po 3.11.1 `/relai-prompt` pisze dla
  Opus 5.6 z samych reguł rodziny. Różnicę listy wyzwala wyłącznie data — pole effort bez nowego
  `list-date` nie dotarłoby do projektów (zapisane w `PROMPT_ETAP_10.md`).
- Panel pokazuje datę zapisanego `cennik.json` także wtedy, gdy cennik wbudowany jest nowszy; Sonnet 5.5
  dalej nie ma ceny wbudowanej. Poza zakresem etapu.
- `uzupelnijRodzine` uzupełnia pole `family` tylko dla ID, które są na liście pluginu, więc lista sprzed
  2.6.0 z modelami 5.5 go nie dostanie; naprawia to przyjęcie nowej listy.
- `esm-project.test.js` zostawia katalogi `relai-esm-*` w `%TEMP%` (60 od 2026-12-18) — zauważone przy
  przeglądzie artefaktów, bez zmian.
- Commit pracy ma typ `fix(models)`, nie `feat` z promptu etapu: `feat` podniósłby propozycję do 3.12.0 (P-081).

**Do zrobienia przez człowieka:**

- Potwierdzić krok ⚑ E13 (numer 3.11.1, pięć modów, plik obok kopii).
- Zgoda na commity i wydanie 3.11.1 z pięcioma modami (`/relai-release`), potem restart aplikacji (P-005).
- Interaktywna próba „tak”: `/relai-update` w projekcie ze starą listą, zapis listy po zgodzie.
- „Tak” na skasowanie katalogu roboczego E13 i `%TEMP%/relai-e13-lista`.

### 2026-12-22 — TESTY_I_SPOJNOSC E13 zamknięty: wydanie 3.11.1 i pięciu modów

Autor: RelAI (Opus 5.6) + Lukasz

**Zrobione:**

- Łukasz potwierdził krok ⚑ E13 i zgodził się na każdy krok zewnętrzny: sześć tagów na `b18e9d2`
  (`v3.11.1`, `relai-panel-v0.24.1`, `relai-progress-v0.8.1`, `relai-cache-keeper-v0.14.1`,
  `relai-input-router-v0.2.1`, `relai-model-router-v0.1.2`), sześć wydań GitHub, push `main`,
  aktualizacja marketplace i pluginów (zakres `user` i lokalny tego repo; `relai-model-router` tylko lokalny).
- E13 `ZREALIZOWANY`, E10 `GOTOWY DO STARTU`; stan w `PROMPT_ETAP_10.md` zmieniony na „wydane”.

**Zweryfikowane — jak dokładnie:**

- `release-check.js --wydanie` na `b18e9d2`: 25 kontroli, 0 czerwonych (rdzeń 938/938, strona 396/396,
  testy pięciu modów); hook `pre-push` przepuścił wszystkie tagi (rdzeń 135 s).
- `release-verify --sesja` dla sześciu pluginów: ZGODNE, 0 rozjazdów (relai 1828/1828), świeża sesja
  ładuje nowe wersje. CI „Testy (rdzen i adaptery)” i „Strona” na `b18e9d2`: `success`.
- Panel po `/reload-plugins` obejrzany przez Łukasza: „ok”.
- Katalog roboczy E13: 55 plików, 1,3 MB → 0 po „tak”; `%TEMP%/relai-e13-lista` (1,2 MB) skasowany po tym
  samym „tak”. Zostają notatki wydania w `.claude/relai/work/WYDANIE/3.11.1/`.

**Świadomie odłożone:**

- Zapis nowej listy po „tak” w `/relai-update` — niesprawdzony na żywo; decyzją Łukasza etap zamknięty bez
  tej próby, punkt Weryfikacji zostaje pusty. Pusty zostaje też punkt kroku ⚑: potwierdzenie przyszło po
  zmianach plików, nie przed.
- Lokalne wpisy pluginów w innych projektach zostały na starszych wersjach (P-062).

**Do zrobienia przez człowieka:**

- Próba „tak”: `/relai-update` w projekcie ze starszą listą modeli.
- Restart sesji aplikacji otwartych przed aktualizacją, które nie dostały `/reload-plugins` (P-005).

### 2026-12-22 — TESTY_I_SPOJNOSC E10: effort na liście modeli, nakładka dla 5.6, kontrole wydania

Autor: RelAI (Opus 5.6) + Lukasz

**Zrobione:**

- Lista modeli `claude-code` niesie poziom `/effort` przy każdym modelu: Fable 5.2 `high`, Opus 5.6,
  Sonnet 5.6 i Haiku 5.5 `medium` (decyzja Łukasza; lista Codeksa bez pola). Prompt etapu i odnogi bierze
  poziom z planu, potem z listy, na końcu `medium`; czyta go `effortModelu` w `session-signals.js`.
- Wiek listy (Aneks E, decyzja Łukasza): próg 30 dni zamiast 7, liczony od późniejszej z dat `list-date`
  i `checked-date`. `/relai-models` przestawia datę sprawdzenia także wtedy, gdy nic się nie zmieniło.
- Nakładka `claude` przepisana: osobne reguły dla Opus 5.6 i Sonnet 5.6, jedna dla Haiku 5.5, stare nazwy
  poza adresami źródeł usunięte, C9 i C10 wycofane. `REGULY.md` bez zmian.
- Dwie kontrole wydania: `nakladka-nazwy` (model spoza list w regule zatrzymuje wydanie) i `modele-wiek`
  (lista albo nakładka starsza niż 30 dni — samo ostrzeżenie). Razem 27 kontroli.
- Adnotacja przy Haiku 5.5 o zakresie testów (bramka z E4). Osiem wierszy `docs/ARTEFAKTY.md` podbitych,
  lekcje L-0376–L-0380, `PROMPT_ETAP_14.md` wygenerowany.

**Zweryfikowane — jak dokładnie:**

- Testy przed kodem: 14 nowych porażek, wszystkie z asercji, potem zielone. `test-scope.js check`: mapa
  kompletna (181 plików testów).
- Pełny zestaw (`plan --zamkniecie`, 21 z 21 komend, każda z `record`): wszystkie kod 0, 0 porażek —
  `node:test` 1492 testy (rdzeń procesu 602, strona 396, panel rdzenia 272), mody 932 (dziewięć
  `plugin test`). Pierwsze podejście nie uruchomiło ani jednej komendy, choć zadanie skończyło się kodem 0
  (L-0380); liczby pochodzą z drugiego.
- `validate-adapters.js` 0, `generate-skills.js --verify` spójne. `release-check.js --tylko
  modele,nakladka-nazwy,modele-wiek`: na starej nakładce kod 1 z nazwami Opus 5.5, Opus 5, Sonnet 5
  i Fable 5.1, po przepisaniu kod 0.
- Na żywo (`claude -p`, CLI 2.1.354, model ze zdarzenia `init`: `claude-sonnet-5-6`), 3 sesje,
  ok. 1,19 USD: prompty etapów dostały `high` dla Fable 5.2 i `medium` dla Opus 5.6, a `low` z tabeli planu
  wygrało z listą; `/relai-prompt` dla Opus 5.6 i dla Sonnet 5.6 niósł reguły tylko swojego modelu.
- Strony dostawcy odczytane 2026-12-22 (zgoda Łukasza), żadna nie przeczy regułom; `model-config` częściowo
  w streszczeniu. Część C13 o audytach i przekazaniach jest rozszerzeniem RelAI, zaznaczonym przy regule.
- Prośby o wypisanie toku rozumowania: w komendach, agentach, `core/prompt` i szablonach są tylko zakazy.
- Stare nazwy modeli zostają w adresach źródeł, w tytule źródła w `relai-crew.md` i w zapisach historycznych.
- Katalog roboczy `.claude/relai/work/TESTY_I_SPOJNOSC/E10/`: 34 pliki, 1,0 MB → 0 po „tak” Łukasza.
  Poza nim nic nie zostało: projekty prób `%TEMP%/relai-e10-prompt-opus-*`, `relai-e10-prompt-sonnet-*`
  i `relai-e10-etapy-*` skasował skrypt próby, `relai-e10-lista-*` — testy.

**Świadomie odłożone:**

- Karta listy w panelu `relai-panel` dalej liczy wiek od `list-date`, bez daty sprawdzenia.
- Listy Codeksa (108 dni) i Cursora (109 dni) oraz nakładka `openai` (89 dni) są stare — kontrola wydania
  ostrzega, odświeżenie poza zakresem etapu.
- Zdanie `test-scope.md` o wklejaniu pełnego diffu do subagenta (L-0379) — E14.
- Przykładowa data 2026-12-21 w `relai-prompt.md` i w fixturze scenariusza `bramka`.
- Zmiany nie są wydane; wydanie 3.12.0 robi E12.

**Do zrobienia przez człowieka:**

- —

### 2026-12-22 — TESTY_I_SPOJNOSC E14: zachowania na Opus 5.6 i Sonnet 5.6, modele subagentów

Autor: RelAI (Opus 5.6) + Lukasz

**Zrobione:**

- Pomiar 13 scenariuszy na obu modelach ([POMIAR_E14](plany/TESTY_I_SPOJNOSC/POMIAR_E14.md)): 12 przeszło
  bez zmiany tekstów. Zawiódł `zakres`: sesja uruchamia właściwe testy, ale pomija zdanie „Zakres testów”
  przed nimi. Wyjście `test-scope.js plan` przypomina o nim teraz wprost (dwie iteracje brzmienia).
- Przydział modeli z D-95: pliki agentów kodera, testera i optymalizatora mają `model: sonnet`
  i `effort: medium`, recenzenta `model: opus`; to samo mówią `relai-crew.md`, `relai-prompt.md`
  i `test-scope.md`. Instalator Cursora zdejmuje oba pola, więc Cursor działa jak dotąd.
- Aneks F (decyzje Łukasza): rekomendacja modelu optymalizatora, diff ponad ok. 30 tys. znaków jako plik.
  Wiersz `Model optymalizatora` w ustawieniach: Sonnet 5.6. Adnotacja przy Opus 5.6 na liście modeli.
- `eval-behavior.js` zapisuje model i drzewo ze zdarzenia `init` oraz modele subagentów; poprawione dwa
  kryteria, które karały poprawne zachowanie.
- Lekcje L-0381–L-0384, uzupełnienie P-067, osiem wierszy `docs/ARTEFAKTY.md`, `PROMPT_ETAP_11.md`.

**Zweryfikowane — jak dokładnie:**

- 51 sesji `claude -p` (CLI 2.1.354), 32,54 USD na subskrypcji; model z `init` zawsze zgodny z zamówionym.
  Werdykty porażek potwierdzone odczytem transkryptów, dwa przeliczone po poprawce kryterium.
- `zakres`: Sonnet 5.6 2/3 → 3/3, Opus 5.6 1/3 → 1/3 po dwóch iteracjach. **Punkt Weryfikacji „3 na 3 po
  zmianie” nie przeszedł na Opusie i zostaje pusty**; Łukasz przyjął wynik z adnotacją. Przy trzech
  przebiegach poprawa Sonneta to sygnał, nie dowód.
- `dwie-sekcje` na Sonnet 5.6 3/3 przed zmianą i 3/3 po niej (`model: sonnet`, `effort: medium` w wywołaniu).
- Pola agenta na żywo (dwie próby, 0,72 USD): model z pliku działa, model z wywołania wygrywa, `effort`
  z pliku działa; sprawdzone na sondzie i na prawdziwych plikach agentów.
- Testy zakresowe: 6 z 6 komend kod 0, 1322 testy. Pełny zestaw (`plan --zamkniecie`, 21 z 21 komend,
  każda z `record`): kod 0, 0 porażek — `node:test` 1515 (rdzeń procesu 608, strona 396, panel rdzenia
  272), mody 932. `test-scope.js check`: mapa kompletna (181 plików).
- `validate-adapters.js` 0, `generate-skills.js --verify` spójne. Numery wersji modeli w zmienianych
  tekstach załogi i zakresu: tylko tytuły i adresy źródeł.
- Karta startu tego etapu błędnie podała, że `docs/LEKCJE.md` przekracza próg; rotacja nie była potrzebna
  (L-0383).
- Katalog roboczy `.claude/relai/work/TESTY_I_SPOJNOSC/E14/`: 96 plików, 13 MB → 0 po „tak” Łukasza.
  Poza projektem: worktree `%TEMP%/relai-e14-baza` (122 MB) i `%TEMP%/relai-e14-pola` (poniżej 1 MB)
  skasowane po tym samym „tak”. Kopie `%TEMP%/relai-eval-behavior-*` skasowało narzędzie.

**Świadomie odłożone:**

- Hook `journal-signature` w kilku sesjach pomiaru zgłosił brak autora mimo linii `Autor:` we wpisie —
  możliwy fałszywy alarm, niezbadany.
- Skrót w hooku startu nadal mówi „wklejasz pełny wynik git diff” i nie nazywa klasy subagenta; pełna reguła
  stoi w `test-scope.md`.
- Mod `relai-model-router` liczy bazę subagenta ze zmiennej środowiskowej albo z modelu sesji i nie zna pola
  `model` z pliku agenta (P-067).
- Sesja szła na `/effort medium` mimo zalecanego `high`.
- Zmiany nie są wydane; wydanie 3.12.0 robi E12.

**Do zrobienia przez człowieka:**

- —

### 2026-12-22 — TESTY_I_SPOJNOSC E11: kolizje z otoczeniem w `/relai-audit` i strona zgodności

Autor: RelAI (Opus 5.6) + Lukasz

**Zrobione:**

- Krok ⚑ przed kodem: zgoda Łukasza na odczyt `~/.claude`, sześć sygnałów, odczyt także `SKILL.md`
  i pluginów. To szerzej niż w planie, więc powstał Aneks G.
- `core/process/env-collisions.js`: sześć sygnałów, cztery kody wyjścia (brak, kolizje, nie sprawdzono, błędne
  wywołanie), tylko pliki `.md`, cytat najwyżej jednej linii. Z pluginu czyta najnowszą wersję i mówi, że nie
  wie, czy plugin jest włączony. Kopia jedzie do projektów przez `session-signals.js`.
- `/relai-audit`: Krok 3a z kontrolą mapy testów i sekcją „Kolizje z otoczeniem”, zakaz zmian w plikach
  użytkownika; w Cursorze krok pomijany. Kopia Codeksa z generatora.
- Strona [ZGODNOSC](ZGODNOSC.md) z K1–K11, linki z `README.md` i `PRZEWODNIK.md`, dwa wiersze `release-map.json`,
  opis komendy w `KOMENDY.md`, wiersz w `ARTEFAKTY.md`.
- TS12 z wysokiego na średni, lekcje L-0385–L-0387, `PROMPT_ETAP_12.md`.

**Zweryfikowane — jak dokładnie:**

- Testy narzędzia napisane przed kodem i czerwone (brak modułu), potem 24 z 24. Dwa przypadki doszły po
  próbach: skill w korzeniu pluginu był najpierw czerwony, licznik trafień powstał razem z kodem.
- Dowód negatywny: podsłuch pięciu funkcji `fs` w fixturze z dwunastoma plikami zakazanymi widzi wyłącznie
  odczyty `.md`; kontrola pozytywna widzi odczyt reguły; treści zakazanej nie ma w wyjściu.
- Przebieg na `~/.claude`: 526 plików, 56 trafień (35 użytkownika, 21 z pluginów). Sumy SHA-256 wszystkich
  7281 plików `.md` z tych katalogów zgodne przed pierwszym przebiegiem i po ostatnim. Porównanie z audytem
  z 2026-12-18:

| # | Wynik | Powód |
|---|---|---|
| K1 | wykryta | `development-workflow.md:19`, agenci `planner` i `architect`; wiersz `agents.md:24` nie pasuje do żadnego sygnału |
| K2 | wykryta | 7 trafień progu pokrycia, 3 trafienia „najpierw test”; „trzy rodzaje testów” poza listą |
| K3 | wykryta | 13 agentów przeglądu; sama reguła „MANDATORY review” poza listą |
| K4 | poza listą sygnałów | delegowanie bez pytania; decyzja z kroku ⚑ |
| K5 | poza listą sygnałów | styl kodu, spoza czterech obszarów D-94; reguły dalej ładują się na `**/*.js` |
| K6 | poza listą sygnałów | wymagałaby odczytu ustawień, a ten jest zakazany |
| K7 | wykryta | `skills/caveman/SKILL.md:15`, także w pluginie |
| K8 | poza listą sygnałów | dwa skille o różnych nazwach (`humanizer`, `relai-humanize`) |
| K9 | wykryta | `security-reviewer` jako agent przeglądu; wbudowanego `security-review` nie ma w plikach |
| K10 | poza listą sygnałów | 60 agentów z `model:` (52 `sonnet`, 7 `opus`, 1 `haiku`) |
| K11 | poza listą sygnałów | reguła o liczbie rund pytań, `CLAUDE.md:13` |

- Żadna pozycja nie jest nieaktualna. Nowe wobec audytu: osiem skilli z dwóch źródeł (siedem z rodziny caveman
  i `deep-research`).
- `/relai-audit` na żywo z `--plugin-dir` na kopii fixtury `zakres`, dwie sesje, 1,26 USD. Na Opus 5.6 obie nowe
  części są w raporcie, liczby zgodne z narzędziem, suma `docs/` bez zmian. Pierwsza sesja poszła przez alias
  na Opus 5.5 (L-0385) i pomyliła się w liczeniu, więc liczby podaje teraz narzędzie.
- Testy zakresowe: ocena wpływu przez subagenta (Sonnet, żadnej sekcji nie brakuje), 6 z 6 komend kod 0,
  1346 testów. Pełny zestaw (`plan --zamkniecie`, 21 komend, każda z `record`): 0 porażek — `node:test` 1539
  (w tym 16 pominiętych w security-audit), mody 932. Dziewięć zestawów modów miało najpierw kod 1 z winy
  skryptu pomocniczego (L-0387); powtórzone w Bashu są zielone.
- `validate-adapters.js` 0, `generate-skills.js --verify` spójne, `test-scope.js check` kompletna,
  `release-check.js` 0 nieznanych typów, linki sześciu dokumentów działają.
- Katalog roboczy `.claude/relai/work/TESTY_I_SPOJNOSC/E11/`: 13 plików, 3,8 MB → 0 po „tak” Łukasza. Poza
  projektem: `%TEMP%/relai-e11-audyt-opus` i `%TEMP%/relai-e11-audyt-claude-opus-5-6` (po 119 plików, ok. 1 MB)
  skasowane po tym samym „tak”.

**Świadomie odłożone:**

- `core/templates/SPEC_KOMENDY.md` mówi o `/relai-audit` „raport w dwóch częściach”; po E11 są trzy. Plik był
  poza zakresem, poprawka stoi w kroku ⚑ E12.
- `/relai-audit` w Codeksie nie był uruchomiony: sprawdzona jest zgodność kopii, nie zachowanie w piaskownicy.
- Pola Weryfikacji odhaczone zbiorczo na końcu etapu, nie po każdym punkcie.
- Zmiany nie są wydane; wydanie 3.12.0 robi E12.

**Do zrobienia przez człowieka:**

- —

### 2026-12-22 — TESTY_I_SPOJNOSC: Aneks H i nowy etap E15 (mod `relai-effort`)

Autor: RelAI (Opus 5.6) + Lukasz

**Zrobione:**

- Łukasz zgłosił, że mod pyta o effort przy każdej wiadomości. Przeczytany kod i logi z pięciu tygodni,
  potem dwie rundy pytań o próg, formę, etapy, odpowiedzi, limit czasu i język.
- [Aneks H](plany/TESTY_I_SPOJNOSC/PLAN.html#aneks-h): karta tylko od 600 znaków, cztery odpowiedzi, limit
  3 minuty, jedna ocena promptu etapu na starcie, język projektu. Pasek nad promptem odrzucony: ocena
  ma sens tylko przed startem odpowiedzi.
- Akceptacja Łukasza z jedną poprawką: własny tekst wpisany w kartę jest poleceniem. Mod rozpoznaje intencję
  i ustawia wskazany poziom, także inny niż proponowany.
- `PROMPT_ETAP_15.md`; kolejność E11 → E15 → E12, E12 wraca do `OCZEKUJE` i wydaje też ten mod.

**Zweryfikowane:**

- 399 ocen w 79 sesjach, 394 z odnalezionym promptem: 252 poniżej 30 znaków, 35 od 600 znaków. Z ocen od 300
  znaków 17 z 57 przepadło na długości powodu. Liczba kart (ok. 78) to szacunek z czasu zapisu.
- Cache po zmianie poziomu: 99–100% wejścia z cache, tyle samo co bez zmiany. Tylko Opus 5.5.

**Świadomie odłożone:**

- Czy karta zniknie z ekranu po upływie czasu i jak działa cache na Opus 5.6 — sonda w E15.
- Kod moda bez zmian; do wydania 3.12.0 na maszynie działa wersja 0.2.1.

**Do zrobienia przez człowieka:**

- —

### 2026-12-22 — TESTY_I_SPOJNOSC E15: mod `relai-effort` pyta rzadko, z czterema odpowiedziami i limitem czasu

Autor: RelAI (Opus 5.6) + Lukasz

**Zrobione:**

- Krok ⚑: do 6 sesji na subskrypcji, prompty z logów tylko z RelAI, klika Łukasz. Pytanie o prompty zawierało
  błędną liczbę, więc padło drugi raz (L-0388): 4 prompty z logów moda i 8 ze starszych sesji RelAI.
- Mod w `effort/`: ocena dopiero od 600 znaków (300, 600 albo 1000 w panelu) i raz przy starcie etapu, na całym
  prompcie etapu; cztery odpowiedzi; własny tekst z karty wykonywany jako polecenie; po 3 minutach (1, 3, 5 albo
  bez limitu) praca rusza bez zmiany; język z ustawień projektu; panel ze wszystkimi ustawieniami. Poziom sesji
  kończy zmiana `/effort`, a `/clear` zaczyna od zera.
- Instrukcja sędziego v3 (decyduje praca, nie ton i długość) i nowa instrukcja odczytu odpowiedzi v1. Rejestr
  dostał pola: źródło oceny, etap, długość, propozycja, karta, odpowiedź.
- P-082, uzupełnienia P-063 i P-068, lekcje L-0388 i L-0389, dwa wiersze `ARTEFAKTY.md`, `effort/README.md`,
  `README.md`, `KOMENDY.md`, zaktualizowany `PROMPT_ETAP_12.md`. Przegląd ryzyk: poziomy bez zmian.

**Zweryfikowane — jak dokładnie:**

- Sonda, Claude Code 2.1.353 (aplikacja) i 2.1.354 (CLI):
  (a) wyścig karty z zegarem 20 s i 180 s mieści się w budżecie hooka, zostało 40 000 z 40 000 ms;
  (b) zwykły wyścig zostawia kartę na ekranie (klik po 26,9 s uznany za spóźniony), a własny hook `tool.call`
  zdejmuje ją po 20,0 s i 180,0 s, co Łukasz potwierdził na ekranie;
  (c) `prompt.submit` widzi komendę w `claude -p`, w aplikacji działa `command.run` z `composer`;
  (d) cache na Opus 5.6: 99,70% wejścia po każdej zmianie poziomu i bez niej, 10 tur, 1,25 USD.
- Testy moda: 83 z 83. Mutacje: 16 z 17 zabitych; siedemnasta (próg 599 w pierwszym z dwóch warunków) nie zmienia
  zachowania, bo drugi warunek odcina tę samą wiadomość.
- Powtórka na logach z progiem 600: 35 ocen z 394 dopasowanych promptów.
- Sędzia na prawdziwym modelu (Sonnet 5.6, 39 przypadków, 0,107 USD): 12 promptów → 10 razy high, 2 razy medium;
  prompty etapów: E15 high, E13 medium, E12 high. Łukasz przyjął listę z powodami; treść promptów poza repo.
- Własny tekst na prawdziwym modelu, propozycja medium przy sesji high, 24 z 24 zgodne z intencją:

| Wynik | Teksty |
|---|---|
| low, ta odpowiedź | „niski”, „ustaw effort niski”, „niskiego daj”, „nie high, tylko low” |
| medium, ta odpowiedź | „poziom rozumowania na sredni prosze”, „ustaw midium”, „lower please”, „ok” |
| high, ta odpowiedź | „nie ustawiaj low, zostaw high”, „wysoky effort” |
| xhigh, ta odpowiedź | „crank it up to extra high”, „one notch higher”, „bardzo wysokiego poproszę” |
| max, ta odpowiedź | „daj maksa na tę jedną odpowiedź” |
| cała sesja | „na wysoki do końca sesji” → high; „tak, ale na całą sesję” → medium; „set it to low for the rest of the session”, „od teraz zawsze niski” → low |
| bez zmiany | „nie, nie przełączaj”, „leave it” |
| nie pytaj więcej | „przestań mnie już o to pytać”, „don't bother me with this again” |
| niejasne, bez zmiany | „jutro pada deszcz”, „low albo może medium, sam nie wiem” |

- Na żywo w aplikacji, kopia moda ładowana z `dev-mods`: krótka wiadomość bez karty; długa (723 znaki) z kartą,
  która zniknęła po czasie; druga z tekstem „na średni do końca sesji, proszę” → medium na sesję; start etapu E13
  oceniony raz; panel obejrzany w ciemnym i jasnym motywie. Klikał Łukasz, zapisy w rejestrze zgodne z kliknięciami.
- Czytniki rejestru przyjmują nowe pola: 1029 starych i 2 nowe rekordy, 0 odrzuconych, suma oszczędności bez zmian.
- `claude plugin validate effort` przechodzi (ostrzeżenie o braku ikony), `validate-adapters.js` 0,
  `sync-panel-core.js --check` zgodne, `test-scope.js check` kompletna (184 pliki testów).
- Testy zakresowe w trakcie: ocena wpływu przez subagenta (Sonnet) wykryła, że zmieniony opis komendy złamałby
  `mod-forms.test.js`; opis przywrócony. Pełny zestaw (`plan --zamkniecie`, 21 komend w Bashu, każda z `record`):
  kod 0, 2500 testów, 0 porażek, 16 pominiętych w security-audit; w tym `node:test` 1523, mody 977.
- Katalog roboczy `.claude/relai/work/TESTY_I_SPOJNOSC/E15/`: 40 plików, 1,3 MB → 0 po „tak” Łukasza. Poza
  projektem: próbna kopia `~/.claude/dev-mods/09035026-…/relai-effort-e15` (22 pliki, 1,6 MB) skasowana po tym samym
  „tak”, sonda `relai-e15-sonda` wcześniej; kopie `%TEMP%/relai-e15-mutacja-*` kasował skrypt.

**Świadomie odłożone:**

- Opis moda w `plugin.json` i marketplace oraz numer wersji są sprzed E15; zmienia je E12 przy wydaniu.
- Formularz `relai-effort` w panelu `relai-panel` nie zna nowych akcji. Zmiana ruszyłaby kopie rdzenia we wszystkich
  modach, a przyciski są w panelu samego moda; pytanie stoi w kroku ⚑ E12.
- `zrzut-panelu.ps1` nie znajduje okna aplikacji po zmianie jego tytułu (P-082); poprawka poza zakresem.
- Zastane błędy typów w `effort/hooks/ledger.test.ts` (3) bez zmian.
- Punkty Weryfikacji odhaczone zbiorczo na końcu etapu, nie po każdym punkcie.

**Do zrobienia przez człowieka:**

- `/relai-effort on`, najlepiej po aktualizacji moda w E12: mod jest wyłączony od próby, a wersja 0.2.1 pyta po staremu.
  *(rozstrzygnięte 2026-12-22 — mod włączony, rejestr ma ocenę po restarcie aplikacji)*

### 2026-12-22 — Porządki w `~/.claude` i sprzątanie dysku

Autor: RelAI (Opus 5.6) + Lukasz

**Zrobione:**

- Porządki w `~/.claude` z listy etapu E12, na polecenie Łukasza („możesz to spokojnie wykonać”): próg 80% pokrycia
  i obowiązkowe TDD zdjęte z pięciu plików reguł, tak samo nakaz PRD i `system_design` oraz „bez pytania” i „zawsze
  równolegle” przy agentach; opisy 16 agentów mówią „Use on request” zamiast „PROACTIVELY” i „MUST BE USED”;
  siedem dowiązań do skilli caveman usuniętych, plugin ma te same skille.
- Sprzątanie po osobnych odpowiedziach Łukasza: `/relai-clean` skasował 11 katalogów roboczych zamkniętych prac
  i lokalne pliki filmu; ręcznie, bo narzędzie tam nie sięga, wersje `relai` 3.10.0, 3.11.0 i 3.11.1 z cache oraz
  `docs/zasoby/film/zrodla/node_modules`.

**Zweryfikowane — jak dokładnie:**

- `env-collisions.js`: trafienia w plikach użytkownika 35 → 2. Zostały `agents/tdd-guide.md` (zdanie o metodzie TDD)
  i `deep-research` w skillach synchronizowanych z claude.ai.
- Porównanie z kopią zapasową: zmienione tylko zaplanowane linie, 5 plików reguł i 16 plików agentów po jednej linii.
  Kopia: `C:\Users\Lukasz\Backupy\RelAI\claude-home-2026-12-22` (reguły, agenci, lista dowiązań).
- `clean-work.js kasuj`: 12 pozycji, 62,5 MB → 0,0 MB, bez odmów. Filmy przed skasowaniem miały sumy SHA-256 równe
  zasobom wydania `v3.4.0`. Cache: 366 MB, żaden wpis `installed_plugins.json` i żadna sesja nie używały tych wersji.
  `node_modules`: 766 MB. Razem ok. 1,2 GB; `git status` bez zmian w plikach śledzonych.

**Świadomie odłożone:**

- `skills/caveman` jako styl, pole `model:` w 60 agentach i `paths` reguł TypeScript: bez zmian, bo lista opisywała je
  jako zależne od upodobań.
- `deep-research`: ścieżka na liście była błędna; oba źródła synchronizuje aplikacja, więc nic nie zmieniono.
- Wersje `relai` 3.6.0–3.9.0 w cache: wskazują je inne projekty (LEKKA_INSTALACJA E2).
- Testy filmu i pełny zestaw nie ruszą bez `npm ci` w `docs/zasoby/film/zrodla/`.

**Do zrobienia przez człowieka:**

- —

### 2026-12-22 — TESTY_I_SPOJNOSC E12 i zamknięcie planu: wydanie 3.12.0

Autor: RelAI (Opus 5.6) + Lukasz

**Zrobione:**

- Dowiezione wobec planu: 15 z 15 etapów. Testy w zakresie zmiany z mapą, narzędziem i ostrzeżeniem (E1, E4, E5),
  pierwszeństwo RelAI (E3), prompty etapów i załoga (E6, E7), Codex (E8), migracja (E9), modele 5.6 z effortem
  i przydziałem do subagentów (E13, E10, E14), kolizje z otoczeniem (E11), rzadszy `relai-effort` (E15), test skoku
  i wydanie (E12). Przepadły decyzją Łukasza: zakres i pierwszeństwo w Cursorze oraz „Zakres testów” w panelu.
  Ponad plan: odświeżone listy Codeksa i Cursora, nakładka OpenAI, wszystkie akcje `relai-effort` w panelu.
- Wydania: RelAI 3.12.0, `relai-effort` 0.3.0, `relai-panel` 0.25.0 (commit `73be2af`), każdy krok po osobnym „tak”;
  `main` wypchnięty, strona wdrożona.
- LEKKA_INSTALACJA: Aneks A z bazą 3.12.0 i przepisany `PROMPT_ETAP_1.md`. Aktywny plan wskazuje na nią.
- Przegląd ryzyk: M2 zamknięte, ZT2 na średni, nowe BZ1; K3, I1 i TS12 zaktualizowane. Lekcja L-0390.

**Zweryfikowane — jak dokładnie:**

- `release-verify.js --sesja`: 1846, 24 i 66 plików zgodnych z tagami, 0 rozjazdów. Hook `pre-push` przepuścił trzy
  tagi. Strona PL i EN pokazuje 3.12.0. Panel obejrzał Łukasz po restarcie („Tak, panel działa”).
- Pełny zestaw przed commitem wydania (`plan --zamkniecie`, 21 komend z `record`): 2501 testów, 0 porażek,
  16 pominiętych w security-audit.
- Test skoku, trzy sesje Łukasza na Opus 5.6: ustawienia po jednym skoku i po dwóch krokach takie same poza progiem
  listy modeli (30 i 7 dni, różnica przyjęta); lista modeli po „tak” równa liście pluginu.
- `/relai-audit` w kopii (`claude -p`, `init`: `claude-opus-5-6`, 0,77 USD): 56 kolizji w 526 plikach, bez zmian w plikach.
  Sumy 183 plików `.md` z `~/.claude` przed i po etapie zgodne; porządki przyszły później, na osobne polecenie.
- Skan Trivy przed zamknięciem: 1 CRITICAL, 3 HIGH i 4 MEDIUM, wszystkie w narzędziach filmu (BZ1).
- Katalog roboczy E12: 42 pliki, 0,8 MB → 0. Z `%TEMP%` skasowane `relai-e12-skok`, `relai-e12-kroki`,
  `relai-e12-settings.json` i worktree `relai-e12-v3111` (2073 pliki, ok. 123 MB), `relai-e12-sonda` wcześniej.

**Świadomie odłożone:**

- Źródła designu (React Bits, Canvas UI, Fontshare, designmd.app) i adresy Cursora w `relai-models.md` — `STATE.md`.
- Linki względne w przeniesionych plikach planu zostają bez zmian, jak w poprzednich archiwach.
- Rotacja dziennika i lekcji: oba blisko progów, do zrobienia osobno.

**Do zrobienia przez człowieka:**

- —

### 2026-12-22 — plan USPRAWNIENIA_PANELU: do akceptacji

Autor: RelAI (Opus 5.6) + Lukasz

**Zrobione:**

- Trzy przeglądy `relai-panel` 0.25.0 przez subagentów: możliwości aplikacji (dokumentacja, changelog, zgłoszenia),
  wygoda, kod. Raporty leżą w `docs/plany/USPRAWNIENIA_PANELU/ROZPOZNANIE/`.
- Dwie rundy wywiadu, osiem decyzji: przebudowa z zakładką „Teraz”; działa na starszych wersjach; Koszty i Oszczędności
  w jednej zakładce; „Zobacz” na pasku przy ostrzeżeniu; karta dla fraz zmieniających projekt; angielski na końcu;
  Opus 5.6; ten plan przed LEKKA_INSTALACJA.
- `PLAN.html` (7 etapów, trzy wydania, klikalny szkic) i `STATUS.md`. Linia „Aktywny plan” wskazuje nowy plan.

**Zweryfikowane — jak dokładnie:**

- Główne błędy z raportu sprawdzone drugi raz w kodzie, m.in. K1, K2, K4, K6, K7, K8 i K10; reszta stoi na próbach
  i lekturze subagenta. Niczego nie sprawdzono na żywym panelu.
- `PLAN.html` w przeglądarce: sekcje się rozwijają, szkic przechodzi kartę, wynik, formularz i wąski układ, 0 błędów
  w konsoli, bez przewijania w poziomie przy 375 px. Builder: kod 0.

**Świadomie odłożone:**

- Menu pod prawym przyciskiem, motywy i panel obok promptu: aplikacja to umie, ale nie rozwiązują znalezionych problemów.

**Do zrobienia przez człowieka:**

- Akceptacja planu USPRAWNIENIA_PANELU albo uwagi do niego. *(rozstrzygnięte 2026-12-22 — „Akceptuję”, bez poprawek;
  `PROMPT_ETAP_1.md` wygenerowany, ryzyka UP1 i UP2 w tabeli)*
- Zgoda na pobranie Claude Code 2.1.295 do katalogu roboczego, przed startem E1.
