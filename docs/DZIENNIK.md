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
| M3 | Strona dokumentacji zmienia układ i odczyt z sieci zwraca śmieci albo nic (plan REKOMENDACJA_MODELU, ryzyko 3) | **Średni** (2026-09-04, przy wejściu sieci do mechanizmu) | **OTWARTE** | Niepowodzenie zostawia starą listę z datą; otwarte: odpowiedź 200 ze zmienionym układem niezmierzona. Historia: [MITYGACJE_2026-09-24](archiwum/ryzyka/MITYGACJE_2026-09-24.md). |
| M5 | Nazwy modeli zmieniają się szybciej niż wydania RelAI (plan REKOMENDACJA_MODELU, ryzyko 6) | **Średni** (2026-09-04) | **OTWARTE** | Wiek listy liczy się od ostatniego sprawdzenia (`checked-date`), próg 30 dni od TESTY_I_SPOJNOSC E10 (dotąd 7); ten sam próg ostrzega przy wydaniu (kontrola `modele-wiek`); od 3.11.1 istniejący projekt dostaje różnicę wobec nowszej listy pluginu; otwarte trwale, bo świeża lista nie wie o zmianie nazw u dostawcy. Historia: [MITYGACJE_2026-09-24](archiwum/ryzyka/MITYGACJE_2026-09-24.md). |
| M6 | Załoga stoi na flagach CLI trzech dostawców (`claude -p --permission-mode`, `codex exec -s`, `agent -p --mode`), które zmieniają się szybciej niż wydania RelAI (wątek ORKIESTRACJA) | **Średni** (2026-09-06) | **OTWARTE** | Flagi w `buildCommand`, porażka zawsze w raporcie; otwarte: Codex i Cursor jako gospodarz niezmierzone. Historia: [MITYGACJE_2026-09-24](archiwum/ryzyka/MITYGACJE_2026-09-24.md). |

| O4 | Tryb ciągły kosztuje turę przy każdym zdaniu — praca zwalnia i drożeje (plan OPTYMALIZATOR_PROMPTOW, ryzyko O4) | **Niski** (2026-11-10 po OPTYMALIZACJA_PO_AUDYCIE — K-B1 trwała odmowa, K-B2 przyjęcie propozycji bez bramki, K-B4 sesja zaczęta komendą; wcześniej średni) | **OTWARTE** | Wyłącznik w `USTAWIENIA.md`, filtr pomija komendy; od E9 OPTYMALIZACJA_PO_AUDYCIE (2026-11-10) trwała odmowa „nie i nie pytaj więcej” i przyjęcie propozycji bez bramki; otwarte: rozrzut kosztu większy niż mierzona różnica. Historia: [MITYGACJE_2026-09-24](archiwum/ryzyka/MITYGACJE_2026-09-24.md). |
| K3 | Nakładki rodzin modeli starzeją się szybciej niż wydania RelAI — dostawca zmienia wytyczne, a reguła z datą zostaje (plan PROWADZENIE_END_TO_END, ryzyko K3) | **Średni** (2026-09-24, przy zamknięciu planu) | **OTWARTE** | Każda reguła nakładki ma źródło i datę odczytu; hook startu i raport wydania mówią o nakładce starszej niż 30 dni; od TESTY_I_SPOJNOSC E10 kontrola `nakladka-nazwy` zatrzymuje wydanie, gdy reguła nazywa model spoza list; nakładka `openai` odświeżona w E12 (źródła z 2026-12-22, przewodniki GPT-6, 6.2 i 6.3), niezmierzona w żywym Codeksie. |
| C1 | API modów Claude Code („early access”) zmieni się między wydaniami i `relai-panel` przestanie się ładować (plan PANEL_CLAUDE, ryzyko R1) | **Wysoki** (2026-10-08, przy E1) | **OTWARTE** | Osobne pluginy; rachunki w `core/panel/` poza API modów; `plugin validate` i `plugin test` przed wydaniem — od E9 dla trzech pluginów (`relai-panel`, `relai-progress`, `relai-cache-keeper`, ten ostatni przejął rolę kanarka po `cache-keeper-pl`). Otwarte: minimalna wersja silnika niezmierzona (działa 2.1.293); trzy pluginy na tym samym API to trzy miejsca do poprawki przy zmianie. E5: zgoda na start etapu opiera się na zachowaniu silnika „wysyłka wtyczki omija jej własny hook `command.run`” (P-022) — gdy się zmieni, hook wytnie znacznik także z wysyłki panelu i start wróci do pytania w czacie (awaria w bezpieczną stronę); znacznik z klawiatury jest wycinany w obu wersjach (test modu). E6: desktop **bez komunikatu** nie pokazał panelu, gdy drzewo miało 726 węzłów, 121 Svg i 256 tys. znaków (`plugin test` przyjmuje takie drzewo); przy 209 / 27 / 53 tys. — widoczny; limit drzewa w kodzie (60 wierszy, 40 na folder), dokładny próg silnika nieznany (P-023). Hot reload raz zostawił starszą wersję modułu mimo nowej kopii — rozpoznane znacznikiem wersji w logu. E7 (2026-10-09): trzy pluginy wydane publicznie jako „early access” (2.8.0; `relai-panel` 0.9.0, `relai-progress` 0.2.0, `relai-cache-keeper` 0.3.0) — opis w README i w marketplace mówi o ryzyku wprost; `register.tsx` podzielony na pliki widoków bez `$`, raport `plugin validate` identyczny z wersją jednoplikową (P-023). Instalacja z marketplace zmierzona na żywo w aplikacji 2.1.293. Otwarte trwale: minimalna wersja silnika niezmierzona. FILM_PREZENTACYJNY E7 (2026-10-13): wydanie 3.0.0 zostawia „early access” (decyzja Łukasza), `relai-panel` 0.14.1 (parser modelu, Aneks F); `plugin test` 177 / 31 / 174 i `plugin validate` na 2.1.295. WYGLAD_PANELU E3 (2026-10-15): próg desktopu zmierzony — liczą się elementy, nie znaki (1 260 rysuje, 1 344 nie, `Svg` waży więcej; P-023 pkt 7); `DRAW_LIMIT` 1 200 i bezpiecznik „kartka bez wypełnienia” zamiast pustego panelu, test wagi drzewa każdej zakładki. Otwarte: próg może się zmienić z wersją aplikacji. WYGLAD_PANELU E4 (2026-10-15): sama waga nie wystarczyła — Mapa wagi 1 045 z 338 tys. znaków nie narysowała się wcale; drugi budżet w znakach (≤ 280 tys., SZACUNEK) i widok zastępczy „Zwiń wszystko” zamiast pustego panelu (P-023 pkt 7); wydanie `relai-panel` 0.19.0 / `relai-progress` 0.5.0 / `relai-cache-keeper` 0.10.0, `plugin test` 205 / 42 / 181 na 2.1.295. WYGLAD_PANELU E5 (2026-10-15): próg auto-compactu na pasku stoi na wzorze kompaktowania odczytanym z binarki 2.1.295 (P-046) — rozbicie silnika pomija `CLAUDE_AUTOCOMPACT_PCT_OVERRIDE`; zmiana wzoru w nowej wersji przesunie kreskę bez komunikatu (otwarte: kontrola wzoru przy zmianie wersji silnika); wydanie `relai-panel` 0.20.0 / `relai-cache-keeper` 0.11.0, `plugin test` 211 / 42 / 198. USPRAWNIENIA_PANELU E1 (2026-12-22): moduł panelu ładuje się na 2.1.295 i 2.1.353, cztery hooki bramkujące mają `.catch`, więc awaria hooka nie zatrzymuje komendy ani promptu. USPRAWNIENIA_PANELU E4 (2026-12-23): wszystko, co zależy od wersji silnika, stoi w jednym pliku `panel/hooks/since.ts`; moduł ładuje się na 2.1.295 i 2.1.355. |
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
| UP1 | Nowy element silnika trafia do starszej aplikacji i znika cały panel (plan USPRAWNIENIA_PANELU, ryzyko R1) | **Wysoki** (2026-12-22, przy akceptacji planu) | **OTWARTE** | Tabela wersji i drugi rysunek bez nowości (E4); testy panelu na 2.1.295 i na bieżącej wersji przed każdym wydaniem. E1 (2026-12-22): CLI 2.1.295 w katalogu planu; 281 z 283 testów, dwie porażki zastane, bo stary silnik nie zna `AbovePromptList`. E2 (2026-12-22): 311 z 313, te same dwie. E3 (2026-12-22): 313 z 315, te same dwie; stary silnik odrzuca `Text size` i `Button` z `Box`, tabela wersji w `D_proba_E3.md`. Otwarte: jak pasek z tym elementem wygląda na prawdziwej starszej aplikacji (E4). E8 (2026-12-23): panel 391 z 396, `relai-progress` 29 z 30, `relai-cache-keeper` 217 z 217; nowe porażki to testy `AbovePromptList` i rysunku w `Button`, których 2.1.295 nie zna, a tam paski schodzą do wersji słownej. E4 (2026-12-23): tabela wersji `since.ts` i rysunek zapasowy `drawnFor`; panel 421 z 426, te same pięć porażek. Zapas łapie tylko element odrzucony przy tworzeniu (`Button` z `Box`). Cechę tekstu (`weight`, `size`) stary silnik odrzuca już po oddaniu rysunku, więc tam chroni wyłącznie tabela (P-091). NOWY_WYGLAD E1 (2026-12-23): kod panelu bez zmian, wzór działa tylko w aplikacji, a jego wersję tekstową i zgodność z 2.1.295 sprawdza E2. NOWY_WYGLAD E2 (2026-12-24): części Szlaku mają wersję słowną z tymi samymi przyciskami, a odsłanianie pod kursorem włącza się od 2.1.353; na 2.1.295 panel 454 z 459, mods 92 z 92, `relai-progress` 29 z 30, `relai-cache-keeper` 222 z 222, bez nowych porażek. NOWY_WYGLAD E4 (2026-12-24): siedem modów bierze rysunek w przycisku i światło pod kursorem tylko tam, gdzie silnik je trzyma (`howOf`); na 2.1.295 progress 42 z 43, mods, effort i oba routery bez porażek, browser i research nie ładują się tam tak samo jak przed etapem. E5 (2026-12-24): „Teraz” i Komendy mają wersję słowną z tymi samymi kluczami; panel 563 z 568 na 2.1.295, te same pięć porażek. Otwarte: wygląd na prawdziwej starszej aplikacji. |
| UP3 | Karta w `relai-panel` 0.25.1 zostaje na ekranie po „Tak”, a wynik kliknięcia jest niewidoczny; wydane w 3.12.1 (sprawdzenie Łukasza, USPRAWNIENIA_PANELU E2) | **Wysoki** (2026-12-22) | **OTWARTE** | Log aplikacji pokazuje jedną otwartą sesję, więc akcja nie wykonała się drugi raz. Test tego nie odtwarza, przyczyna nieznana. E3 (2026-12-22): cztery próby na żywo zdjęły kartę od razu, trzy podejrzenia odrzucone sondą, pełnego restartu aplikacji nie sprawdzono. Decyzja Łukasza „Zabezpiecz teraz (Rekomendowane)”: klik na nieaktualnej karcie odświeża panel i mówi, że nic nie wysłał (niewydane, wyjdzie z wydaniem 2). Otwarte: przyczyna, do obserwacji; stałe miejsce na kartę i wynik w E4. E8 (2026-12-23): zabezpieczenie wychodzi z wydaniem E8; karta nie została na ekranie w żadnej próbie tego etapu. E4 (2026-12-23): pytanie, praca i wynik mają jedno miejsce pod zakładkami, wynik zostaje do „Schowaj”; w próbie na żywo usterka się nie powtórzyła, a Łukasz widział pytanie i wynik bez przewijania. Niewydane. Otwarte: przyczyna. |
| NW1 | Obraz u góry zakładki odsuwa treść, po którą człowiek przyszedł (plan NOWY_WYGLAD, ryzyko R1) | **Wysoki** (2026-12-23, przy akceptacji planu) | **OTWARTE** | Limit wysokości i progi ustalone na wzorze w E1; w E2 test, że przy 31 kolumnach pytanie i pierwszy przycisk widać bez przewijania. Obraz ustępuje pierwszy. E1 (2026-12-23): scena ma 100, 84 albo 66 px od szerokości 420, 300 i 200 px, poniżej 200 px jej nie ma; przy 31 kolumnach „Tak” kończy się na 318 px z 1060 px. E2 (2026-12-24): test we wspólnym kodzie przy 31, 46 i 60 kolumnach: pytanie i pierwszy przycisk mieszczą się w 480 px; kontrola z za wysoką sceną pada. E5 panelu (2026-12-24): stały test całych zakładek „Teraz” i Komendy przy 31 kolumnach, z kartą i bez niej. Otwarte: to samo na zakładkach z E6 i obejrzenie w aplikacji. |
| NW2 | Po scaleniu trzech równoległych gałęzi wychodzi błąd, którego żadna sama nie pokazuje: rozjechane kopie, zmiana w `core/panel/`, wspólny plik `trail-draw.tsx` (Aneks B planu NOWY_WYGLAD) | **Średni** (2026-12-24, przy starcie trzech etapów) | **OTWARTE** | Każdy etap ma własne foldery, w `core/panel/` tylko dodaje; scalanie po jednej gałęzi, po każdej `sync-panel-core.js --check` i pełny zestaw testów, na końcu przegląd w aplikacji. E3 i E4 scalone bez konfliktów, E5 panelu z jednym, w teście (2026-12-24). E6 idzie w trzech częściach, więc ryzyko trwa do ich scalenia. `trail-draw.tsx`, `bar-draw.tsx` i `drawn-fixture.ts` mają kopie w siedmiu modach: gdy E5 je zmieni, test `mods-parity` padnie, a pliki trzeba skopiować z `panel/hooks/`. |

> Ryzyka zamknięte M2, UP2 (2 pozycje) są w
> [docs/archiwum/ryzyka/RYZYKA_2026-12-23.md](archiwum/ryzyka/RYZYKA_2026-12-23.md)
> — przeniesione 2026-12-23, suma kontrolna `a60b2cc8118bf6c9`.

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

> Wpisy z okresu 2026-12-18 … 2026-12-20 (8 wpisów) są w
> [docs/archiwum/dziennik/DZIENNIK_2026-12-18_2026-12-20.md](archiwum/dziennik/DZIENNIK_2026-12-18_2026-12-20.md)
> — przeniesione 2026-12-22, suma kontrolna `4a2de5cc3061566a`.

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

### 2026-12-22 — USPRAWNIENIA_PANELU E1: klikanie i komunikaty w `relai-panel`

Autor: RelAI (Opus 5.6) + Lukasz

**Zrobione:**

- Znak komunikatu idzie z rodzaju (`ok`, `info`, `error`), nie z pierwszego słowa: start nowej sesji ma ✓ (C1-1).
- Kartę zdejmuje pierwsze „Tak”, także przy kliknięciu w panelu i na pasku; drugie nic nie robi (C1-2). Przed startem
  etapu panel czyta `STATUS.md` i `CLAUDE.md` jeszcze raz; karta nieaktualna znika z powodem (C2-3).
- Załoga: nieznane pola zadań zostają, zadanie bez `id` blokuje edycję, a wystartowany albo zmieniony przebieg nie
  jest nadpisywany (C1-3, C1-4). Model zapisuje się przy każdym znaku (C1-15). `/relai-crew` nazywa pole `done`.
- Model na karcie po klasach z listy modeli; ostrzega tylko klasa słabsza (C1-8). „Start etapu…” bierze etap
  z „Teraz” (C1-14). Progi limitu idą do `relai-cache-keeper`, nigdy do cudzego `/cache` (C1-9).
- Błąd raportu sprzątania widać na liście (C1-10); słowo-przełącznik i model ze spacją zatrzymują formularz (C1-17,
  C1-18); nieudany zapis i pusty schowek są zgłaszane (C1-22, A2).
- Karta z ostrzeżeniem ma na pasku „Zobacz” (B3-5); frazy zmieniające projekt idą przez kartę (B3-13); `/relai-panel`
  działa w trakcie tury i nie zostawia tekstu modelowi (A1b); „2 pozycje” (B3-19).
- Ocena wpływu przez subagenta znalazła dwie regresje tej zmiany, naprawione przed zamknięciem: przycisk startu
  proponował etap już zamknięty, a skład zmieniony przy czekającej karcie przepadał po „Tak” (L-0391). Przy okazji
  tych samych miejsc: ponowny odczyt planu po odmowie karty i model z nawiasem (`[1m]`) w edytorze załogi.
- `docs/KOMENDY.md` (karta i frazy), `docs/ARTEFAKTY.md` (`/relai-crew` wersja 9), P-083, lekcje L-0391…L-0393.

**Zweryfikowane — jak dokładnie:**

- Zgody Łukasza: CLI 2.1.295 — „Tak, pobierz (Rekomendowane)” (248 MB w katalogu planu); testy filmu — „Pomiń
  (Rekomendowane)”; sprzątanie — „Tak, skasuj (Rekomendowane)”; rotacja — „Tak, oba (Rekomendowane)”.
- Odniesienie na kodzie sprzed zmian: `plugin test panel` 234 z 234 na 2.1.353, 232 z 234 na 2.1.295. Dwie porażki na
  starej wersji są zastane: „no raw color on a Box or a Text, every Svg with both palettes” i „a RelAI bar beneath:
  a rule between them on the desktop, none in the terminal” (`AbovePromptList` nieznany staremu silnikowi).
- Po zmianach: 283 z 283 na 2.1.353; na 2.1.295 281 z 283, te same dwie porażki.
- Nowy `panel/hooks/clicks.test.ts` (49 testów, nazwy od numerów znalezisk C1, C2, A1b, B3) puszczony na kodzie z tagu
  `relai-panel-v0.25.0`: każde znalezisko z zakresu 1–14 ma tam co najmniej jeden test czerwony. Zielone na starym
  kodzie są kontrole i przypadki, które działały. Podwójne „Tak” wysyła tam dwie komendy, dziś jedną. Testy obu
  regresji padały na kodzie sprzed ich poprawki.
- Stan z 0.25.0 (`sent` jako napis, stara karta, stary szkic) rysuje się i odpowiada. `plugin validate`: kod 0, w kodzie
  panelu te same ostrzeżenia typów co przed zmianą; cztery hooki bramkujące mają `.catch`. Bez nowych elementów silnika.
- Pełny zestaw (`plan --zamkniecie`, 20 komend z `record`, wszystkie kod 0): 2540 testów, 0 porażek, 16 pominiętych
  w security-audit. Panel rdzenia 284, Mod panel 283, progress 51, cache-keeper 220, input-router 93, model-router 104.
  Sekcja „Film” pominięta: wymaga `npm ci` i aktualizacji z BZ1.
- `sync-panel-core.js --check` i `validate-adapters.js`: kod 0. `git grep` po wzorcach kluczy: pusto. Zapis załogi
  ogranicza stały wzorzec ścieżki, zależności bez zmian.
- Katalog roboczy E1: 427 plików, 13 MB → 0. Poza projektem etap niczego nie zostawił. Folder piętro wyżej zostaje.
- Rotacja: dziennik 150,9 KB → 88,7 KB, 8 wpisów z 2026-12-18…20 w
  [DZIENNIK_2026-12-18_2026-12-20](archiwum/dziennik/DZIENNIK_2026-12-18_2026-12-20.md), suma `4a2de5cc3061566a`,
  0 martwych kotwic; lekcje 43 → 21, L-0351…L-0372 w
  [LEKCJE_L-0351_L-0372](archiwum/lekcje/LEKCJE_L-0351_L-0372.md), suma `93fa632446d2af2f`.
- Ryzyka: UP1 i C1 zaktualizowane (wynik na 2.1.295), UP2 bez zmian, sprawdza je E2.

**Świadomie odłożone:**

- Kliknięcia na żywej aplikacji: dopiero z wydaniem 1, wpisane do `PROMPT_ETAP_2.md`.
- Karta cennika, która po przeładowaniu moda w trakcie odczytu strony zostaje na „Czytam stronę cennika…”: E2.
- Podwójny klik w „Wyślij do czatu” i we frazę tylko czytającą wysyła dwa razy, jak dotąd: E4 (rama panelu).

**Do zrobienia przez człowieka:**

- —

### 2026-12-22 — USPRAWNIENIA_PANELU E2: dane, cennik i szybkość, wydanie 3.12.1; próba na żywo nie przeszła

Autor: RelAI (Opus 5.6) + Lukasz

**Zrobione:**

- Cennik zna `claude-sonnet-5-5`, `claude-haiku-5-5` i `claude-fable-5-2`, a o pierwszeństwie zapisu projektu przed
  wbudowanym decyduje data odczytu. Wspólny cennik trafił do modów panel, progress, cache-keeper, input-router,
  model-router i effort.
- Pomiary i scalenia nie giną: nieudany odczyt pliku nie kończy się zapisem pustego, rekordy drugiego okna zostają,
  a scalenie odmawia, gdy plik zmienił się od narysowania listy.
- Dokumenty: projekt w podfolderze, zmiana nazwy, plik nieśledzony, nazwa z nawiasem. Koszty i Mapa liczą się raz
  i czytają z pamięci.
- Ocena wpływu przez subagenta znalazła pięć regresji tej zmiany, naprawionych przed commitem: nadpisywane scalenia,
  gubione pomiary po `/clear`, „Nie” wyciszające modele, których karta nie wymieniła, zaniżone Koszty po
  zablokowanym pliku, dwa rysunki naraz (L-0396).
- Wydanie 1: `relai` 3.12.1, `relai-panel` 0.25.1, `relai-progress` 0.8.2, `relai-cache-keeper` 0.14.2,
  `relai-input-router` 0.2.2, `relai-model-router` 0.1.3, `relai-effort` 0.3.1. Commity `20f3747` i `fdecf60`.
- P-084, lekcje L-0394…L-0396, ryzyko UP3, Aneks A planu.

**Zweryfikowane — jak dokładnie:**

- **Próba na żywo (punkt 12 zakresu) nie przeszła.** Łukasz po restarcie i `/reload-plugins` kliknął „Tak” na karcie
  startu etapu. Powstała jedna sesja (jeden wpis w `main.log` o 20:59:05), ale karta i pasek zostały na ekranie,
  a wyniku z ✓ nie zauważył. Jego słowa: panel „jest zupełnie nieużywalny”, „źle się na nim wszystko czyta”,
  „kliknąłem tak, ale nie było żadnego przejścia, żadnego potwierdzenia”. W `plugin test` ten sam przebieg zdejmuje
  kartę, przyczyny nie znamy. Na pytanie o zamknięcie E2 i start E3 od tej usterki: „Tak, do E3”. Punkt „Wydanie”
  w `PROMPT_ETAP_2.md` zostaje pusty.
- Testy punktów 1–9: `panel/hooks/data-safety.test.ts` (C1-5, C1-6, C1-12, C1-16, C1-23, C1-24, C3, „the card: …”)
  i `core/panel/tests/`: `pricing` (C1-6, C1-7, C1-16, R2), `documents` (C1-11, C1-12, C1-19, C1-20), `plan-state`
  (C1-21, C1-25), `flow` (C1-23, C1-25), `progress` (C1-24). Na kodzie sprzed poprawek pierwsza partia dała
  14 czerwonych w panelu i 14 z 15 w rdzeniu; testy regresji z oceny wpływu też tam padały. Wyjątek: dwa rysunki
  naraz nie mają własnego testu.
- Sumy (R2): 245 plików pomiarów, 28 036 rekordów, każdy plik osobno. Z zapisanym cennikiem różni się wyłącznie
  `claude-fable-5-2` (2 pliki, 413 wywołań, $100.24). Bez niego także `claude-sonnet-5-5` (64 pliki, 1122 wywołania,
  $59.53) i `claude-haiku-5-5` (17 plików, 177 wywołań, $1.03). Innych różnic 0. Stawki zgodne ze stroną cennika
  Anthropic odczytaną 2026-12-22.
- Szybkość, dwa pomiary przed → po, w ms: pierwsze otwarcie Kosztów 1440/1074 → 739/732; koniec tury z Kosztami
  485/465 → 74/72; Mapa z pamięci 833/863 → 135/142; koniec tury z Mapą 856/856 → 170/166; powrót do Kosztów
  419/420 → 11/12.
- Pełny zestaw (`plan --zamkniecie`): 20 z 20 sekcji z kodem 0, 2584 testy, 0 porażek, 16 pominiętych
  w security-audit; Film pominięty za zgodą z 2026-12-22 (BZ1). Mod panel 313 z 313 na 2.1.353, na 2.1.295
  311 z 313, te same dwie porażki co w E1.
- `sync-panel-core.js --check` i `validate-adapters.js`: kod 0; wzorzec klucza: pusto. `plugin validate`: w kodzie
  modów bez nowych ostrzeżeń, w panelu 5 więcej w pliku testów.
- Wydanie: raport `--wydanie` bez czerwieni, siedem tagów na `fdecf60`, siedem wydań GitHub, CI i strona zielone,
  `release-verify --sesja` 7 razy ZGODNE (`relai` 1859 z 1859 plików). Zgody Łukasza, każda osobno: „Przygotuj
  raport”, „Podbij wszystkie”, „Utwórz tagi”, „Wypchnij tagi”, „Opublikuj wydania”, „Wypchnij main”, „Odśwież
  marketplace”, „Zaktualizuj pluginy”.
- Odstępstwa: część przebiegów roboczych testów poszła przed zdaniem o zakresie; `sed -i` na plikach roboczych i na
  jednym teście oraz `node -e` z wyrażeniem regularnym, mimo reguły z `CLAUDE.md`.
- Katalog roboczy E2: 990 plików, 57 MB → 0; notatki wydania `WYDANIE/3.12.1`: 12 plików, 1 MB → 0. Poza projektem
  skasowane `v-panel-przed.txt` i `v-panel.txt` z `%TEMP%`; zgoda: „Tak, skasuj (Rekomendowane)”. CLI 2.1.295 zostaje.
  Tymczasowe repozytoria `relai-dokumenty-*` test kasuje sam.
- Ryzyka: UP1 zaktualizowane, UP2 zamknięte (R2 wyżej), UP3 nowe.

**Świadomie odłożone:**

- Usterka karty po „Tak” i zgoda z karty, która nie dociera do nowej sesji (P-084): E3 według Aneksu A.
- Cennik: `diffModels` nie porównuje progu `over`; „Nie” nie wycisza ostrzeżenia o starym cenniku; druga faza karty
  nadpisuje wersję zapisaną tymczasem przez inne okno.
- Pomiary: nieczytelny plik cudzej sesji wypada z sumy bez zdania o tym; zapis dwóch okien w tej samej chwili nie jest
  atomowy; koniec tury czeka na zapis.
- Panel nadal proponuje start etapu planu ze statusem WSTRZYMANY.

**Do zrobienia przez człowieka:**

- Zamknąć testową sesję „USPRAWNIENIA_PANELU E2”, którą otworzyła karta; czeka na odpowiedź i nic nie robi.
  ROZSTRZYGNIĘTE 2026-12-22 — sesji nie ma już na liście.

### 2026-12-22 — USPRAWNIENIA_PANELU E3: próba na żywo, granice panelu i wybór odmiany A

Autor: RelAI (Opus 5.6) + Lukasz

**Zrobione:**

- Łukasz przeklikał wzór nowego panelu w dwóch odmianach i wybrał **odmianę A „kafle z opisem”**. Wybór i uwagi
  dosłownie, pomiary, tabela wersji i materiał dla E4 i E5: `ROZPOZNANIE/D_proba_E3.md`; źródło wzoru i narzędzia
  pomiaru układu: `ROZPOZNANIE/D_wzor/`.
- Karta, która w E2 została po „Tak” (UP3): **przyczyny nie znaleziono**. Trzy podejrzenia odrzucone sondą. Decyzja
  Łukasza: „Zabezpiecz teraz (Rekomendowane)”. Klik na nieaktualnej karcie był niemy; teraz panel i pasek rysują się
  od nowa, a linia mówi, że to kliknięcie nic nie wysłało (`card-answer.ts`, `register.tsx`).
- Znalezione przy okazji: aplikacja przestaje odświeżać panel po 10 minutach bez ruchu człowieka (P-085); nagłówki
  Kalam nie rysują się, bo aplikacja nie przyjmuje kroju osadzonego w `Svg` (P-086); link do sesji podmienia tę na
  ekranie, a `open_session_in` otwiera ją obok (P-087). P-084 potwierdzone na żywo.
- `DESIGN.md` 4.1a (nowy układ), lekcje L-0397…L-0399, `PROMPT_ETAP_4.md`.

**Zweryfikowane — jak dokładnie:**

- Karta na żywo, sonda z logiem: cztery „Tak”, za każdym razem stan bez karty po kilku ms, jedno `start_session`
  (193–237 ms) i jedna sesja. Ostatnia próba na poprawionym kodzie, „Tak” dwa razy szybko; Łukasz: „stworzyła się jedna
  nowa sesja”. Drugie kliknięcie nie trafiło w kartę, bo już jej nie było, więc nowego komunikatu nikt na ekranie nie
  widział.
- **Punkt „Usterka karty: wpis podaje przyczynę” nie przeszedł** i zostaje pusty w `PROMPT_ETAP_3.md`. Pełnego restartu
  aplikacji nie sprawdzono: proces działał od 20:57:16 przez cały etap (L-0397). Zamknięcie etapu mimo to: wybór
  Łukasza z opcji, która to mówiła.
- Dwa nowe testy w `clicks.test.ts` padały na kodzie z tagu `relai-panel-v0.25.1` (`panel/` bez różnic wobec tagu),
  po poprawce przechodzą. Ocena wpływu przez subagenta zmieniła treść komunikatu: karta bywa nieaktualna także wtedy,
  gdy nikt na nią nie odpowiedział.
- Układ wzoru: 20 widoków, 0 usterek przy 31 i 67 kolumnach; pomiar wykrył wszystkie trzy rodzaje podłożonych usterek.
  Przy ok. 60 kolumnach wzór ucina opisy; poprawka zapisana dla E5 (L-0398). Jasny wygląd obejrzał Łukasz, bez zrzutów.
- Pełny zestaw (`plan --zamkniecie`): 20 z 20 sekcji z kodem 0, 2571 przeszło, 0 porażek, 16 pominiętych
  w security-audit; Film pominięty za zgodą z 2026-12-22 (BZ1). Mod panel 315 z 315 na 2.1.353, na 2.1.295 313 z 315,
  te same dwie porażki co w E1 i E2.
- Mody próbne zdjęte. `settings.json` (2026-12-21) i `installed_plugins.json` (20:09) nie zmieniły się od początku
  etapu; listy pluginów sprzed etapu nie zapisałem, więc to dowód pośredni. Wzorzec klucza: pusto.
- Odstępstwa: pierwszy przebieg testów panelu (czerwony) poszedł przed `test-scope.js plan`; heredok, `python -c`
  i `sed -i` na dokumencie mimo ostrzeżeń (L-0399). Sonda, jak prawdziwy panel, zapisała plik zgody i przekazania
  w `.claude/relai/`, poza katalogiem roboczym; plik zgody skasowany.
- Katalog roboczy E3: 255 plików, 10 MB → 0; zgoda: „Tak, skasuj (Rekomendowane)”. CLI 2.1.295 zostaje. Cztery sesje
  testowe, które otworzyła sonda: ta sama zgoda.
- Artefakty poza projektem, skasowane: `relai-panel-sonda`, `relai-proba-e3` i `relai-wzor` w folderze tej sesji
  w `~/.claude/dev-mods/`.
- Ryzyka: UP1 i UP3 zaktualizowane, C1 bez zmian.

**Świadomie odłożone:**

- Przyczyna karty z E2: do obserwacji (UP3).
- Zgoda z karty, która nie dociera do nowej sesji, i jej model domyślny (P-084): E4 mówi o tym w wyniku i sprawdza, czy
  `start_session` przyjmuje model.
- Podwójne „Tak” przy odczycie cennika: po przerwanym odczycie druga karta może ponowić pobranie strony (zastane, z oceny
  wpływu); E6 razem z Kosztami.
- `okno.ps1`, `nazwy.ps1` i `zrzut-panelu.ps1` w `docs/zasoby/PANEL_RELAI/narzedzia/` dalej nie znajdują okna (P-082).

**Do zrobienia przez człowieka:**

- Zdecydować, czy naprawa nagłówków Kalam (P-086) wchodzi do E4 aneksem, czy idzie osobno. Pytanie padnie na starcie E4.
  ROZSTRZYGNIĘTE 2026-12-22 — naprawa w E4, Aneks B.

### 2026-12-22 — USPRAWNIENIA_PANELU: Aneks B, nowy etap E8 „Paski nad polem” przed E4

Autor: RelAI (Opus 5.6) + Lukasz

**Zrobione:**

- Prośba Łukasza: pasek cache zostaje, pasek postępu się nie przydaje, a na pasku planu brakuje przycisku, który po
  skończonym etapie otwiera następny w sesji obok. Agenci mają zostać.
- Aneks B dopisany do sekcji 10 planu po dwóch zgodach: „Cały zestaw” (zakres) i „Tak, dopisz” (treść). E8 idzie przed E4
  i ma własne wydanie; nagłówki Kalam (P-086) naprawia E4. `PROMPT_ETAP_8.md` nowy, `PROMPT_ETAP_4.md` poprawiony.
- Rozstrzygnięcia w prompcie E8, których aneks nie rozpisuje: „Otwórz obok” nie zapisuje pliku zgody (D-35), stary plik poza
  gitem nie trzyma przycisku commita, a w sesji bez wybranej pracy oba przyciski stoją obok siebie.

**Zweryfikowane — jak dokładnie:**

- Zwyczaje pracy policzone z lokalnych zapisów rozmów, 30 dni, 26 dni z pracą, bez sesji testowych: `relai-stage` 186 razy,
  krótkie polecenia commita i wysłania 223, zgody „zaczynamy” 152. W raporcie są tylko sumy, bez treści rozmów.
- Możliwości sprawdzone w typach 2.1.353, dokumentacji modów i schematach narzędzi aplikacji: `start_session` przyjmuje
  `model` i `effort`, `detach_session` odłącza nową sesję. Działania na żywo nie sprawdzono; robi to sonda na początku E8.
- `git diff` planu: zmiana tylko w sekcji 10, sekcje 1–9 bez zmian. Kod bez zmian, więc testów nie uruchamiano.

**Świadomie odłożone:**

- Pokazywanie na pasku bieżących kroków Claude: robi to aplikacja.
- Ryzyka Aneksu B stoją w planie; poziom żadnego nie jest wysoki, więc tabela ryzyk bez nowych wierszy.

**Do zrobienia przez człowieka:**

—

### 2026-12-23 — USPRAWNIENIA_PANELU E8: rysowane paski nad polem, przed wydaniem

Autor: RelAI (Opus 5.6) + Lukasz

**Zrobione:**

- Pasek postępu zniknął (D-96). Nad polem są trzy niskie paski na pełną szerokość, od góry: plan, agenci, cache.
  Rysunki wybrał Łukasz na próbach nad polem (Aneks C): sześć obiektów cache, przyciski „Znaczek”, krój Nunito, etapy
  jako „Szlak”.
- Pasek planu prowadzi do następnego kroku: „Otwórz E… obok”, „Zaczynamy”, „Commit i push”, sesja, która czeka na
  odpowiedź. „Otwórz obok” nie zapisuje pliku zgody, „Commit i push” wysyła jedno polecenie do czatu i sam nie rusza gita.
- Agenci mają własny pasek w `relai-progress`, z postacią roli, czasem i kosztem.
- Między paskami stoi cienka kreska rysowana odręcznie. Brukowana ścieżka odpadła: „ona jest za gruba… za bardzo to rozprasza”.
- Na prośbę Łukasza folder i gałąź stoją na drogowskazie na początku szlaku. Kolor liczy się tak jak w modzie
  `project-badge` Łukasza; tego moda etap nie ruszał.
- Strona i film czekają do końca przebudowy wyglądu (D-97): `release-check.js` pomija je, `--bez-wstrzymania` przywraca.
  Rysunki pasków na stronie są podmienione, bo makiety biorą kolory i układ z modów.

**Zweryfikowane — jak dokładnie:**

- Łukasz na żywo 2026-12-23: „zadziałały oba przyciski ze startem etapu i commitem i pushem, drogowskaz wyglada fajnie
  z nazwa projektu”. Ten commit powstał z przycisku „Commit i push”.
- Sonda (`sonda.log`): `start_session` z paska przyjmuje model i effort (sesja wstała na `claude-opus-5-6`, `high`), 228 ms;
  otwarcie obok 373 ms; `detach_session` 270 ms i nowa sesja przestaje podlegać tej, która ją otworzyła.
- Czas odczytów na tym repo: `git status` 100–126 ms, zdalne ok. 85 ms, `rev-list` 54–85 ms, lista sesji 471 ms. Rysowanie
  niczego nie czyta; git pytany najwyżej raz na minutę, bez opcjonalnej blokady (P-090).
- Testy na 2.1.355: panel 396, progress 30, cache-keeper 217, rdzeń panelu 321, rdzeń procesu 633, Strona 392, Adapter Codex
  35, Spójność adapterów 2; reszta sekcji bez porażek przed drogowskazem. Film pominięty (D-97, zgoda z 2026-12-22).
- Testy na 2.1.295: panel 391 z 396, progress 29 z 30, cache-keeper 217 z 217. Porażki dotyczą rzeczy, których tamten silnik
  nie zna, i jednej zastanej („no raw color…”).
- Szerokości: 336 pasków planu w ciemnym i 336 w jasnym wyglądzie, 0 uwag. Zrzuty na żywo z ciemnego wyglądu.
- Mapa testów pełna (193 z 193 plików), `sync-panel-core --check` i walidator adapterów bez uwag, wzorzec klucza: pusto.
- Niezależny przegląd kreski: bez uwag blokujących; jedna drobna (nieznana szerokość dawała pętlę bez końca) naprawiona z testem.

**Świadomie odłożone:**

- Zostaje bez zmian: wiersz karty i „Wybierz pracę…” stoją także przy pracującym Claude, a bez wybranej pracy nie ma
  przycisku commita.
- Powtórny klik w etap nie zwija jego karty. Nikt o to nie prosił.
- Podział `register.tsx` (1550 linii), tabela wersji i nagłówki Kalam: E4.
- Przebudowa wyglądu całego RelAI w stylu pasków: bramka w STATUS, przed startem E4.
- Mody próbne `relai-wzor-1-plan`, `relai-wzor-2-agenci` i `relai-wzor-cache` (`~/.claude/dev-mods/`, folder tej sesji) działają
  do wydania; potem schodzą razem z katalogiem roboczym E8 (3625 plików, 250 MB).

**Do zrobienia przez człowieka:**

- Wydanie E8: numery wersji i osobne „tak” na każdy krok `/relai-release`.
  ROZSTRZYGNIĘTE 2026-12-23 — wydane 3.13.0 i 3.13.1.
- „Zaczynamy” w sesji nowej wersji: sprawdzić przy starcie E4. Próba działała tylko w jednej sesji, więc nowa sesja
  pokazywała jeszcze stare paski.
- Zamknąć sesję „Sonda E8 — do zamknięcia”, jeśli jeszcze jest na liście.

### 2026-12-23 — USPRAWNIENIA_PANELU E8: wydanie 3.13.0 i poprawki po pierwszym obejrzeniu

Autor: RelAI (Opus 5.6) + Lukasz

**Zrobione:**

- Wydanie RelAI 3.13.0 z `relai-panel` 0.26.0, `relai-progress` 0.9.0, `relai-cache-keeper` 0.15.0, `relai-mods` 0.5.0,
  `relai-input-router` 0.3.0, `relai-model-router` 0.2.0 i `relai-effort` 0.4.0. Każdy krok po osobnej zgodzie Łukasza.
- Uwagi Łukasza po obejrzeniu wydanych pasków w trzech oknach obok siebie:
  - Drogowskaz znikał, gdy pasek nie rysował szlaku. Stoi teraz zawsze, a długa nazwa maleje, zanim się utnie.
  - Sesja ExpensesManager straciła szlak, bo linia modelu w jej planie kończy się słowami „grafiki Codex” i panel uznał cały
    plan za prowadzony w Codeksie. O narzędziu decyduje teraz to, kto jest w tej linii wymieniony pierwszy.
  - Podpowiedź „przejdź do nowej sesji” na pasku cache była pisana krojem aplikacji. Jest rysowana jak reszta paska.
  - Model agenta stał drobnym słowem przy roli. Wrócił jako obiekt z robotem, jak na próbie.
- Stara plakietka z nazwą projektu: mod `project-badge@local-mods` Łukasza wyłączony na prośbę
  (`claude plugin disable`, zakres użytkownika). Plik moda został, włączenie: `claude plugin enable project-badge@local-mods`.

**Zweryfikowane — jak dokładnie:**

- Wydanie: raport w trybie wydania 0 czerwonych, 2647 testów bez porażek, `release-verify.js --sesja` zgodne dla ośmiu
  pluginów (`relai` 1932 z 1932 plików), testy i strona na GitHubie zielone.
- Poprawki: testy panelu 397, progress 30, cache-keeper 218, rdzeń panelu 322, bez porażek na 2.1.355. Na 2.1.295 te same
  porażki co w wydaniu.
- Rysunki w przeglądarce: 336 pasków ze szlakiem i 420 pasków agentów bez uwag; 231 pasków bez szlaku, dwa o 2 px wyższe od
  przyjętego progu. „ExpensesManager” stoi cały od 82 kolumn i poniżej 76.
- Poprawek nie sprawdzono na żywo w aplikacji przed wydaniem.

**Świadomie odłożone:**

- Między 76 a 81 kolumnami długa nazwa dalej się ucina. Pełna wymagałaby wyższego paska.

**Do zrobienia przez człowieka:**

- Po wydaniu poprawek: `/reload-plugins` w otwartych sesjach i obejrzenie drogowskazu, robota i podpowiedzi.
  ROZSTRZYGNIĘTE 2026-12-23 — Łukasz: „ok”.

### 2026-12-23 — USPRAWNIENIA_PANELU E8 zamknięty

Autor: RelAI (Opus 5.6) + Lukasz

**Zrobione:**

- Łukasz obejrzał paski z zainstalowanego 3.13.1 i napisał „ok”. E8 zamknięty, E4 gotowy do startu.
- Katalogi robocze skasowane za zgodą Łukasza („Skasuj wszystko (Rekomendowane)”): `USPRAWNIENIA_PANELU/E8` 3932 pliki,
  291,4 MB; `WYDANIE/3.13.0` 9 plików; `WYDANIE/3.13.1` 5 plików. Po kasowaniu żaden nie istnieje.
- Artefakty spoza katalogu, też skasowane: `%TEMP%/e8t` (243 pliki, 5,6 MB) i trzy mody próbne `relai-wzor-1-plan`,
  `relai-wzor-2-agenci`, `relai-wzor-cache`.
- Zostają `cli-2.1.295` (248 MB, do końca planu), `E3` i `ROZPOZNANIE`. Wybrane rysunki, krój i skrypty są
  w `docs/zasoby/PANEL_RELAI/GRAFIKI/`.
- Lekcje L-0402 i L-0403.

**Zweryfikowane — jak dokładnie:**

- Zrzut trzech okien po aktualizacji: w RelAI i TargiKielce rysowany drogowskaz, szlak, postacie agentów i cache. Okno
  ExpensesManager miało jeszcze stary wygląd, bo `/reload-plugins` czekał tam w kolejce na koniec tury.
- Lista pluginów wobec listy sprzed etapu, obie z korzenia repo: różnią się numery wydanych wersji i wyłączony
  `project-badge@local-mods`, nic więcej. W `settings.json` użytkownika z włączonych pluginów zmienił się tylko ten mod.
- „Otwórz obok” z paska: sesja „E4 · USPRAWNIENIA_PANELU — Rama panelu” pokazała kartę startu i zapytała o zgodę, zamiast
  ruszyć sama. Transkrypt przeczytany.
- Punkt „Próba na żywo” zostaje nieodhaczony: „Zaczynamy” w wydanej wersji nikt jeszcze nie kliknął.

**Świadomie odłożone:**

- Rotacja ryzyk zamkniętych (sekcja ma 31,9 KB przy progu 12 KB): przy najbliższym „kończymy na dziś”.

**Do zrobienia przez człowieka:**

- Zakres przebudowy wyglądu całego RelAI w stylu pasków, przed startem E4: aneks do E4–E7 czy osobny plan.
  ROZSTRZYGNIĘTE 2026-12-23 — „Osobny plan”: NOWY_WYGLAD.
- Start E4 przyciskiem „Zaczynamy” na pasku: sprawdza ostatni punkt weryfikacji E8.

### 2026-12-23 — Plan NOWY_WYGLAD do akceptacji i nowa ikona kontekstu

Autor: RelAI (Opus 5.6) + Lukasz

**Zrobione:**

- Plan `docs/plany/NOWY_WYGLAD/` (HTML i STATUS), 7 etapów, po dwóch rundach wywiadu. Wybory Łukasza: osobny plan spleciony
  z E4–E7 panelu (E4, potem wzór i rysunki, potem E5), niski obraz u góry każdej zakładki, wszędzie Nunito, ruch tylko gdy
  coś się dzieje, rysunki z Codeksa po jednym arkuszu, wykonawca Opus 5.6, LEKKA_INSTALACJA po całej przebudowie. W zakresie
  są też plany HTML, małe mody, ikony z logo oraz strona i film.
- Ikona kontekstu w `relai-cache-keeper`. Uwaga Łukasza: „teraz zupełnie nie wiadomo, na jakim etapie jest ustawiony auto
  compact”. Przyczyna: słój pokazywał wolną część całego okna 1M, a próg (u Łukasza 52 %, ok. 510k) stał przy nim strzałką
  ok. 4 px, więc tuż przed kompaktowaniem słój był w połowie pełny. Z trzech wersji Łukasz wybrał A: słój to droga do
  auto-compactu, podpis „do compactu”, liczba pozostałych tokenów z procentem i linia „zajęte … z …”.
- `DESIGN.md` 1.7, README i opis moda uzgodnione. W `STATE.md` poprawione zdanie o testach na GitHubie: pomijają zmiany
  tylko w `docs/` i `site/`.

**Zweryfikowane — jak dokładnie:**

- Plan: zrzut całej strony przy 1240 i 480 px, bez przewijania w bok, szkic sceny i zwijane sekcje działają, zero adresów
  sieciowych.
- Niezależna ocena wpływu ikony znalazła trzy rzeczy, poprawione z testami: „3.0k · 0 %” tuż przed progiem (teraz najmniej
  1 %), „zaraz” stojące po `/compact` do następnej wiadomości i próg z poprzedniego modelu po zmianie okna. W terminalu
  podpis mówi tylko, ile zostało; zajęte tokeny są tam w `/cache`.
- Ikona: nowe sprawdzenia padają na starym kodzie, przechodzą na nowym. Mod 222 z 222 na 2.1.355 i na 2.1.295, rdzeń
  panelu 322 z 322, spójność adapterów 2 z 2. Zrzuty przy 760, 610, 420 i 300 px w ciemnym i jasnym wyglądzie. Jeden rząd
  wymaga 589 px zamiast 578.
- Wydanie 0.16.0: tag przeszedł `pre-push`, `testy.yml` i wdrożenie strony na GitHubie zielone, cache zgodny z tagiem
  (49 plików), świeża sesja ładuje 0.16.0. Dwa potknięcia miały już swoje zasady: raport `--rev <tag> --wydanie` nie poszedł
  przed wysyłką tagu (L-0305), a pierwsza aktualizacja była bez `--scope user` (L-0306, P-062). Oba wykryły kontrole.
- W samej aplikacji ikony jeszcze nie widziano.

**Świadomie odłożone:**

- Parametr strzałki w `slurp()` (`core/panel/slurps.mjs`) nie ma już użytkownika. Usunięcie zmienia kopie w dwóch modach,
  więc idzie z E2 planu NOWY_WYGLAD.

**Do zrobienia przez człowieka:**

- Akceptacja planu NOWY_WYGLAD. Po niej Aneks D w USPRAWNIENIA_PANELU i poprawiony prompt E4 (bez nagłówków Kalam).
  ROZSTRZYGNIĘTE 2026-12-23 — „Akceptuję plan”, bez poprawek. Aneks D dopisany, prompt E4 poprawiony, `PROMPT_ETAP_1.md`
  planu NOWY_WYGLAD wygenerowany, decyzja D-98, ryzyko NW1.
- Wydanie `relai-cache-keeper` z nową ikoną jako 0.16.0 (zgoda Łukasza na commit, tag, wydanie, `main` i instalację
  2026-12-23), potem `/reload-plugins` i spojrzenie na słój. Tag 0.15.2 zatrzymał `pre-push`: commit `feat` wymaga
  środkowego numeru; tag nigdy nie wyszedł z tej maszyny. Rdzeń zostaje przy 3.13.1, bo zmienił się w nim tylko opis moda.

### 2026-12-23 — USPRAWNIENIA_PANELU E4: rama panelu

Autor: RelAI (Opus 5.6) + Lukasz

**Zrobione:**

- `panel/hooks/register.tsx` podzielony osobnym commitem (`c2d9e2a`): z 1550 linii zostało 787, reszta stoi w `collector.ts`,
  `costs-watch.ts`, `docs-shelf.ts`, `files.ts`, `host.ts`, `limits.ts`, `pane-acts.ts`, `pane-frame.tsx`,
  `session-focus.ts` i `stage-session.ts`.
- Pas pod zakładkami (`pane-strip.tsx`): pytanie, „Pracuję nad tym”, wynik i niepowodzenie w jednym miejscu na każdej
  zakładce. Wynik zostaje do „Schowaj” albo następnej akcji i mówi, co się stało, gdzie i co dalej. Panel przewija się do
  początku. Linia na dole panelu zniknęła.
- Po „Tak” na nową sesję pas mówi, gdzie ona jest i że zapyta jeszcze raz, i ma „Otwórz obok”. Podwójny klik we frazę
  i w „Wyślij do czatu” wysyła raz (`once.ts`).
- Tabela wersji silnika (`since.ts`) i rysunek zapasowy dla starszej aplikacji.
- „Formularz” z Pomocy otwiera formularz od razu, nad listą komend. Przycisk „Panel” na pasku planu, rysowanym i tekstowym.
  Opis `/relai-panel` wymienia wszystkie zakładki.
- Słowa: „Rozwiń/Zwiń” dla sekcji, „Otwórz/Zamknij” dla rzeczy, jeden zapis statusu etapu. Klawisze 1–6 przełączają
  zakładki, bo sonda pokazała, że aplikacja je honoruje.
- Dwa błędy znalezione po drodze: panel poza projektem RelAI i na telefonie pokazywał błąd (powstał w commicie podziału,
  wydane 0.26.1 go nie ma), a „Zamknij” w formularzu komendy nic nie robiło (jest też w wydanym 0.26.1). Oba mają testy.
- Dokumenty: `DESIGN.md` 1.8, dwa zamknięte ryzyka (M2, UP2) w archiwum, „Stan wyjściowy” w `PROMPT_ETAP_1.md` planu
  NOWY_WYGLAD uzgodniony z repo, linia „Aktywny plan” wskazuje NOWY_WYGLAD.

**Zweryfikowane — jak dokładnie:**

- Panel 426 z 426 na 2.1.355 i 421 z 426 na 2.1.295; pięć porażek to te same co przed etapem. Po samym podziale 397 z 397
  przy pustym `git diff` testów.
- Dowód negatywny: 14 z 18 nowych testów pasa pada na kodzie sprzed zmiany. Pozostałe cztery opisują zachowanie, które już
  było.
- Układ zmierzony w aplikacji przy 31, 46, 54, 60 i 67 kolumnach w pięciu stanach pasa: 0 usterek po poprawce długiej
  ścieżki, która łamała się przy 31 kolumnach. Jasny wygląd zmierzony przy 46 kolumnach w pięciu stanach: 0 usterek. Zrzuty:
  `docs/zasoby/PANEL_RELAI/zrzuty/USPRAWNIENIA_PANELU_E4_pas_ciemny.png` i `…_pas_jasny.png`.
- Próba na żywo na kopii prawdziwego moda. Łukasz: „1 dziala i otwiera, 2 dziala jak trzeba, 3 otwiera mi w nowym widoku
  sesje”, potem „Klawisze, zadziałało: 2, t, Enter” oraz „1 tak, 2 tak” dla cyfr na zakładkach i cyfr wpisywanych w pole.
- Przewijania do początku nie da się sprawdzić w teście (P-092); potwierdza je tylko próba na żywo.
- „Zaczynamy” z E8: na start tego etapu przycisku nie było („nie widzialem przycisku zaczynamy”) i etap ruszył słowem „tak”,
  zgoda padła raz. W powtórzonym przebiegu przycisk stał na obu paskach, także na wydanym 0.26.1. Kliknięcia w wydanej wersji
  nadal nie było, a przyczyny pierwszego braku nie znaleziono.
- Mody próbne `panel-proba` i `klawisze-proba` z `~/.claude/dev-mods/1eb0d84a-…` skasowane; lista modów, pluginów
  i ustawienia takie jak przed etapem.
- Pełny zestaw przed commitem: 20 komend, 2683 testy zaliczone, 0 porażek, 16 pominiętych w skillu security-audit. Film
  pominięty za zgodą (BZ1). Wzorzec klucza w zmianie nic nie zwraca, zależności bez zmian.

**Świadomie odłożone:**

- „Tak” na karcie nie ma klawisza: akcja, która coś zmienia, wymaga kliknięcia.
- Zakładka „Teraz” i kafle Komend (E5), pozostałe zakładki i wydanie 2 (E6), angielski (E7).
- Sekcja ryzyk ma nadal ponad 30 KB przy progu 12 KB. Zostały w niej same otwarte ryzyka, więc rotacja więcej nie zdejmie.

**Do zrobienia przez człowieka:**

- Obserwacja: czy „Zaczynamy” pokaże się na pasku przy starcie NOWY_WYGLAD E1 i czy kliknięcie rusza etap bez drugiego
  pytania.
- Zgoda na skasowanie katalogu roboczego `.claude/relai/work/USPRAWNIENIA_PANELU/E4/`. ROZSTRZYGNIĘTE 2026-12-23 —
  „tak”: przed 179 plików i 5,6 MB, po 0. Piętro wyżej zostaje CLI 2.1.295, do końca planu.

### 2026-12-23 — Pasek planu: „Zaczynamy” zostawało po karcie, na którą człowiek już odpowiedział

Autor: RelAI (Opus 5.6) + Lukasz

**Zrobione:**

- Uwaga Łukasza: „zamiast miec teraz przycisk zaczynamy na pasku powinienem miec chyba przycisk do startu w nowej sesji”.
  Przyczyna: pasek pamiętał kartę startu NOWY_WYGLAD E1 z próby zrobionej w trakcie E4 i zapominał ją dopiero po
  „Zaczynamy” albo po starcie etapu. Odmowa i inna praca jej nie zdejmowały.
- Poprawka w `panel/hooks/bar-acts.ts` (`answerAsk`) i `register.tsx`: wiadomość człowieka, która nie jest komendą, zamyka
  kartę. Pasek pokazuje wtedy znowu „Otwórz E… obok”. Powiadomienie z tła i inna komenda karty nie zamykają.
- NOWY_WYGLAD E1 nie ruszył: Łukasz zatrzymał start przed kartą.

**Zweryfikowane — jak dokładnie:**

- Nowy test w `next-row.test.ts` padał na starym kodzie („Expected: Otwórz E2 obok, Received: Zaczynamy”).
  Po poprawce panel 427 z 427 na 2.1.355 i 422 z 427 na 2.1.295 (te same pięć znanych porażek), rdzeń panelu 322 z 322,
  spójność adapterów 2 z 2.
- Ocena wpływu (subagent): żaden istniejący test nie zmienia wyniku. Po jego uwadze kartę zamyka też odpowiedź z telefonu.
- Na żywo niesprawdzone: zainstalowany panel 0.26.1 ma tę usterkę do wydania 2.

**Świadomie odłożone:**

- Pytanie do karty („a co to zmienia?”) też ją zamyka: zgodę daje się wtedy słowem albo nową kartą.
- Inna komenda albo fraza wysłana z panelu karty nie zamyka.

**Do zrobienia przez człowieka:**

- Brak.

### 2026-12-23 — NOWY_WYGLAD E1: wzór panelu wybrany, „Szlak”

Autor: RelAI (Opus 5.6) + Lukasz

**Zrobione:**

- Próbny mod `relai-wzor-sceny` w aplikacji, poza repozytorium: sceny „Teraz”, „Koszty” i „Dokumenty” z danych projektu.
- Runda 1: Łukasz przyjął sceny, ikony i przyciski z pasków, odrzucił kafle, listy, sekcje, odnośniki i pismo pod sceną.
  Aneks A w `PLAN.html` poszerzył etap o pięć odmian z przełącznikiem i o ikony wszystkich funkcji panelu.
- Runda 2: Półka, Karteczki, Drogowskazy, Fiolki i Szlak. Łukasz odpowiedział: „szlak”. Barwy spokojne i mniejsze ikony
  odczytane ze stanu, w jakim zostawił próbny panel.
- 48 ikon z czterech arkuszy Codeksa (`gpt-6.2-sol`, po około 53 s i 9,7 tys. tokenów), zamienionych na kształty.
- `WZOR.md` z uwagami dosłownie, wyborem, pomiarami i progami; kod, zrzuty i narzędzia pomiaru w `WZOR/`, arkusze
  w `docs/zasoby/PANEL_RELAI/GRAFIKI/`.
- `DESIGN.md` 1.9 (sekcja 4.1b „Szlak”), pułapka P-094, dopiski do P-024 i P-093, lekcje L-0406, L-0407 i L-0408.
- `PROMPT_ETAP_2.md`. `AGENTS.md` zsynchronizowany z `CLAUDE.md`.

**Zweryfikowane — jak dokładnie:**

- Aplikacja, wygląd ciemny, prostokąty przez UI Automation: 28 układów (własna szerokość i sześć szerokości od 31 do 94
  kolumn, cztery zakładki), 0 usterek. Przy 31 kolumnach „Tak” kończy się na 318 px z 1060 px, bez przewijania.
- Dwa inne projekty, z planem i bez planu: 0 usterek, sam odczyt.
- Najcięższe dane: zakładka 231 912 znaków (granica 280 000), rysunek 82 967 (granica 131 072), waga 589 (granica 1 200).
- Kontrast: 744 pary barw, najniższy 4,53 : 1. Ruch poza zgodą systemu: 0 z 188 rysunków.
- Jasny wygląd i stan pod kursorem sprawdzone tylko poza aplikacją, na drzewie moda narysowanym w Edge.
- Dowód negatywny: `git diff --stat` dla `panel/`, `progress/`, `cache-keeper/`, `mods/` i `core/` pusty.
- Mod próbny skasowany z `~/.claude/dev-mods/8d375972-…/`; lista pluginów i `settings.json` takie jak przed etapem.
- Pełny zestaw: 19 komend, 2292 testy zaliczone, 0 porażek. W skillu security-audit pominiętych sześć wzorców nazw testów.
  Strona i film pominięte (D-97). Subagenta oceny wpływu nie było, bo zakres i tak był pełny.
- Wzorzec klucza w zmianie nic nie zwraca, zależności bez zmian.
- Ryzyka: NW1 i UP1 zaktualizowane, oba zostają otwarte.

**Świadomie odłożone:**

- Do E2: sceny Komendy, Mapa i Pomoc, nagłówki Nunito, podgląd dokumentu w ramce Szlaku, wersja tekstowa w terminalu
  i na 2.1.295, jasny wygląd i stan pod kursorem w samej aplikacji.
- Nazw i ścieżek w rysowanej liście nie da się zaznaczyć, inaczej niż chciała sekcja 5 planu. Pełna ścieżka stanie zwykłym
  tekstem w otwartym dokumencie.
- Prompt E3 tego planu powstanie dopiero po E7 planu USPRAWNIENIA_PANELU.

**Do zrobienia przez człowieka:**

- Wybór odmiany. ROZSTRZYGNIĘTE 2026-12-23: „szlak”.
- Zgoda na skasowanie plików roboczych. ROZSTRZYGNIĘTE 2026-12-23: „Tak, zamknij E1”. Katalog
  `.claude/relai/work/NOWY_WYGLAD/E1/`: przed 5457 plików i 302 MB, po 0. Poza projektem `%TEMP%/relai-grafiki`: przed
  24 pliki i 18 MB, po 0. Oryginały czterech obrazów zostają w `~/.codex/generated_images/`, folderze Codeksa.

### 2026-12-24 — NOWY_WYGLAD E2: Szlak we wspólnym kodzie, trzy etapy naraz

Autor: RelAI (Opus 5.6) + Lukasz

**Zrobione:**

- Szlak w `core/panel/`: kafel, lista, nagłówek, karta, zakładki, siatka i światło pod kursorem (`trail.mjs`, `trailkit.mjs`), 48 ikon
  w trzech plikach, sześć scen (Teraz, Komendy, Koszty, Dokumenty, Mapa, Pomoc). Sceny Komend, Mapy i Pomocy powstały
  z gotowych kształtów, bez nowego arkusza z Codeksa.
- `panel/hooks/trail-draw.tsx`: te same części jako elementy panelu, z przyciskami i wersją słowną. Czekają na E5 i E6.
- Nagłówki, cyfry i etykiety rysowane literami Nunito. Kalam, Hanken i ich generatory skasowane; wspólny kod panelu
  zmalał z 631 991 do 535 366 bajtów.
- Dzisiejszy panel i kokpit dostały nowe ikony i nagłówki bez zmiany układu. Szerokość kolumny: 7,5 px zamiast 8,2 px.
- `DESIGN.md` 1.10, pułapka P-095 i dopiski do P-024, P-043 i P-086, lekcje L-0409, L-0410 i L-0411.
- Trzy etapy naraz (D-99): Aneks B tego planu, Aneks E planu USPRAWNIENIA_PANELU, prompty E3, E4 i E5 panelu.

**Zweryfikowane — jak dokładnie:**

- Pełny zestaw: 19 komend, 2362 testy, 0 porażek. Strona i film pominięte (D-97).
- 2.1.295: panel 454 z 459, mods 92 z 92, `relai-progress` 29 z 30, `relai-cache-keeper` 222 z 222; porażki te same co przed etapem.
- Aplikacja, prostokąty przez UI Automation: trzy strony próbnego panelu przy siedmiu szerokościach, 21 układów w ciemnym wyglądzie,
  0 usterek; w jasnym trzy strony przy własnej szerokości, 0 usterek. Dzisiejszy panel (Komendy, Koszty, Mapa, Pomoc)
  obejrzany na zrzutach w obu wyglądach.
- Najcięższe dane: test najpierw liczy pozycje, które program widzi; najcięższa zakładka ma 184 672 znaki i wagę 873, najcięższa
  scena około 100 tys. znaków. Kontrast słów co najmniej 4,5 : 1 w obu wyglądach, w stałym teście.
- Przy 31, 46 i 60 kolumnach pytanie i pierwszy przycisk mieszczą się w 480 px; kontrola z za wysoką sceną pada.
- Tester i recenzent (subagenty) oraz osobna ocena wpływu: istotne znaleziska poprawione, reszta w „Świadomie odłożone”.
- `sync-panel-core.js --check`: 46 plików zgodnych; `claude plugin validate` czterech modów przechodzi z ostrzeżeniami, bez błędów.
- Wzorzec klucza w zmianie nic nie zwraca, zależności bez zmian.
- Łukasz obejrzał nowe sceny i części w aplikacji: „przyjmuje”. O reakcji pod kursorem i jasnym wyglądzie: „kursor działa, jasny
  włączony”.
- Ryzyka: NW1 i UP1 zaktualizowane, zostają otwarte; doszło NW2.

**Świadomie odłożone:**

- Do E5 i E6 panelu: chorągiewka w liście zachodzi na długą ścieżkę przy małym udziale; napis „N z M” na Mapie znika przy
  420–430 px; przy ok. 254 px i sześciu zakładkach nazwy są ucięte („Dokum…”); odnoga ukrytego etapu nie ma znaku; „+N”
  z trzema cyframi wystaje o 1 px; bardzo długa wartość kosztu (41 znaków).
- Kontrast 3,87 : 1 barwy „źle” na otwartym bursztynowym wierszu pod kursorem: do E6.
- `site/narzedzia/makiety.mjs` podaje parametr `slurp()`, którego już nie ma: do E6 tego planu (strona).
- Nazwy starych pism zostają w `panel/hooks/redraw.test.ts`, bo to prawdziwe nazwy plików w danych testu, i w historycznych
  opisach próby E3 panelu.

**Do zrobienia przez człowieka:**

- Odbiór scen i części. ROZSTRZYGNIĘTE 2026-12-24: „przyjmuje”.
- Zgoda na commit bez wypychania i start trzech sesji. ROZSTRZYGNIĘTE 2026-12-24: „Tak, commit i start”.
- Zgoda na skasowanie plików roboczych. ROZSTRZYGNIĘTE 2026-12-24: „Tak, skasuj”. Katalog `.claude/relai/work/NOWY_WYGLAD/E2/`:
  przed 925 plików i 51 MB, po 0. Poza projektem: `%TEMP%/relai-grafiki` przed 44 pliki i 30 MB, po 0; próbny mod
  `relai-proba-e2` w `~/.claude/dev-mods/` przed 100 plików i 4 MB, po 0.
- Zgoda na scalenie trzech gałęzi, gdy etapy się skończą.

### 2026-12-24 — Panel: „Otwórz E… obok” otwierało etap na Sonnecie zamiast na modelu z planu

Autor: RelAI (Opus 5.6) + Lukasz

**Zrobione:**

- Łukasz zgłosił, że etap E2 planu PAMIETAJ (ExpensesManager) otworzył się przyciskiem z paska na Sonnet 5.6, choć plan mówi
  Opus 5.6. Na pytanie, czy poprawić od razu: „Popraw teraz”.
- Przyczyna: linia planu wymienia dwa modele („Opus 5.6, etapy mechaniczne Sonnet 5.6”), panel jej nie rozumiał i nie podawał
  modelu, a aplikacja brała wtedy model subagentów z ustawień użytkownika (P-096).
- Panel czyta teraz model z promptu etapu (`stageModel` w `core/panel/decisions.mjs`), potem z planu, a na końcu podaje model
  bieżącej sesji i mówi o tym na pasku. Z tego samego odczytu korzystają karta startu i przycisk „Zaczynamy”.

**Zweryfikowane — jak dokładnie:**

- Zapisy sesji PAMIETAJ E1 i E2 oraz ZYWY_FILC E8: start na `claude-sonnet-5-6`, potem ręczne przełączenie na Opus.
- Odczyt na 967 promptach etapów z projektów na tej maszynie: model znany przed poprawką przy 211, po niej przy 805. Pozostałe
  podają samą klasę („model najsilniejszy”), więc nowa sesja dostaje model bieżącej.
- Trzy nowe testy rdzenia padały na starym kodzie. Dalsze testy panelu: przycisk paska, karta, „Zaczynamy” i otwarcie linkiem.
- Recenzja (subagent): cztery znaleziska średnie, poprawione. Stara lista modeli nie cofa już sesji na starszy model; model mocniejszy
  niż bieżący aplikacja pomija, więc panel podaje własny i mówi o tym; zbędne ostrzeżenie zniknęło; link niczego nie obiecuje.
- Otwarcia sesji w żywej aplikacji po poprawce nikt jeszcze nie sprawdził: zainstalowany panel 0.26.1 ma tę usterkę do wydania 2.
- Panel: 469 z 469 na 2.1.355, 464 z 469 na 2.1.295 (te same pięć znanych porażek). Pełny zestaw razem ze scalonym E3: 19 komend, 2384
  testy, 0 porażek. Wcześniejsze przekroczenia czasu to obciążenie: kod sprzed zmiany i po niej miał na tych testach podobne czasy.

### 2026-12-24 — NOWY_WYGLAD E3: plany HTML i pakiet przekazania w stylu Szlaku

Autor: RelAI (Opus 5.6) + Lukasz

**Zrobione:**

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

- Scalone z `main` jako `7288df8`, bez konfliktów, razem z łatką etapu: kopia `/relai-handover` dla Codeksa,
  `core/templates/README.md` i 9 testów buildera.
- Raporty testera i recenzenta w całości: [WPIS_ETAP_3.md](plany/NOWY_WYGLAD/WPIS_ETAP_3.md).

**Zweryfikowane — jak dokładnie:**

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

**Świadomie odłożone:**

- Stare pliki pisma w `.claude/relai/templates/HTML_PLAN/fonty/` projektów. Hook tylko dokłada pliki, więc sześć plików Kalam
  i Hanken zostaje tam po aktualizacji. Nic nie psują; instrukcja każe brać z `fonty/` tylko `nunito*`. Sprzątanie cache'u to
  temat planu LEKKA_INSTALACJA (E2).
- Tabela ryzyk z długimi nazwami planów bez spacji przesuwa się w bok przy 768 i 1080 px (sama tabela, nie strona). Łamanie
  słów w wąskich kolumnach dawało gorszy wynik.
- Drobny opis w diagramie ma 10,4 px przy 768 px; na telefonie i na szerokim ekranie jest większy.
- Szkice w planie USPRAWNIENIA_PANELU gubią fokus po kliknięciu, a symulator planu LEKKA_INSTALACJA pokazuje „NaN” przy 1e308.
  To treść i skrypty starych planów, przeniesione dosłownie; nowe komponenty tego nie mają.

**Do zrobienia przez człowieka:**

- Odbiór wyglądu na próbnym planie. ROZSTRZYGNIĘTE 2026-12-24: „Scal E3” na pytanie „Scalić E3 z tym wyglądem planów na main?”.
- Zgoda na skasowanie katalogu roboczego E3: 849 plików i 184 MB w folderze gałęzi. OTWARTE.

### 2026-12-24 — NOWY_WYGLAD E4: siedem modów w Szlaku

Autor: RelAI (Opus 5.6) + Lukasz

**Zrobione:**

- Panele siedmiu modów rysują się częściami Szlaku: `relai-progress` (agenci), `relai-mods` (kokpit), `relai-effort`,
  `relai-input-router`, `relai-model-router` (dwa: wybory i modele załogi), `relai-browser`, `relai-research`.
- W agentach i w kokpicie stary widok zostaje dla VS Code, terminala i starszej aplikacji. Pięć małych modów ma jedną
  definicję panelu na wszystkie powierzchnie: gdzie nie ma rysunku, te same części mówią słowami. Kolejność słów i nagłówki
  w terminalu i VS Code trochę się tam zmieniły, dane i przyciski nie.
- Wspólne pliki, takie same w każdym modzie i pilnowane testem: `trail-draw.tsx`, `bar-draw.tsx`, `drawn-fixture.ts` (kopie
  z panelu), `trail-how.ts` (szerokość, wersja, budżet), `trail-rows.tsx` (lista z kilkoma przyciskami w wierszu),
  `trail-fixture.ts` (ławka testowa).
- Ciężkie listy schodzą stopniami. Małe panele: najpierw znika światło pod kursorem, potem rysunki starszych wierszy, na końcu
  wszystkie; nic z treści nie ginie. Agenci: mniej postaci, potem sześciu na grupę z licznikiem „jeszcze N starszych”, na
  końcu stary widok. Kokpit: ponad 30 pozycji dzieli się na strony z przyciskami „Poprzednie” i „Następne”.
- Dwie poprawki po recenzji: wiersz kokpitu mówi „przełączam…”, dopóki CLI pracuje, a karta decyzji pokazuje, co się zmieni,
  nad przyciskami „Tak” i „Nie”.

- Scalone z `main` jako `57238d1`, bez konfliktów. Lista do obejrzenia w aplikacji i zmiany do `DESIGN.md`:
  [WPIS_ETAP_4.md](plany/NOWY_WYGLAD/WPIS_ETAP_4.md).

**Zweryfikowane — jak dokładnie:**

- Mody na 2.1.355, przed etapem → po etapie, 0 porażek: progress 30 → 43, mods 92 → 112, effort 83 → 89, input-router 93 → 101,
  model-router 104 → 111, browser 33 → 39, research 67 → 71. Test na mod porównuje listę przycisków i dane na trzech
  powierzchniach: aplikacja, VS Code i terminal.
- Po scaleniu z `main`: 19 komend, 2459 testów. Jeden test mapy w Mod panel przekroczył limit 5 s pod obciążeniem; Mod panel puszczony
  sam: 469 z 469. To ten sam test, który padał tak wcześniej: przy spokojnym komputerze trwa 3 s, więc zapas jest mały.
- Pełny zestaw jednostkowy na gałęzi: 19 komend, 2437 testów. W przebiegu po trzy komendy naraz trzy testy Mod panel przekroczyły limit
  5 s; Mod panel puszczony sam: 459 z 459. Panelu etap nie zmienił. Strona i film pominięte (D-97).
- 2.1.295, po bieżącej wersji: mods 112 z 112, effort 89 z 89, input-router 101 z 101, model-router 111 z 111, progress 42 z 43
  (porażka „the bars of RelAI stand plan, agents, cache” sprzed etapu). browser 29 z 39 i research 39 z 71: oba mody nie ładują się
  tam w całości, tak samo jak przed etapem, więc padają też ich nowe testy (6 i 4). Innej przyczyny w tych porażkach nie ma.
- Szerokości 31, 46, 60 i 94 kolumny: test liczy najmniejszą szerokość drzewa w każdym stanie panelu, nic nie wychodzi za krawędź;
  model szerokości ma kontrolę pozytywną. Podgląd w Edge bez okna, ciemny i jasny, dla wszystkich ośmiu paneli.
- Najcięższe dane: 50 agentów z krokami 247 023 znaki i waga 985; kokpit ze 135 wierszami, 28 przekazań z jednym otwartym,
  28 wyborów modelu, 12 zadań załogi i 50 obrazów mieszczą się w 280 000 znaków i wadze 1200. Największy rysunek ma około
  15,6 tys. znaków. Test najpierw liczy pozycje, które program widzi.
- Kontrast: panele biorą wyłącznie odcienie słów Szlaku, a te mają co najmniej 4,5 : 1 w stałym teście rdzenia
  (`core/panel/tests/trail.test.js`).
- `sync-panel-core.js --check`: 46 plików zgodnych; `claude plugin validate` siedmiu modów: kod 0, bez błędów, ostrzeżenia
  jak przed etapem.
- `git diff --stat main...HEAD` nie pokazuje `panel/` ani `cache-keeper/`. W routerach diff rusza rysowanie, importy, odczyt wersji
  silnika w `session.start`, podział `summaryOf`/`figuresOf` i dwie nieużywane już stałe; sędzia, progi, trasy i zapisy bez zmian
  (sprawdził też recenzent).
- Wzorzec klucza w pełnym diffie nic nie zwraca, zależności bez zmian. Nazwy zadań, plików i komend idą do rysunku jako kształty
  liter, nigdy jako znaczniki; znak spoza kroju przenosi wiersz do słów.

**Ocena wpływu, tester i recenzent (trzy osobne subagenty):**

- Ocena wpływu przed testami: `core/panel/tests/sync.test.js` wymagał, żeby progress i mods nie miały ikon. Test opisywał stan
  sprzed etapu, dostał nową listę. Sprawdzenie surowych kolorów w kartach agentów objęło teraz trzy powierzchnie zamiast jednej.
- Recenzent: 0 krytycznych, 1 wysokie, 1 średnie, 8 niskich. Poprawione: brak znaku trwającej zmiany w wierszu kokpitu (wysokie),
  przyciski decyzji nad faktami (średnie), ucinany dopisek „named by the caller”, ucinana „suma częściowa”, komenda Bash
  powtórzona w wersji słownej, niejasny komentarz. Zostaje: patrz „Świadomie odłożone”.
- Tester: 27 nowych testów i 62 podłożone wady. 22 z nich nie łapał wcześniej żaden test (np. zaznaczony zły filtr, „Copy path”
  ze złą ścieżką, „Wróć” wyłączający mod); teraz łapie je dopisany test. Niezłapana zostaje jedna: odwrócony kierunek układu karty
  decyzji, bo test widzi kolejność elementów, nie ułożenie. Wady w granicach kryteriów: brak.

**Świadomie odłożone:**

- Napis „Ramka: rysunek” w panelu agentów: w Szlaku „rysunek” oznacza drogę bez ramki. Napis i działanie są z dawnego panelu;
  zmiana słowa to decyzja Łukasza.
- Agent od jedenastego w panelu miał w zwiniętej karcie trzy ostatnie kroki (dawny panel przechodził tam na karty słowne).
  Szlak pokazuje je po rozwinięciu, tak samo dla wszystkich agentów.
- Podział stron kokpitu po równo między grupy: przy jednej długiej grupie stron jest więcej, niż musi.
- Poniżej około 30 kolumn przycisk może wyjść za krawędź, bo pojedynczy rysunek się nie zawija (effort od 30 kolumn w dół,
  model-router od 22). Kryterium etapu zaczyna się od 31.
- Funkcje dłuższe niż 50 linii (`trailAgents`, `trailRows`, `drawPane` w input-router, `drawChoices`): to jeden układ czytany
  od góry do dołu, podział nic by nie uprościł.
- Kokpit słowny z około 130 wierszami w VS Code i w 2.1.295 może przekraczać wagę 1200. Tak było przed etapem.
- browser i research nie ładują się w 2.1.295 (silnik nie zna zdarzenia `agent.report`), więc ich nowych testów tam nie ma jak
  sprawdzić. Stan sprzed etapu.
- Każdy mod niesie własną kopię ikon. Źródła urosły (bajty w gicie, z testami): progress 535 537 → 866 472, mods 245 878 →
  604 166, effort 132 032 → 498 632, input-router 277 133 → 658 456, model-router 281 740 → 662 843, browser 88 527 → 453 420,
  research 107 177 → 295 432. Podział pliku ikon panelu według użycia zmniejszyłby to najbardziej; to zmiana we wspólnym kodzie.

**Do zrobienia przez człowieka:**

- Obejrzenie ośmiu paneli w aplikacji i odbiór. OTWARTE.
- Słowo na przełączniku ramki w panelu agentów. OTWARTE.
- Zgoda na scalenie gałęzi. ROZSTRZYGNIĘTE 2026-12-24: „Scal E4”.
- Zgoda na skasowanie katalogu roboczego E4: 201 plików i 26 MB w folderze gałęzi. OTWARTE.

### 2026-12-24 — USPRAWNIENIA_PANELU E5: „Teraz” na wejściu, komendy w kaflach

Autor: RelAI (Opus 5.6) + Lukasz

**Zrobione:**

- Panel otwiera się na nowej zakładce „Teraz”: scena drogi, karta etapu z punktami weryfikacji i jednym głównym przyciskiem,
  kafle kosztu, najbliższego limitu, zmienionych dokumentów i postępu planu. Każdy kafel prowadzi do swojej zakładki.
- Projekt bez planu ma pole „Co ma powstać” i „Przygotuj plan…”. Zdanie idzie do czatu dopiero po „Tak”, jako tekst w jednej linii.
- Scena pokazuje, kto teraz pracuje: Claude i agenci tej sesji. Agent zatrzymany z zewnątrz znika z niej po 20 minutach.
- Komendy: scena, trzy polecane, trzy grupy i mody jako kafle klikane w całości. Otwarta jest jedna grupa naraz, bo wszystkie
  razem przekroczyłyby budżet rysunku. Formularz stoi nad kaflami, także gdy otworzyła go Pomoc.
- Brakujący mod otwiera się na linię instalacji z „Kopiuj polecenie” i zdaniem, co zrobić potem.
- Formularz strażnika cache mówi po polsku, co zmienia, i pokazuje obecną wartość przy polu. Wartości komendy bez zmian.
- Pasek zakładek z ikonami, klawisze 1–7. Poniżej około 55 kolumn dwa rzędy z pełnymi słowami, więc żadne się nie ucina.
- W wąskim panelu karta pytająca pokazuje nad „Tak” ostrzeżenia i początek tekstu, który pójdzie do czatu (do 110 znaków,
  z dopiskiem „całość pod przyciskami”), a szczegóły i pełny tekst pod przyciskami. Karty zapisujące na dysku mają wszystkie
  fakty nad przyciskami.
- Gdy zakładka Komend jest pełna, scena oddaje kolejne półki, zaczynając od modów, i zostaje na miejscu. Układ nie skacze po
  otwarciu grupy „Mody” ani formularza.

- Scalone z `main` jako `18af2aa`. Jeden konflikt, w `core/panel/tests/sync.test.js` (lista ikon na mod); `drawn-fixture.ts` skopiowany do
  siedmiu modów. Lista do obejrzenia i zmiany do `DESIGN.md`: [WPIS_ETAP_5.md](plany/USPRAWNIENIA_PANELU/WPIS_ETAP_5.md).
- Łukasz zlecił E6 i E7 pod swoją nieobecność, bez wydania (D-100, Aneks F). `PROMPT_ETAP_6.md` dzieli E6 na trzy części.

**Zweryfikowane — jak dokładnie:**

- Po scaleniu z `main`, razem z poprawką modelu etapu: 19 komend, 2558 testów, 0 porażek; Mod panel 568 z 568 na 2.1.355 i 563 z 568 na 2.1.295
  (pięć znanych porażek).

- Mod panel: 558/558 na 2.1.355. Na 2.1.295 553 z 558; pada pięć znanych testów: trzy „the band order”,
  „the plan bar, calm” i „the bar in the tool's own colors”.
- Pełny zestaw jednostkowy zamknięcia, bez Strony i Filmu (D-97): 19 komend, 2461 testów, 0 porażek; w tym Panel rdzenia 360/360,
  Spójność adapterów 2/2.
- Kopie rdzenia zgodne (46 plików), `plugin validate panel` przechodzi z ostrzeżeniami. Uwagi typów w kodzie moda są te same co
  przed etapem, żadnej nowej.
- Podgląd prawdziwych drzew obu zakładek w Edge bez okna: sześć stanów (Teraz, pytanie, bez planu, Komendy, formularz, brak moda)
  przy 31, 38, 46, 60, 75 i 94 kolumnach, w ciemnym i jasnym wyglądzie. Znalezione i poprawione: ucięty nagłówek „Porządek
  i bezpieczeństwo” i ucięte zdanie o planie przy 31 kolumnach.
- Kontrast słów narysowanych w tych drzewach: 377 rysunków, 3344 pary barwy z podłożem, 0 poniżej 4,5 : 1.
- Przy 31 kolumnach ze sceną „Tak” i „Wróć do etapu…” kończą się powyżej 480 px (model układu w teście); kontrola z za wysoką
  sceną pada.
- Najcięższe dane: 40 etapów, 60 punktów, 24 agentów i 14 planów do wyboru; każda grupa komend z otwartym formularzem i czekającą
  kartą. Test najpierw liczy, co program widzi, potem sprawdza trzy granice.
- Czas rysowania zakładki przy 94 kolumnach: „Teraz” 22 ms, Komendy 18 ms, pozostałe 11–15 ms.
- Ocena wpływu (osobny subagent, przed testami): dwie sprawy średnie, obie poprawione. Agenci zatrzymani z zewnątrz zostawali
  na scenie, a z zakładki za ciężkiej po `/relai-clean` nie było wyjścia.
- Recenzent (osobny subagent, tylko odczyt): WARN, 0 wysokich, 1 średnia, 8 niskich. Średnia: w wąskim panelu tekst idący do czatu
  stał pod „Tak”; poprawiona. Z niskich dwie zostają (niżej), reszta poprawiona.
- Tester (osobny subagent): 35 podłożonych defektów, 18 złapały testy autora, 16 z pozostałych łapią testy testera, dziś w zestawie.
  Ostatni (przewinięcie do formularza) da się sprawdzić tylko na żywo. Znalazł 3 usterki wysokie: Pomoc bez ikon, lista
  `/relai-clean` niedziałająca od 18 grup i testy, które nie zauważyłyby wyłączonego rysunku. Wszystkie poprawione. Z pięciu
  średnich poprawione też wszystkie: „Tak” na karcie nowego planu poza ekranem, odnoga podpisana jak plan, limit po godzinie
  odnowienia, scena Komend znikająca po otwarciu „Modów” i za słaby test wagi.
- Dowód, że nowe testy pilnują: wyłączony rysunek pada w 8 testach, a Komendy bez oddawania półek w teście sceny (z podłożonym defektem pada).
- Wzorzec klucza w zmianie nic nie zwraca, zależności bez zmian.

**Świadomie odłożone:**

- „Z tego na ten etap” i liczba zmienionych dokumentów odświeżają się po turze, koszt sesji na bieżąco. Odświeżanie w trakcie
  tury pytałoby gita po każdym kroku.
- Bardzo wolny git (sekundy) opóźni otwarcie „Teraz”, tak jak dziś Dokumenty. Limit 8 s chroni panel przed zniknięciem.
- Po otwarciu listy planów przy bardzo wielu planach do wyboru (tester: 30, przy 20 jeszcze nie) „Teraz” pokazuje „za dużo
  sekcji” z przyciskiem zwinięcia. Panel nie znika, więc zostaje.
- Przewinięcie panelu do formularza po kliknięciu kafla nie ma testu: zestaw testowy nie widzi `ui.scroll`. Do obejrzenia
  w aplikacji.
- Dymki z treścią poszczególnych punktów etapu zniknęły razem ze starym paskiem. Karta pokazuje kółka i nazwę bieżącego albo
  następnego punktu.
- Sesja, która wybrała inny niż aktywny plan, nie dostaje na „Teraz” przycisku startu; zdanie obok mówi dlaczego (tak było dotąd).
- Świnka na zakładce „Oszczędności” dotyka nóżkami napisu. Rysuje to `trail-draw.tsx`, wspólny z siedmioma modami, więc bez zmiany.
- Zastane, poza zakresem: wysłanie z karty nie sprawdza, czy silnik odrzucił tekst (`drop`, P-090).
- Opisy panelu w `docs/KOMENDY.md`, `README.md` i manifestach mówią jeszcze o „Teraz” jako pasku: do wydania 2 (E6).

**Do zrobienia przez człowieka:**

- Obejrzeć obie zakładki w aplikacji. OTWARTE.
- Zgoda na skasowanie katalogu roboczego E5: około 420 plików i 41 MB w folderze gałęzi. OTWARTE.
