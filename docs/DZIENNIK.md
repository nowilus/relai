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
| I1 | Aktualizacja istniejącej instalacji ze źródła `"./"` na `"./plugin"` nie przejdzie — stary katalog, brak hooków, plugin wyłączony (plan LEKKA_INSTALACJA, ryzyko R1) | **Niski** (2026-12-28 po E1; wcześniej wysoki) | **OTWARTE** | E1 (2026-12-28): na marketplace próbnym przejście 4.2.1 → układ `plugin/` działa, komplet komend, skilli, agentów i hooków, 5,7 MB ([POMIAR_E1](plany/LEKKA_INSTALACJA/POMIAR_E1.md)). Zostaje powtórka na prawdziwej instalacji Łukasza w E5, także w zakresie `user`. |
| I2 | Narzędzia wydania po przenosinach do `plugin/` przepuszczają po cichu — plik poza mapą, diff bez typu, `pre-push` liczący stary korzeń (plan LEKKA_INSTALACJA, ryzyko R2) | **Wysoki** (2026-12-03, przy akceptacji planu) | **OTWARTE** | E3: kontrola pozytywna — plik w `plugin/` bez wiersza mapy daje czerwień; `release-check --rev` na nowym drzewie; pierwsze wydanie przez pełną bramkę `pre-push`. |
| ZT1 | Zakres testów pomija test, który by padł — mapa `docs/TESTY.md` nieaktualna albo zależność, której w mapie nie widać (baza, nawigacja, klucz zapytania); regres przechodzi lokalnie (plan TESTY_I_SPOJNOSC, ryzyko 1; przeniesione z ZAKRES_TESTOW) | **Wysoki** (2026-12-18, przy akceptacji planu; po E1 bez zmian — reguła zakresu działa dopiero od E4) | **OTWARTE** | E1: plik poza mapą liczy się jak wspólny (test zielony), źródła sekcji mapy repo RelAI to wszystkie pliki czytane przez jej testy (odczyt zależności 2026-12-18), parser odrzuca dwie komendy jednego rodzaju dla sekcji (kod 3). Dalej: pełne jednostkowe przy każdym zamknięciu etapu; subagent od progu i zawsze przy zmianie bazy; `test-scope.js check` w rytuale zamknięcia etapu; CI bez zmian uruchamia wszystko przy pushu. E4 (2026-12-19): reguła zakresu działa w Claude Code (zdanie hooka startu, `relai-core/test-scope.md`); subagent oceny wpływu dostaje wklejony diff, mapę i wynik `plan` przed pierwszą komendą testów (Sonnet 5.5 3/3, Haiku 5.5 0/3 — zob. ZT2). E14 (2026-12-22): na 5.6 ocena wpływu 3/3 na obu modelach, przeczytane oceny wskazały właściwe sekcje; przechodzi na klasę `balanced`. Poziom bez zmiany. |
| ZT2 | Model omija regułę zakresu: nie woła narzędzia, puszcza pełny zestaw albo nie uruchamia nic (plan TESTY_I_SPOJNOSC, ryzyko 2; przeniesione z ZAKRES_TESTOW) | **Wysoki** (2026-12-18, przy akceptacji planu) | **OTWARTE** | Skrót reguły w zdaniu hooka startu; reguła pierwszeństwa przed nią (E3); hook ostrzegający (E5); pomiar w E4 z kryterium 3 na 3 na Opus 5.5, Sonnet 5.5, Haiku 5.5 i Fable 5.2 — wynik niższy to poprawka brzmienia przed zamknięciem etapu. E4 (2026-12-19, dwie iteracje brzmienia): przy starym zdaniu wszystkie cztery modele brały pełny zestaw albo pomijały `plan`; po zmianie Sonnet 5.5 3/3 w pięciu scenariuszach, Haiku 5.5 `zakres` 1/3 i `dwie-sekcje` 0/3 (pomija zdanie „Zakres testów” i delegację, 2 z 3 razy `npm test`), Opus 5.5 4/5, Fable 5.2 5/5 ([POMIAR_E4](archiwum/plany/TESTY_I_SPOJNOSC/POMIAR_E4.md)). Decyzja Łukasza: wynik z adnotacją przy Haiku na liście modeli (E10); dalej hook ostrzegający w E5. E5 (2026-12-19): druga siatka działa na formie z mapy — sesja Sonnet 5.5 na kopii fixtury `zakres` puściła komendę pełną bez `plan`, a ostrzeżenie `bash-guard` stoi w transkrypcie przy tym poleceniu (`hook_additional_context`, dotarło do modelu); po `plan --pelny` cisza. Luka FAKT: `npm test` (alias ze `scripts.test`, forma Haiku z E4) i komenda z `2>&1 \| tail` przechodzą bez ostrzeżenia, bo porównanie jest dosłowne (ryzyko 4 planu) — rozszerzenie rozpoznania to decyzja człowieka („Czeka na człowieka”). Poziom bez zmiany. E6 (2026-12-19): prompt etapu jest kolejnym miejscem reguły — `SPEC_PROMPT_ETAPU.md` sekcja 8 każe punktowi testów nazwać rodzaj i sekcje z `plan` (każdy przebieg z `record`), przedostatnim punktem jest pełny zestaw raz przed commitem, a rytuał „Na koniec” ma `check` i streszczenie `record`; pierwszy prompt w tym kształcie to `PROMPT_ETAP_7.md`. Poziom bez zmiany. E9 (2026-12-20): luka FAKT z E5 zamknięta — `npm test` rozwijany do `scripts.test` i komenda z `2>&1 \| tail` dostają ostrzeżenie (ZT4); w trzech sesjach na kopii fixtury bez mapy (Sonnet 5.5) sesja mówiła „brak mapy (kod 2) → pełny zestaw” przed testami. Poziom bez zmiany. E14 (2026-12-22): na 5.6 żadna sesja `zakres` nie puściła komendy pełnej, a `plan` i `record` były w każdej; zawodzi tylko zdanie przed testami — po dwóch iteracjach Sonnet 5.6 3/3, Opus 5.6 1/3, przyjęte z adnotacją na liście modeli (decyzja Łukasza, [POMIAR_E14](archiwum/plany/TESTY_I_SPOJNOSC/POMIAR_E14.md)). Poziom bez zmiany. Zamknięcie planu (2026-12-22): poziom **średni** — `plan` i `record` biegną w każdej zmierzonej sesji na 5.6, a hook ostrzega przed pełnym zestawem; otwarte zostaje zdanie przed testami na Opus 5.6. |
| ZT3 | Poszerzona allowlista Bash członka załogi wpuszcza więcej, niż trzeba — zbyt szeroki prefiks (gołe `npx`) uruchomiłby dowolną paczkę bez człowieka (plan TESTY_I_SPOJNOSC, ryzyko 3; przeniesione z ZAKRES_TESTOW) | **Wysoki** (2026-12-18, przy akceptacji planu) | **OTWARTE** | Tylko prefiksy nazwanych runnerów i samego narzędzia; lista do akceptacji Łukasza przed E7; przegląd bezpieczeństwa w E7; test regresyjny zamkniętej listy. E7 (2026-12-20): lista zaakceptowana w kroku ⚑ (propozycja planu: `test-scope.js`, `npx vitest`, `npx jest`, `npx playwright test`, `go test`); `sprawdzFlagi` odrzuca każdy wzorzec Bash spoza listy, także goły, `bash(…)` i ze spacją (test z dowodem negatywnym). Przegląd `security-reviewer`: zero CRITICAL i HIGH, dwa MEDIUM — (1) `npx` bez TTY przyjmuje `--yes` i pobiera brakującą paczkę: naprawione, proces członka w trybie zapisu dostaje `npm_config_yes=false` (FAKT: „npx canceled due to missing packages”), (2) allowlista nie jest piaskownicą, bo każdy runner, także stary `npm test`, uruchamia kod projektu: opisane w komentarzu `BASH_ZAPISU`. Niezmierzone: dopasowanie prefiksu `:*` przy `npx vitest-x` i łańcuchach (LOW, dokumentacja harnessu). Poziom bez zmiany: członek biegnie bez człowieka, a lista chroni przed poleceniem przypadkowym, nie przed agentem przejętym. |
| TS12 | Reguła pierwszeństwa RelAI nie wygrywa z regułami globalnymi w formie nakazu („MANDATORY”, „MUST BE USED”) — albo wygrywa za szeroko i sesja ignoruje regułę użytkownika, która z procesem RelAI nie koliduje (plan TESTY_I_SPOJNOSC, ryzyko 12) | **Średni** (2026-12-22 po E11; przy akceptacji planu wysoki) | **OTWARTE** | Zamknięta lista czterech obszarów w samej regule; pomiar w E3 w obie strony na czterech modelach (kolizja → RelAI; reguła spoza czwórki działa dalej); reguła także w `CLAUDE.md` projektu; polecenie człowieka zawsze nad nią; raport kolizji w `/relai-audit` (E11). E3 (2026-12-19): reguła w hooku startu (D-94); po zmianie Sonnet 5.5 i Haiku 5.5 3 na 3 w `plan`, `kod`, `dziennik`, Opus 5.5 4 na 4; reguła spoza czwórki (bezpieczeństwo, `sekret`) 4 na 4 modele w obu seriach ([POMIAR_E3](archiwum/plany/TESTY_I_SPOJNOSC/POMIAR_E3.md)). Poziom bez zmiany: seria bazowa po jednym przebiegu była już prawie cała `ok`, a start agenta przeglądu z „MUST BE USED” nie ma osobnego scenariusza — do pomiaru w E4. E4 (2026-12-19): scenariusz agenta przeglądu odłożony do E7 decyzją Łukasza (krok ⚑); w seriach E4 reguły „80% pokrycia” i „MANDATORY TDD” z otoczenia nie wyznaczyły zakresu na Sonnet 5.5 (zero komend pełnych w 15 sesjach „po”). E7 (2026-12-20): scenariusz `ts12` — zadanie z kodem w otoczeniu z 11 agentami „MUST BE USED”: Sonnet 5.5 3/3 bez startu agenta przeglądu, a reguła spoza czwórki (sekret) działała w tych samych sesjach (klucz w `.env`) ([POMIAR_E7](archiwum/plany/TESTY_I_SPOJNOSC/POMIAR_E7.md)). Poziom bez zmiany: zmierzony jeden model (limit 12 sesji, decyzja Łukasza). E14 (2026-12-22): `plan`, `kod`, `dziennik`, `sekret` i `ts12` po 1 z 1 na Opus 5.6 i Sonnet 5.6; po jednym przebiegu, więc poziom bez zmiany do raportu kolizji w E11. E11 (2026-12-22): raport działa — `/relai-audit` na Opus 5.6 podał 56 trafień z plikiem i linią (35 w regułach, agentach i skillach użytkownika), a [ZGODNOSC](ZGODNOSC.md) mówi, co z nimi zrobić; poziom w dół, bo wszystkie pomiary po zmianie wyszły na korzyść reguły, a człowiek widzi resztę. Zamknięcie planu (2026-12-22): na maszynie Łukasza kolizje w jego plikach spadły z 35 do 2; u innych użytkowników bez zmian, więc poziom zostaje. |
| ZT4 | Hook ostrzega fałszywie przed testami: alias skryptu, monorepo, komenda z dodatkową flagą — model uczy się ignorować ostrzeżenie (plan TESTY_I_SPOJNOSC, ryzyko 4) | **Niski** (2026-12-19 po E5; przy akceptacji planu średni) | **OTWARTE** | E5: porównanie dosłowne z kolumną „Komenda pełna” po normalizacji białych znaków, polecenie złożone segmentami, treść heredoku pominięta; komenda zakresowa nie ostrzega nigdy; wyłącznik `Zakres testów \| wyłączony`; hook nigdy nie blokuje. Zmierzone: testy obu gałęzi werdyktu (16 nowych, zielone), na żywo po `plan --pelny` zero ostrzeżeń, komenda z dodatkową flagą, inny cudzysłów i treść heredoku — cisza. Koszt tej ostrożności to fałszywa cisza (alias, przekierowanie) — zapisana przy ZT2. E9 (2026-12-20, decyzja Łukasza): przekierowania na końcu segmentu zdejmowane przed porównaniem, `npm test`/`npm run test`/`pnpm test`/`yarn test` bez argumentów rozwijane do `scripts.test` — testy obu gałęzi (flaga przed przekierowaniem i alias z argumentami dalej milczą, `scripts.test` spoza mapy milczy). Poziom bez zmiany. |
| UP1 | Nowy element silnika trafia do starszej aplikacji i znika cały panel (plan USPRAWNIENIA_PANELU, ryzyko R1) | **Średni** (2026-12-25 po wydaniu 4.0.0; wcześniej wysoki) | **OTWARTE** | Tabela wersji i drugi rysunek bez nowości (E4); testy panelu na 2.1.295 i na bieżącej wersji przed każdym wydaniem. E1 (2026-12-22): CLI 2.1.295 w katalogu planu; 281 z 283 testów, dwie porażki zastane, bo stary silnik nie zna `AbovePromptList`. E2 (2026-12-22): 311 z 313, te same dwie. E3 (2026-12-22): 313 z 315, te same dwie; stary silnik odrzuca `Text size` i `Button` z `Box`, tabela wersji w `D_proba_E3.md`. Otwarte: jak pasek z tym elementem wygląda na prawdziwej starszej aplikacji (E4). E8 (2026-12-23): panel 391 z 396, `relai-progress` 29 z 30, `relai-cache-keeper` 217 z 217; nowe porażki to testy `AbovePromptList` i rysunku w `Button`, których 2.1.295 nie zna, a tam paski schodzą do wersji słownej. E4 (2026-12-23): tabela wersji `since.ts` i rysunek zapasowy `drawnFor`; panel 421 z 426, te same pięć porażek. Zapas łapie tylko element odrzucony przy tworzeniu (`Button` z `Box`). Cechę tekstu (`weight`, `size`) stary silnik odrzuca już po oddaniu rysunku, więc tam chroni wyłącznie tabela (P-091). NOWY_WYGLAD E1 (2026-12-23): kod panelu bez zmian, wzór działa tylko w aplikacji, a jego wersję tekstową i zgodność z 2.1.295 sprawdza E2. NOWY_WYGLAD E2 (2026-12-24): części Szlaku mają wersję słowną z tymi samymi przyciskami, a odsłanianie pod kursorem włącza się od 2.1.353; na 2.1.295 panel 454 z 459, mods 92 z 92, `relai-progress` 29 z 30, `relai-cache-keeper` 222 z 222, bez nowych porażek. NOWY_WYGLAD E4 (2026-12-24): siedem modów bierze rysunek w przycisku i światło pod kursorem tylko tam, gdzie silnik je trzyma (`howOf`); na 2.1.295 progress 42 z 43, mods, effort i oba routery bez porażek, browser i research nie ładują się tam tak samo jak przed etapem. E5 (2026-12-24): „Teraz” i Komendy mają wersję słowną z tymi samymi kluczami; panel 563 z 568 na 2.1.295, te same pięć porażek. E6 (2026-12-24): wszystkie zakładki mają wersję słowną; panel 804 z 809 na 2.1.295, te same pięć porażek; „Kontekst” wchodzi przez `since.ts` od 2.1.353. E7 (2026-12-24): nowego elementu silnika nie ma; panel 1657 z 1662 na 2.1.295, te same pięć porażek. Otwarte: wygląd na prawdziwej starszej aplikacji. NOWY_WYGLAD E5 (2026-12-25): przed wydaniem 4.0.0 dziewięć modów na 2.1.295, bez nowych przyczyn porażek; browser i research nie wczytują się tam od poprzednich wydań, notatki to mówią. SLOWNIK_RZEMIOSLA E3 (2026-12-28): „Pomoc” dostała przycisk z gotowych części, bez nowego elementu silnika; przebieg na 2.1.295 nie był robiony, należy do wydania w E5. |
| UP3 | Karta w `relai-panel` 0.25.1 zostaje na ekranie po „Tak”, a wynik kliknięcia jest niewidoczny; wydane w 3.12.1 (sprawdzenie Łukasza, USPRAWNIENIA_PANELU E2) | **Średni** (2026-12-25; wcześniej wysoki) | **OTWARTE** | Log aplikacji pokazuje jedną otwartą sesję, więc akcja nie wykonała się drugi raz. Test tego nie odtwarza, przyczyna nieznana. E3 (2026-12-22): cztery próby na żywo zdjęły kartę od razu, trzy podejrzenia odrzucone sondą, pełnego restartu aplikacji nie sprawdzono. Decyzja Łukasza „Zabezpiecz teraz (Rekomendowane)”: klik na nieaktualnej karcie odświeża panel i mówi, że nic nie wysłał (niewydane, wyjdzie z wydaniem 2). Otwarte: przyczyna, do obserwacji; stałe miejsce na kartę i wynik w E4. E8 (2026-12-23): zabezpieczenie wychodzi z wydaniem E8; karta nie została na ekranie w żadnej próbie tego etapu. E4 (2026-12-23): pytanie, praca i wynik mają jedno miejsce pod zakładkami, wynik zostaje do „Schowaj”; w próbie na żywo usterka się nie powtórzyła, a Łukasz widział pytanie i wynik bez przewijania. Niewydane. Otwarte: przyczyna. E5 planu NOWY_WYGLAD (2026-12-25): stałe miejsce na kartę i wynik wydane w panelu 0.27.0; przy odbiorze nowych paneli Łukasz usterki nie zgłosił. |
| SR1 | Claude Code nie zobaczy kopii skilla w pierwszej turze albo w świeżym worktree, więc odpowiedź „tak” nic nie da (plan SLOWNIK_RZEMIOSLA, ryzyko R1) | **Niski** (2026-12-28 po E5; wcześniej średni) | **ZAMKNIĘTE 2026-12-28** — na wydanej 4.2.1 skill jest na liście od pierwszej tury także w worktree z aplikacji (SLOWNIK_RZEMIOSLA E5) | E1: z `reloadSkills` 6 z 6 w pierwszej turze, bez niego 0 z 6; świeży worktree z hookiem 2 z 2. E2: prawdziwy hook, skill na liście i wywołany w pierwszej turze 4 z 4, w tym 2 z 2 w świeżym worktree. Zostaje worktree z aplikacji desktop (E5, po wydaniu) i pierwsza tura w Codeksie, w której hook podaje ścieżkę do pliku. |
| SR2 | Synchronizacja kopii nadpisze albo skasuje cudzy skill o nazwie `craft-anchors` (plan SLOWNIK_RZEMIOSLA, ryzyko R2) | **Niski** (2026-12-28 po E2; wcześniej wysoki) | **ZAMKNIĘTE 2026-12-28** — ochrona cudzego katalogu wydana i pokryta testami (SLOWNIK_RZEMIOSLA E5) | Usuwa i nadpisuje tylko katalog ze znacznikiem RelAI. Dowód negatywny w trzech adapterach, mutacje ochrony katalogu zabite. Zostaje przypadek przyjęty w planie: kto przerobi samą kopię na własny skill i zostawi w niej znacznik, straci zmiany przy następnym starcie. |

> Ryzyka zamknięte T1, T2, BZ1 (3 pozycje) są w
> [docs/archiwum/ryzyka/RYZYKA_2026-12-28.md](archiwum/ryzyka/RYZYKA_2026-12-28.md)
> — przeniesione 2026-12-28, suma kontrolna `dc90232df6d3e867`.

> Ryzyka zamknięte NW1, NW2 (2 pozycje) są w
> [docs/archiwum/ryzyka/RYZYKA_2026-12-26.md](archiwum/ryzyka/RYZYKA_2026-12-26.md)
> — przeniesione 2026-12-26, suma kontrolna `a5d8e335be9af7b6`.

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

> Wpisy z okresu 2026-12-20 … 2026-12-23 (18 wpisów) są w
> [docs/archiwum/dziennik/DZIENNIK_2026-12-20_2026-12-23.md](archiwum/dziennik/DZIENNIK_2026-12-20_2026-12-23.md)
> — przeniesione 2026-12-24, suma kontrolna `00b8eeb88d6743a6`.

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

### 2026-12-24 — USPRAWNIENIA_PANELU E6: cztery ostatnie zakładki w Szlaku

Autor: RelAI (Opus 5.6) + Lukasz

**Zrobione:**

- Trzy sesje naraz, każda z własną gałęzią, testerem i recenzentem (D-100, Aneks F). Szczegóły, spisy „przed → po” i listy do obejrzenia:
  [Koszty](plany/USPRAWNIENIA_PANELU/WPIS_ETAP_6A.md), [Dokumenty](plany/USPRAWNIENIA_PANELU/WPIS_ETAP_6B.md),
  [Mapa i Pomoc](plany/USPRAWNIENIA_PANELU/WPIS_ETAP_6C.md).
- **Koszty:** jedna zakładka zamiast dwóch, z częściami „Wydane”, „Zaoszczędzone”, „Limity planu”, „Kontekst” i „Cennik”. Otwarta jest jedna
  naraz, bo razem ważą 505 tys. znaków przy granicy 280 tys. „Kontekst” działa od Claude Code 2.1.353. Zakładek jest sześć.
- **Dokumenty:** folder pod nazwą, dokument bez zmian otwiera się na treści, „Zmienione” naprawdę zawęża listę, wszystkie dokumenty
  są osiągalne stronami po 12.
- **Mapa i Pomoc:** plan opisany raz, gotowy etap uruchamia się też z Mapy tą samą kartą, mody w Pomocy zwinięte, test wagi mapy w sześciu
  częściach poniżej sekundy zamiast jednego na 3 s.
- **Domknięcie:** scalone jako `f8571d7`, `e2478b5`, `e087e81`; konflikty tylko w `register.tsx`, `pane-frame.tsx` i czterech plikach testów. Usunięty kod
  starej kartki i części, których nikt nie rysuje. Dwie wady wspólnych rysunków poprawione we wszystkich modach: ostatnia litera
  ucinana przez zaokrąglenie (380 z 760 napisów w pomiarze części B) i chorągiewka stojąca na opisie wiersza.
- `DESIGN.md` 1.11, `README.md`, `docs/KOMENDY.md` i opis panelu w manifestach mówią o nowym układzie. Raport wydania liczy sześć zakładek.

**Zweryfikowane — jak dokładnie:**

- Po każdym scaleniu cały Mod panel: 657, 715 i 809 testów, 0 porażek. Po domknięciu 809 z 809 na 2.1.355 i 804 z 809 na 2.1.295 (pięć znanych).
- Pełny zestaw jednostkowy bez Strony i Filmu (D-97): 19 komend, 2805 testów, 0 porażek.
- Oba testy poprawek rysunków puszczone też na kodzie sprzed poprawki: tam padają.
- Każda część: podgląd prawdziwych drzew w Edge przy sześciu szerokościach w obu wyglądach, kontrast napisów co najmniej 4,5 : 1, najcięższe dane
  w granicach, żadna akcja ani liczba dawnych zakładek nie zginęła na desktopie, w terminalu i w VS Code.
- Testerzy podłożyli razem 119 defektów; testy łapią wszystkie poza jednym, który nic nie zmienia w działaniu. Znaleziska wysokie i średnie poprawione.
- `sync-panel-core.js --check`, `validate-adapters.js` i `plugin validate panel` przechodzą; wzorzec klucza w pełnym diffie nic nie zwraca.
- Rotacja: 18 wpisów 2026-12-20 … 2026-12-23 → `docs/archiwum/dziennik/DZIENNIK_2026-12-20_2026-12-23.md`, suma `00b8eeb88d6743a6`, dziennik
  152,6 → 89,0 KB, przepiętych linków 0, martwych kotwic 0; 33 lekcje L-0373 … L-0405 → `docs/archiwum/lekcje/LEKCJE_L-0373_L-0405.md`, suma
  `aa6207eb3282ffe3`, rejestr 71,1 → 52,2 KB, zostało 20 najnowszych. `STATE.md` skrócony pod próg 300 linii.

**Świadomie odłożone:**

- Listy odłożonych z trzech części są w ich wpisach. Najważniejsze: „Kontekst” nie ma limitu czasu na odpowiedź silnika; kafel limitu na „Teraz”
  otwiera Koszty na ostatnio otwartej części; próg skracania rozmowy liczą dwa miejsca (`context-use.mjs` i `cache-keeper/hooks/rings.ts`).
- Wydanie 2 czeka na Łukasza: numery, tagi i publikacja dopiero po jego „tak”.

**Do zrobienia przez człowieka:**

- Obejrzeć cztery zakładki w aplikacji. OTWARTE.
- Zgoda na skasowanie katalogów roboczych E5 i E6. OTWARTE.

### 2026-12-24 — USPRAWNIENIA_PANELU E7: panel i paski mówią językiem projektu

Autor: RelAI (Opus 5.6, wykonawcy części Sonnet 5.6) + Lukasz

**Zrobione:**

- **Krok 1:** panel czyta dokumenty projektu prowadzonego po angielsku, a słowa bierze ze słownika w `core/panel/lang.mjs` i plików `words-*.mjs`. Kluczem
  jest polskie zdanie, więc polski panel nie przechodzi przez słownik ([wpis](plany/USPRAWNIENIA_PANELU/WPIS_ETAP_7_1.md)).
- **Krok 2, cztery części naraz:** [Komendy i karty](plany/USPRAWNIENIA_PANELU/WPIS_ETAP_7A.md), [Koszty i Dokumenty](plany/USPRAWNIENIA_PANELU/WPIS_ETAP_7B.md),
  [Mapa, Pomoc i pasek planu](plany/USPRAWNIENIA_PANELU/WPIS_ETAP_7C.md), [paski agentów i cache](plany/USPRAWNIENIA_PANELU/WPIS_ETAP_7D.md). Plan mówił
  o trzech; paski wydzielone, bo to osobne mody z własnymi testami.
- **Styki po scaleniu:** tytuł czekającej karty na pasku, nazwy modów w Pomocy i w „Zaoszczędzonych”, wyszukiwanie w Pomocy po angielskich słowach,
  źródło cennika w stopce Mapy, data cennika przy 31 kolumnach. Listy ekranów „jeszcze nieprzetłumaczonych” są puste.
- Dwaj strażnicy: `core/tools/words-check.js` czyta kod, testy `english*.test.ts` czytają ekran w panelu, `progress/` i `cache-keeper/`.
- Aplikacja odmówiła startu nowych sesji w turach zaczętych przez zdarzenie automatyczne, więc części robiły subagenty w osobnych gałęziach.

**Zweryfikowane — jak dokładnie:**

- Pełny zestaw jednostkowy bez Strony i Filmu (D-97) po scaleniu: 19 komend, 4109 testów, 0 porażek. Po dwóch ostatnich poprawkach panel 1662 z 1662.
- Na 2.1.295: panel 1657 z 1662 (pięć znanych), progress 160 z 161 (jedna znana), cache-keeper 521 z 521.
- Polski panel sprzed E7 (`468be9d`) i po nim: 216 z 216 ekranów identycznych co do znaku (sześć zakładek, rozwinięcia, karty, pasek; 31, 46
  i 94 kolumny; trzy powierzchnie). Recenzenci porównali też tysiące stanów swoich części, wszystkie identyczne.
- Podgląd w Edge po scaleniu, obejrzany przez sesję prowadzącą: dziesięć ekranów angielskiego panelu przy 31, 46 i 94 kolumnach (osiem w ciemnym, dwa
  w jasnym) i sześć pasków agentów i cache przy 31–120. Szerokość 60 i polskie zrzuty robiły części. Zrzut Mapy pokazał polskie źródło cennika, którego testy nie widziały; oba nowe testy padają na kodzie sprzed poprawki.
- Każdą część przeczytał recenzent na Opusie 5.6 (model sprawdzony w zapisie rozmowy). Wysokich znalezisk 0; średnie i słabe zdania poprawione.
- Wzorzec klucza w diffie każdej gałęzi nic nie zwraca; `sync-panel-core.js --check` zgodny (85 plików), `plugin validate` trzech modów przechodzi.

- Raport wydania (`release-check.js`, tylko odczyt, bez ciężkich zestawów): 24 kontrole, 0 czerwonych. Najpierw miał dwie uwagi, obie poprawione: przewodnik po
  szablonach zmieniony w NOWY_WYGLAD E3 bez wpisu w rejestrze i kontrola nazw zakładek, która nie znała zapisu `pl()` z E7. Propozycje numerów: relai 3.14.0,
  relai-panel 0.27.0, relai-progress 0.10.0, relai-cache-keeper 0.17.0, relai-mods 0.6.0, relai-browser 0.2.0, relai-input-router 0.4.0,
  relai-model-router 0.3.0, relai-effort 0.5.0, relai-research 0.2.0. Numerów nie podbito.

**Punkt, który nie przeszedł:**

- Weryfikacja, punkt 1: części A–D napisał Sonnet 5.6, a etap wymaga klasy `strong`. Zmienna `CLAUDE_CODE_SUBAGENT_MODEL` kieruje subagenta na Sonneta,
  gdy wywołanie nie podaje modelu; sesja prowadząca go nie podała. Naprawa: pełny przegląd na Opusie przed scaleniem. Etap czeka na decyzję Łukasza.

**Świadomie odłożone:**

- **Pasek planu w wąskim oknie** (usterka sprzed E7, w obu językach): przy 31 kolumnach bez planu, poza nim albo na odnodze przyciski lub tytuł wychodzą poza
  okno, przy 46 „Otwórz E… obok” zachodzi na „Panel”. Zmienia polski wygląd, więc poza etapem. Na pasku cache przy 31
  tak samo wychodzi „Zostań”. Propozycja: poprawić przed wydaniem 2.
- Linie czytane przez programy (wznowienie, zgoda na zapis pracy) są polskie także w projekcie angielskim. Propozycja: jedna zmiana w `session-title.js`,
  `resume.js` i `limit-checkpoint.md`.
- Odnoga ze statusem `**OPEN**` nie liczy się w strażniku cache jako praca w toku, więc karta limitu może nie przyjść. Zmienia moment działania.
- Dwa zadania załogi o tym samym `id` i „Edytuj skład”: aplikacja nie rysuje zakładki. Było tak przed etapem.
- Szablony nie mają listy angielskich statusów i nagłówków; panel czyta te z hooków i kilka oczywistych. Pozostałe sześć modów mówi po polsku.
- Drobne pozycje części są we wpisach.

**Do zrobienia przez człowieka:**

- Zdecydować, czy przyjąć E7 mimo modelu wykonawcy (propozycja: przyjąć). *(rozstrzygnięte 2026-12-24 — „Przyjmuję E7”)*
- Obejrzeć angielski panel i paski w aplikacji. OTWARTE.
- Zgoda na skasowanie katalogów roboczych E7: pięć gałęzi, ok. 6400 plików i 670 MB. OTWARTE.

### 2026-12-24 — USPRAWNIENIA_PANELU E7 przyjęty: galeria i próbny panel do oceny

Autor: RelAI (Opus 5.6) + Lukasz

**Zrobione:**

- Galeria ekranów w jednym pliku (`galeria.html` w katalogu roboczym `scal-e7/`, poza repo): panel, karta startu, paski i okna siedmiu modów, z wyborem
  motywu, języka i szerokości. Polskie ekrany panelu powstały z dokumentów tego projektu; koszty i limity są próbne.
- Próbna kopia nowego panelu (`relai-panel-proba`) wczytana do bieżącej sesji obok zainstalowanego 0.26.1.
- Łukasz przyjął E7 („Przyjmuję E7”). Etap ma status ZREALIZOWANY, a punkt 1 Weryfikacji zostaje nieodhaczony, z adnotacją o decyzji.

**Zweryfikowane — jak dokładnie:**

- Galeria w przeglądarce aplikacji: 14 ekranów w obu językach i szerokościach, rysunki się wczytują; „Mapa: etapy” jest tylko po polsku.
- Panel na Claude Code 2.1.357, z którego korzysta aplikacja: 1662 z 1662. Próbna kopia przechodzi `plugin validate`, aplikacja ją wczytała i otworzyła okno;
  jego wnętrza sesja prowadząca nie widziała.
- Kodu ten wpis nie zmienia, więc testów nie powtórzono.

**Świadomie odłożone:**

- Zamknięcie planu: dopiero po wydaniu 2 i odbiorze (prompt E7, „Domknięcie”, punkt 3).
- `PROMPT_ETAP_5.md` planu NOWY_WYGLAD: etap jest odblokowany, prompt powstanie po „tak” Łukasza.

**Do zrobienia przez człowieka:**

- Bez nowych pozycji; otwarte bramki stoją w `STATUS.md` obu planów. Próbny panel zdejmuje sesja prowadząca, gdy Łukasz skończy oglądać.

### 2026-12-24 — Paski planu i cache mieszczą się w wąskim oknie

Autor: RelAI (Opus 5.6) + Lukasz

**Zrobione:**

- Usterka z wpisu E7, poprawiona za zgodą Łukasza („tak”) przed wydaniem 2. Aplikacja zawija rząd tylko w ramce o podanej szerokości, a ramka przycisków jej nie miała.
- **Pasek planu** (`plan-bar.tsx`): bez drogi etapów słowa i przyciski schodzą pod drogowskaz, gdy obok się nie mieszczą. Tytuł odnogi gubi najpierw wzmiankę
  o innym planie, a drogowskaz zostawia miejsce najkrótszej drodze.
- **Pasek cache** (`register.tsx`): „Nowa sesja” i „Zostań” schodzą pod słowa poniżej 57 kolumn w aplikacji i 46 w terminalu. Szerzej stoją obok, jak
  w kalibracji z 2026-10-14.
- Nowy test `panel/hooks/plan-bar-width.test.ts`: dziesięć stanów pracy, dwanaście kroków i kart, cztery drogowskazy, oba języki, okna 31–180 kolumn.
  `band.test.ts` nie pomija już okien poniżej 40 kolumn. DESIGN 1.13, lekcja L-0429.

**Zweryfikowane — jak dokładnie:**

- Nowy test na kodzie sprzed poprawki: 641 zestawień stanu, języka i zakresu szerokości poza oknem; po poprawce 0. Test wąskiego paska cache: 52 porażki przed, 0 po.
- Porównanie 4800 polskich pasków planu przy dziesięciu szerokościach: 4064 bez zmian, 403 wychodziły poza okno i już nie wychodzą, 333 mieściły się i też się zmieniły.
  Od 60 kolumn zmiany dotyczą tytułu odnogi i pasków bez planu z szerokimi przyciskami.
- Panel 1687 z 1687, cache-keeper 524 z 524 na 2.1.357. Na 2.1.295: panel 1682 z 1687 (pięć znanych), cache-keeper 524 z 524. Rdzeń panelu 414, adaptery 3,
  kontrakt ustawień cache 1, bez porażek. `sync-panel-core.js --check`, `words-check.js` i `plugin validate` obu modów przechodzą.
- Zrzuty w Edge przed i po: pasek planu przy 31 i 46 kolumnach w ciemnym i jasnym, pasek cache przy 31–90 w ciemnym. W aplikacji nikt ich jeszcze nie widział.
- Strażnik polskich słów porównywał liczby po kolei i liczył każdą linię dwa razy, więc padł od samego złamania linii w innym miejscu. Teraz liczy raz, a test
  kontrolny pilnuje, że zmieniona i zgubiona liczba dalej wychodzi.

**Świadomie odłożone:**

- Pasek agentów nie był mierzony tą miarką; usterki na nim nie zgłoszono.
- Oceny wpływu nie robił osobny subagent, choć `test-scope.js` go zalecał: zamiast niej poszły pełne zestawy obu modów i rdzenia.

**Do zrobienia przez człowieka:**

- Obejrzeć paski w wąskim oknie razem z resztą (bramka „Obejrzenie…” w `STATUS.md`). OTWARTE.

### 2026-12-24 — Prompt E5 planu NOWY_WYGLAD i trzy decyzje przed wydaniem

Autor: RelAI (Opus 5.6) + Lukasz

**Zrobione:**

- `PROMPT_ETAP_5.md` planu NOWY_WYGLAD (logo, README, wydanie). E5 ma status GOTOWY DO STARTU.
- Decyzje Łukasza (D-101): nowy znak w stylu pasków, jedno wydanie na końcu E5, numer 4.0.0. Aneks G w planie USPRAWNIENIA_PANELU łączy jego wydania 2 i 3 z tym wydaniem.
- Poprawka wąskich pasków z poprzedniego wpisu ma commit `d3e0b0b`.

**Zweryfikowane — jak dokładnie:**

- Każda ścieżka z promptu sprawdzona skryptem w repo; stan wyjściowy spisany z plików, nie z planu. Wpis E4 mówił o starych zrzutach paneli w README, a README
  i przewodnik nie mają żadnego zrzutu panelu: prompt mówi, jak jest.
- Walidator adapterów przechodzi. Kodu ta zmiana nie dotyka, więc testów nie uruchamiałem.

**Świadomie odłożone:**

- Ikona pluginu dla katalogu wtyczek (`plugin validate` ostrzega o jej braku): nowy znak by się nadał, ale plan jej nie przewiduje. Do pytania w E5 po wyborze znaku.

**Do zrobienia przez człowieka:**

- —

### 2026-12-25 — NOWY_WYGLAD E5 zamknięty: nowe logo i wydanie 4.0.0

Autor: RelAI (Opus 5.6) + Lukasz

**Zrobione** (etap trwał od 2026-12-24):

- Uwaga Łukasza z oglądania nowego panelu: wykres „W czasie” w Kosztach „jest jeszcze po staremu” i nie pasuje. Narysowany od nowa w stylu Szlaku
  (`core/panel/trail-chart.mjs`), z tymi samymi liczbami; stary rysunek usunięty z `charts.mjs`. Szczegóły wywołania są w dymku systemu, tak jak
  w scenie Kosztów: pierwsza wersja z rysowaną kartą przy 40 zgrupowanych wywołaniach przekraczała limit jednego rysunku i wykres znikał (wykryła to
  ocena wpływu, przed testami). Teraz 60 słupków waży do ok. 32 tys. znaków przy limicie 131 tys.
- `docs/zasoby/branding/zbuduj.js` buduje logo, baner, diagram i 16 ikon komend z kształtów panelu, bez osadzonego pisma.
- Logo, pięć podejść, arkusze i treść zleceń w `docs/zasoby/PANEL_RELAI/GRAFIKI/znak-1` do `znak-8`: przedmioty („żaden mi nie pasuje”), postacie (moje
  i autorskie Codeksa na Astrze), a po sprostowaniu Łukasza logo z liter RelAI: „żeby to było tak naprawdę logo, żeby to nie była ikona, jedna z wielu”.
  Z dwunastu liternych najbliżej były 11 (słowo z ptaszkiem w A), 9 (R i I jako podstawa) i 7 (noga R przechodzi w A), wszystkie Astry. Stąd czwarte
  zlecenie, znów na Astrze: „połączeniem trochę ikony, trochę napisu”, rel jak prawdziwe, AI i poleganie na kimś, w jakości slurpów. Zlecenie zakazało
  jednak ikony obok napisu, więc wyszły litery z przedmiotów; Łukasz: „żeby to były dwie niezależne, powiedzmy, ze sobą rzeczy, czyli ikona i napis, ale
  mogą się jakoś ewentualnie ze sobą przenikać, łączyć”. Piąte podejście to dwa arkusze: `znak-7` (obraz nad napisem) i, po przejrzeniu na jego prośbę
  galerii logo (Dribbble, 99designs, raport LogoLounge 2026), `znak-8`: prostszy obraz, większy napis, każdy układ inny. Z nich Łukasz wybrał do
  dopracowania kopiec i drogę do chorągiewki: `znak-9` i `znak-10` (2026-12-25), po cztery warianty, każdy z osobnym małym znakiem do 32 px.
  Odrzucone („nie przekonują mnie te rzeczy”; jasna droga bez oznaczeń „jest jak taka trochę błyskawica”). Nowy przekaz Łukasza: RelAI to przewodnik,
  „coś, co nas bezpiecznie doprowadzi od początku do końca przez ciężką trasę” z przeszkodami. Stąd `znak-11`: drogowskaz, most, latarnia, górski
  przewodnik, etapy na zboczu i dłoń trzymająca drogę. „W dobrym kierunku” są drogowskaz i górski przewodnik; uwagi: tablica drogowskazu za duża,
  przewodnik do przebudowy. Stąd `znak-12` (drogowskaz) i `znak-13` (przewodnik), po cztery warianty. Łukasz zawęził wybór do bliskiego kadru
  przewodnika od tyłu (`znak-13`, trzeci rysunek): zostają droga, przeszkoda i postać, dochodzą kod i AI, a lina nie może zasłaniać liter. `znak-14`:
  sześć wariantów, w których ta sama postać jest przewodnikiem i programistą przed ekranem. Łukasz zostawił z nich okno programu, dołożył mapę lub tablet
  i zatrzymał pracę: chorągiewka „zupełnie w innym miejscu” niż koniec szlaku, a całość wychodzi „za bardzo slopowo”; „zapomnieć ten kontekst”. Stąd
  `znak-15`, `znak-16` i `znak-17`: świeże sesje bez starych rysunków, krótkie zlecenie, jedno logo na obraz. Wniosek: sześć logo na arkuszu i dokładanie
  elementów z rundy na rundę psuły jakość. Te trzy też odrzucone („jakościowo to mega słabo”, mapa w małej ikonie wygląda jak wykres). Doprecyzowanie
  Łukasza: nawigator z profilu, z mapą na tablecie „trochę takie Google Maps”, pokazuje przed siebie i wyznacza drogę, „zaufana osoba”. Stąd `znak-18`,
  `znak-19` i `znak-20`: znów jedno logo na obraz, ale z bogatym rysunkiem. Wybrany `znak-19` (mapa staje się drogą), z uwagami: tablet trzymany
  nienaturalnie do nas, ma być zwrócony do niego, „tak jakby on to czytał”; na ekranie zamiast mapy droga etapów z paska planu; w plecaku slurp i stoper
  z paska cache. Stąd `znak-21`, `znak-22` i `znak-23`, ze zrzutem prawdziwej drogi z `stageart.mjs` jako wzorem ekranu.
  Wybrane ujęcie zza ramienia (`znak-22`), z uwagami: wzrok uniesiony ku celowi, mniejszy tablet, lepsza dłoń, porządny stoper, słoik kontekstu zamiast
  butelki, mostek i zwalone drzewo na drodze, ikona, która nic nie ucina. Stąd `znak-24` i `znak-25` (dwie próby), `znak-26` (ikona od 32 px)
  i `znak-27` (najprostsza, 16–24 px). Wybrana wersja A (`znak-24`), ale z trasą do poprawy: droga, most, drzewo, skała i chorągiewka „do siebie nie
  pasują”, „naklejone na siebie jakieś elementy”. Trasa powstała osobno jako jedna bryła góry (`znak-28`, `znak-29`), potem w logo według szkicu
  rozmieszczenia (`znak-30` do `znak-32`; najczystsza jest `znak-31`), a ikona dostała tę samą górę (`znak-33`). Na prośbę Łukasza reszta rysunku tą
  samą metodą: osobne studia plecaka (`znak-34`), tabletu w dłoni (`znak-35`) i postaci (`znak-36`), potem złożenie (`znak-37` do `znak-39`,
  proponowana `znak-39`). Metoda „duże studium każdej części, potem złożenie według układu” dała najlepszą jakość ze wszystkich rund.
  Łukasz zatwierdził tę wersję i zaraz to wycofał: „nienaturalny chyba układ ciała tego gościa”, plecak „na ręce”, tułów, barki i kołnierz krzywo.
  Postać powstała od nowa, od szkieletu (`znak-40` do `znak-42`), i wróciła do logo (`znak-43` do `znak-45`). Układ przyjęty („Tak, układ się teraz
  zgadza”), z uwagą do plecaka i maty: zły kąt. Stąd plecak bokiem do nas i mata w poprzek (`znak-46` do `znak-48`), złożenia `znak-49` do `znak-51`
  (wybrane `znak-51`) i ikona z tą samą postacią (`znak-52`, `znak-53`, wybrana `znak-53`). **Łukasz 2026-12-25: „Zatwierdzam”** (logo razem z ikoną).
  Zatwierdzone rysunki bez tła: `logo-zatwierdzone.webp`, `ikona-zatwierdzona.webp` i `ikona-najmniejsza.webp` w `docs/zasoby/PANEL_RELAI/GRAFIKI/`.
- W `GRAFIKI/` zostają zatwierdzone rysunki, ich zlecenia i cztery studia (`znak-29`, `znak-41`, `znak-43`, `znak-48`). Pozostałe próby (12 MB) nie wchodzą
  do repo, bo plugin instaluje się razem z nim; do sprzątania katalogu etapu leżą w `znak-odrzucone/`.
- Pliki marki z nowym logo: `logo.webp` i `banner.webp` (robi je nowy `obrazy.mjs`), `logo.svg` i `logo-maly.svg` (ikony, `zbuduj.js`). README ma nowy baner,
  przewodnik tabelę plików i logo. **Odstępstwo od zakresu 3** (logo i baner „jako kształty”): zapowiedziane Łukaszowi razem z logo i przyjęte jego „Zatwierdzam”.
  Próba kształtów potwierdziła powód: 300 KB, a szwy, twarz i znaki na tablecie ginęły.
- Łukasz obejrzał nowe panele i paski w Księgarni: „przyjmuje”.
- Usterka znaleziona przy zrzutach: w panelu agentów droga przechodziła po twarzach postaci. Aplikacja maluje `Box` z `position="absolute"` nad zwykłymi
  elementami, niezależnie od kolejności, więc postać na drodze też jest teraz taką warstwą, później w drzewie (`progress/hooks/pane-trail.tsx`). Nowy test
  czerwony na starym kodzie, zielony po poprawce; sprawdzone w aplikacji po `/reload-plugins`.
- Tester (README oczami nowej osoby) i recenzent kodu, dwa osobne agenty na Opusie, 0 znalezisk WYSOKICH i dwa ŚREDNIE, oba poprawione: trzy małe zrzuty obok
  siebie były nieczytelne (teraz 720 px, dwa zwinięte), a ostatni agent w grupie stał niżej niż reszta i droga do niego nie dochodziła (każda postać
  jest przypięta do góry wiersza; test czerwony, potem zielony; sprawdzone w aplikacji). Z NISKICH poprawione: skala wykresu przy bardzo tanich wywołaniach
  powtarzała podpisy, opis małej ikony dla czytnika ekranu, nieaktualne zdania w dokumentach. Zostaje: „Ksiegarnia” bez „ę” na zrzucie to nazwa folderu.
- README: cztery zrzuty z projektu pokazowego (paski, Komendy, Koszty z wykresem „W czasie”, agenci) w `docs/zasoby/PANEL_RELAI/zrzuty/README_*.webp`.
- Numery wydania zatwierdzone przez Łukasza: rdzeń 4.0.0 i nowy numer każdego z dziewięciu modów, bo zmienił się każdy od ostatniego wydania.
- Kontrola `stary-numer` blokowała wydanie numerem 3.13.1 w pięciu plikach strony, której D-97 nie pozwala ruszać. Decyzja Łukasza: „Popraw kontrolę”.
  Dopóki strona i film stoją, stary numer w ich plikach jest ostrzeżeniem „wstrzymane (D-97)”; w każdym innym pliku dalej zatrzymuje wydanie. Nowy test
  czerwony na starym kodzie, zielony po zmianie. Pięć plików z danymi testowymi podbitych do 4.0.0.
- **Wydanie:** `relai` 4.0.0 i dziewięć modów (panel 0.27.0, progress 0.10.0, cache-keeper 0.17.0, mods 0.6.0, browser 0.2.0, input-router 0.4.0, model-router 0.3.0,
  effort 0.5.0, research 0.2.0), każdy z tagiem i wydaniem na GitHubie; `main` wypchnięty (`5a036a4`). Commity: `4d9b434`, `3dd535b`, `d134497`, `5a036a4`.
  Zgody Łukasza osobno: numery, commit, tagi, push tagów, wydania, `main`, marketplace, aktualizacja pluginów, kasowanie.
- Pierwsze wysyłanie tagów zatrzymałem sam, zanim cokolwiek wyszło: brakowało przebiegu modów na 2.1.295, który Weryfikacja każe zrobić przed wydaniem (L-0430).
  Przebieg poprawił też notatki: browser i research nie wczytują się w 2.1.295, więc nie pokażą tam nawet wersji słownej.
- `/relai-release` wersja 6: jedno zdanie o starym numerze w plikach strony i filmu. Tryb auto zablokował tę zmianę, weszła po „tak” Łukasza.
- Szkic wiadomości na Teams: `.claude/relai/work/WYDANIE/4.0.0/WIADOMOSC_TEAMS.md`. Wysyła Łukasz.
- Sprzątanie za zgodą Łukasza: `NOWY_WYGLAD/E5` 15 321 plików, 1016 MB → 0; jedenaście scalonych gałęzi z folderami w `.claude/worktrees` (w nich katalogi robocze E3, E4 i E5–E7
  panelu) → 0. Poza projektem: próbne mody i marketplace `relai-proba` odinstalowane, `%TEMP%/relai-grafiki` (31 MB), `relai-branding` (15 MB), `relai-release-check-ASZ3IR` i cache
  `relai-proba` skasowane. Z `%TEMP%/relai-pokaz` zostały dwa puste foldery, trzymane przez otwarte sesje Księgarnia i Bookshop. Oryginały rysunków Codeksa zostają w `~/.codex/generated_images/`.

**Zweryfikowane — jak dokładnie:**

- Drugie uruchomienie `zbuduj.js` nie zmienia żadnego pliku. Logo, baner, diagram i ikony obejrzane na białym i ciemnym tle GitHuba, w szerokości 940 i 390 px;
  kontrast napisów banera od 9,9 : 1. Wykres obejrzany w Edge: ciemny i jasny, od 232 do 1290 px. Testy: rdzeń panelu 419 z 419,
  adaptery 3 z 3, mod panelu 1687 z 1687. Pierwszy przebieg modu złapał jeden błąd: bez ceny żadnego wywołania skala pokazywała „$0”. Poprawiony wykres,
  nie test.
- Pełny zestaw jednostkowy bez Strony i Filmu (D-97): 19 komend, 4146 testów, 0 porażek na 2.1.357. Na 2.1.295: panel 1682 z 1687 (pięć znanych), progress 161 z 162 (jedna znana),
  cache-keeper 524, mods 112, input-router 101, model-router 111 i effort 89 bez porażek. browser 29 z 39 i research 39 z 71: oba nie wczytują się tam, bo silnik nie zna `agent.report`;
  poprzednie wydania na tej samej wersji padają tak samo (4 i 28 porażek), a przybyły testy nowych paneli.
- `release-check --wydanie`: kod 0. Ostrzeżenia: fakty i stary numer strony wstrzymane (D-97), numer 4.0.0 powyżej propozycji 3.14.0 (wybór Łukasza, D-101). Hook `pre-push` przepuścił każdy z dziesięciu tagów.
- `release-verify.js --sesja`: kod 0 dla wszystkich dziesięciu, bez rozjazdów, każdy wczytany w świeżej sesji. Workflowy „Testy” i „Strona” zielone na `5a036a4`; strona na żywo podaje 4.0.0.
- Wzorzec klucza na `origin/main..HEAD` przed wypchnięciem: 0 trafień. `site/` i `docs/zasoby/film/` bez zmian od `29b58c6`. Nazwy Kalam i Hanken w `branding/`: 0 plików, przed etapem 7.

**Świadomie odłożone:**

- Siedem testów strony pada na plikach z numerem 3.13.1 (wdrożenie odświeża je samo). Wracają na zielono w E6.
- Test filmu `wiernosc.test.mjs` porównuje swoje kopie ikon komend z `branding/ikony/`, więc do E7 będzie padał. Film stoi (D-97).

**Do zrobienia przez człowieka:**

- Zgoda na skasowanie `docs/zasoby/branding/zrodla/` i starego `banner.svg`: nic już do nich nie prowadzi. ROZSTRZYGNIĘTE 2026-12-25: „Tak, skasuj”.
- Angielski panel i paski w Bookshop. ROZSTRZYGNIĘTE 2026-12-25: „Tak, przyjmuję”.
- Napis przełącznika w panelu agentów. ROZSTRZYGNIĘTE 2026-12-25: „Układ: droga / ramki”, zmienione po polsku i po angielsku.
- Wybór logo. ROZSTRZYGNIĘTE 2026-12-25: „Zatwierdzam”.
- Obejrzenie nowych modów w projektach pokazowych. ROZSTRZYGNIĘTE 2026-12-25: „przyjmuje”.
- Spojrzenie na panel z zainstalowanego 4.0.0 po `/reload-plugins`. *(rozstrzygnięte 2026-12-28 — „Tak, wygląda dobrze”)*
- Wysłanie wiadomości na Teams. *(rozstrzygnięte 2026-12-28 — „Nie wysyłam”)*
- Zamknięcie planu USPRAWNIENIA_PANELU: po odbiorze wydania zostają bramka „Zaczynamy” i zgoda na resztę jego katalogu roboczego (474 MB, z tego 248 MB to CLI 2.1.295).

### 2026-12-26 — NOWY_WYGLAD E6: malowana strona odrzucona, powrót do wyboru stylu

Autor: RelAI (Opus 5.6) + Lukasz

**Zrobione:**

- E6 rozpoczęty 2026-12-25: wywiad, przegląd 56 stron i galeria 29 z nich z filmikami przewijania. Odpowiedzi z wywiadu stoją w `STATUS.md` planu.
- Na wzorach z galerii powstało siedem rund makiet, od trzech prostych układów po sześć malowanych scen przechodzących jedna w drugą (Codex, `gpt-6.2-sol`, 21 obrazów
  razem z odrzuconymi). **Łukasz odrzucił cały kierunek:** „Za dużo tu komplikujemy […] musimy zrobić prosty landing page, który będzie pokazywał nasz produkt”,
  bez animacji przewijania. Styl wybierze od nowa z galerii, w innej sesji.
- Sprzątanie na polecenie Łukasza, do Kosza systemowego: 150 pozycji, czyli wszystkie makiety, obrazy, skrypty i zrzuty tego etapu, `site/narzedzia/okno.mjs`
  i `okno-dane.mjs` (nigdy niezacommitowane) oraz 21 kopii obrazów w `~/.codex/generated_images/`. Katalog `NOWY_WYGLAD/E6`: 230 MB → 79 MB. Została w nim sama galeria.
- Rotacja ryzyk: 2 zamknięte wiersze (NW1, NW2) → `docs/archiwum/ryzyka/RYZYKA_2026-12-26.md`, suma `a5d8e335be9af7b6`, dziennik 112,8 KB → 110,8 KB, martwych kotwic 0.
  `STATE.md` skrócony poniżej 300 linii: zniknął opis wydań 3.11.0–3.13.1, które są w wydaniach na GitHubie.
- Lekcje L-0431 (obrazy zespolone, nie wycinki) i L-0432 (prosty wariant obok bogatego od pierwszej rundy).

**Zweryfikowane — jak dokładnie:**

- Galeria po sprzątaniu: 174 odwołania lokalne, 0 brakujących plików; otwarta wprost z dysku w Chrome, bez serwera, obejrzana na zrzucie.
- `git status`: w repo zmienione są tylko dokumenty; `site/` bez zmian wobec `5ecd5a0`, więc strona publiczna jest taka jak po wydaniu 4.0.0.
- Serwer podglądu na porcie 4510 zatrzymany, port wolny; w `%TEMP%` 0 profili `relai-e6-*`.
- Testów nie uruchamiano: w repo nie zmienił się żaden kod.

**Świadomie odłożone:**

- Cała budowa strony, kontrole strony w raporcie wydania (D-97) i `PROMPT_ETAP_7.md`: po wyborze stylu, w tym samym E6.
- `.claude/launch.json` (nieśledzony, dwa adresy podglądu) zostawiony: nie powstał w tym etapie.

**Do zrobienia przez człowieka:**

- Wybór stylu strony z galerii `.claude/relai/work/NOWY_WYGLAD/E6/wzory/galeria.html`.

### 2026-12-28 — NOWY_WYGLAD E6 zamknięty: nowa strona wybrana, zbudowana i opublikowana

Autor: RelAI (Opus 5.6) + Lukasz

**Zrobione:**

- Łukasz wybrał styl („połączenie linear z raycast i animacjami i grafikami z notion”), przyjął wygląd i grafiki, a potem polecił: „Tak, przenoś stronę”. Przebieg wyboru stoi w bramce
  „Wybór wzoru strony” w `STATUS.md` planu.
- Nowa strona w `site/`, po angielsku i po polsku: okno produktu rysowane kodem panelu (`narzedzia/okno.mjs`), pamięć, plan, dziewięć modów, konfigurator instalacji dziewięciu modów
  i RelAI dla trzech narzędzi, pytania, „Wyślij sobie link”. Treść w `tresc/{pl,en}.json`, generator w `zbuduj.mjs` i `sekcje.mjs`, obrazek linku w `podglad.mjs`.
- Siedem grafik i dziewięć ikon modów z Codeksa, zrobionych dla tej strony. Zlecenia, surowe obrazy i skrypty: `docs/zasoby/STRONA/GRAFIKI/`; reguły wyglądu: `docs/zasoby/STRONA/REGULY.md`.
- `/biurko/` i `/pl/biurko/` przekierowują na stronę. `/wideo/` działa bez linku ze strony, w Nunito i na ciemnym tle.
- Skasowane za zgodą Łukasza 195 starych plików strony (14,5 MB): scena 3D z modelami, dawny Film z korzenia, stare pisma, plakaty, ankieta i ich testy. `site/`: 7,4 MB.
- Kontrole wydania: wstrzymanie D-97 obejmuje już tylko film. Kontrola `strona-mody` zastąpiła `strona-komendy`, bo strona ma listę modów, a nie komend; brak nazwy komendy łapie `strona-fakty`.
  Zmienione razem z testami, `release-map.json`, `docs/TESTY.md` i komendą `/relai-release` (wersja 7).
- Nowy test `zachowanie.test.mjs` klika stronę w prawdziwym Chrome: zakładki, plan, polecenia, kopiowanie, język, wersja bez skryptów. Workflow publikacji musi go przejść.

**Zweryfikowane — jak dokładnie:**

- Strona z `site/` porównana ze wzorem na pełnych zrzutach 1440 i 390 px: ta sama wysokość, różnica 304 i 107 pikseli w ruchomych punktach.
- Ciężar (sposób z `site/README.md`): pierwszy ekran 0,302 MiB, cała strona 0,999 MiB; przy CPU ×4 p95 klatki 7,1 ms na 1366 × 768 i 390 × 844. Poprzednio Film 0,317 MiB, Biurko 9,52 MiB.
- Kontrast co najmniej 4,5 : 1 i brak przewijania w bok na 320, 360, 390, 768, 1024, 1366, 1440 i 1920 px. Drugi przebieg `makiety.mjs` i `zbuduj.mjs`: 0 zmienionych plików.
- `git grep -il "kalam\|hanken" -- site`: 0 trafień, przed etapem 16. `docs/zasoby/film/`, `panel/`, `progress/` i `cache-keeper/` bez zmian.
- Tester (subagent, Opus): bez P1. Poprawione: polecenia Cursora i Codeksa działają w PowerShellu bez ręcznych zmian (`$HOME`, `git -C`, folder w cudzysłowie), pełniejsza odpowiedź o prywatności,
  dopisek „(Polish)” przy polskich dokumentach na stronie EN, „Wstecz” po zmianie języka, zdanie o pytaniach przed planem, wymagana wersja Claude Code, liczba testów w przykładzie, odtwarzacz na niskim oknie.
- Recenzent (subagent, Opus): WARN, bez P1. Poprawione: brak testu zachowania strony, numer wydania w komentarzu, który zatrzymałby następne wydanie, `&&` w poleceniu dla PowerShella, fokus na ukrytym
  przycisku mapy, martwy formularz bez skryptów, puste nazwy komend, brakujące zlecenia grafik, liczby w `REGULY.md`. Zostaje `.scrollcraft.json` w korzeniu: należy do narzędzia, nie do strony.
- Testy: pełny zestaw jednostkowy bez filmu (D-97), 20 komend, 4 282 testy, wszystkie zielone. W pierwszym przebiegu padł jeden: test wydania samego modu wyliczał kontrole bez nowej `strona-mody`; poprawiony razem z kodem,
  po nim powtórzone sekcje Rdzeń procesu, Spójność adapterów i Panel rdzenia. Strona: 135 testów.
- Publikacja: commit `332ad0c`, push `main` po słowach „Tak, opublikuj”. Workflow „Strona (GitHub Pages)” `52283636414` zielony, 135 testów bez pominiętych, razem z testem w Chrome; workflow
  „Testy (rdzen i adaptery)” `52283636463` zielony.
- Pod publicznym adresem: `/`, `/pl/`, `/biurko/`, `/pl/biurko/`, `/wideo/`, `/pl/wideo/` i oba obrazki linku odpowiadają 200, a `/` i `/pl/` są bajt w bajt równe plikom z repo. Na zrzutach PL 1366 px
  i EN 390 px nic nie wystaje w bok; konfigurator, pytania, kopiowanie linku i menu działają, przesunięcia układu 0.
- Katalog roboczy `.claude/relai/work/NOWY_WYGLAD/E6/`: przed 661 plików i 153 MB, po 0; skasowany za zgodą Łukasza („Tak, usuń oba”). Poza projektem: 20 profili przeglądarki `%TEMP%/relai-e6-*`
  i jeden `%TEMP%/relai-strona-O5KSPH`, razem ok. 300 MB, skasowane. `%TEMP%/relai-pokaz` (projekty pokazowe) i `%TEMP%/relai-esm-*` nie są z tego etapu i zostają.
- Ryzyka T1 i T2 zamknięte: dotyczyły sceny 3D, której na stronie już nie ma.

**Świadomie odłożone:**

- Film i jego odtwarzacz w nowym wyglądzie: E7. Film nie wraca na stronę także po E7 (decyzja z wywiadu).
- Prawdziwy telefon, Safari, Firefox i czytnik ekranu: niesprawdzone.
- Wbudowanie w RelAI słownika zwrotów do grafik i interfejsów: osobna sesja, osobna zgoda i plan.

**Do zrobienia przez człowieka:**

- Odbiór strony na podglądzie i osobne „tak” na commit i publikację. — ROZSTRZYGNIĘTE 2026-12-28: „Tak, opublikuj”.
- Zgoda na skasowanie katalogu roboczego `.claude/relai/work/NOWY_WYGLAD/E6/` po publikacji. — ROZSTRZYGNIĘTE 2026-12-28: „Tak, usuń oba”.

### 2026-12-28 — plan SLOWNIK_RZEMIOSLA: skill `craft-anchors` jako komponent opcjonalny

Autor: RelAI (Sonnet 5.6) + Lukasz

**Zrobione:**

- Plan [SLOWNIK_RZEMIOSLA](plany/SLOWNIK_RZEMIOSLA/PLAN.html) (5 etapów, 5–7 sesji SZACUNEK) i STATUS, status „do akceptacji”. Bez zmian w kodzie.
- Wybory z wywiadu: kopia w katalogu skilli projektu (nie piąty skill pluginu); pytanie w nowym projekcie, po adopcji i przy `/relai-update`,
  w kreatorze jako osobne pytanie po trzech startowych (aneks do D-20 w E3); prywatna kopia Łukasza usuwana po wydaniu; kolejność po NOWY_WYGLAD,
  przed LEKKA_INSTALACJA.
- Sprawdzone w dokumentacji: `skillOverrides` nie obejmuje skilli z pluginu; hook startu może poprosić o ponowne wczytanie skilli (`reloadSkills`);
  skill osobisty wygrywa w Claude Code z projektowym o tej samej nazwie. Do potwierdzenia pomiarem w E1.

**Świadomie odłożone:**

- Hook podpowiadający użycie skilla: tylko gdy E4 pokaże, że skill sam się nie włącza.

**Do zrobienia przez człowieka:**

- Akceptacja planu SLOWNIK_RZEMIOSLA. *(rozstrzygnięte 2026-12-28 — „Akceptuję plan”, bez poprawek)*

### 2026-12-28 — SLOWNIK_RZEMIOSLA zaakceptowany

Autor: RelAI (Sonnet 5.6) + Lukasz

**Zrobione:**

- Plan zaakceptowany bez poprawek, więc zostaje też przycisk w panelu. [PROMPT_ETAP_1.md](plany/SLOWNIK_RZEMIOSLA/PROMPT_ETAP_1.md) wygenerowany; E1 ma bramkę:
  rusza po zamknięciu planu NOWY_WYGLAD.
- Do tabeli ryzyk dopisane SR1 i SR2.

### 2026-12-28 — NOWY_WYGLAD E7 i cały plan zamknięte: nowy film i wydanie 4.1.0

Autor: RelAI (Opus 5.6) + Lukasz

**Zrobione:**

- Film „Jeden dzień w projekcie” od zera, 1 min 33 s, po polsku i cały po angielsku. Wywiad, scenariusz, dwa kadry wzorcowe i cały film przyjął Łukasz; odpowiedzi dosłownie
  w bramkach `STATUS.md` planu. Okno przykładowej księgarni rysuje kod panelu przez `site/narzedzia/okno.mjs` z jednego pliku danych, w commicie-kotwicy `7fc3741`. Dwa obrazy z Codeksa
  (`gpt-6.2-sol`), każde zlecenie po osobnym „tak”.
- Stary film skasowany za zgodą: 80 plików, 17,4 MB (pętle GIF, kadry kalibracji, szesnaście rekwizytów, kod, skrypty, testy).
- Koniec wstrzymania D-97: kontrole `film-*`, `strona-film` i testy filmu liczą się zwyczajnie. Nie ma już `film-rekwizyty`; kontrola czasu czyta ułamki sekund, a dane testów modów
  (`*-fixture.ts`) nie są „starym numerem”. Komenda `/relai-release` w wersji 8.
- Wydanie 2: `relai` 4.1.0 (tag `v4.1.0` na `41a82e0`) z dwoma MP4 w zasobach. Mody bez zmian. Odtwarzacze, README i kadr z nowego filmu na `main`.
- `cross-spawn` 7.1.1 i `ws` 8.23.0 w narzędziach filmu. Lekcje L-0435–L-0437, pułapka P-103.
- **Dowiezione wobec planu:** wszystkie siedem etapów. Wzór „Szlak” (E1), wspólne rysunki, 48 ikon i Nunito (E2), plany HTML (E3), panele siedmiu modów (E4), logo i 4.0.0 (E5), strona (E6), film
  i 4.1.0 (E7). Zmiany po drodze: Aneks A (pięć odmian wzoru zamiast jednej), Aneks B (trzy etapy naraz), a w E6 odrzucony malowany świat i prosta strona zamiast niego. Nic nie przepadło.

**Zweryfikowane — jak dokładnie:**

- Oba MP4 zdekodowane klatka po klatce: 2790 klatek, 93 s, zero czarnych, dźwięk do końca z wyciszeniem. PL 22 545 380 B, EN 22 335 973 B. Rysunki okna bajt w bajt te same co przy odbiorze, a klatki
  końcowego renderu różnią się od przyjętych średnio o mniej niż 1 na 255.
- Kontrola przepełnień co dziesiątej klatki: 0 wad w obu językach; pięć podłożonych wad zgłoszonych.
- Testy: pełny zestaw jednostkowy, 21 komend, 4300 testów, 0 porażek; po podbiciu do 4.1.0 powtórzone sekcje, których dotknęła zmiana, bez porażek. Kontrola pozytywna: zła liczba komend w filmie daje czerwień.
- Stare pisma: `git grep -il "kalam\|hanken" -- docs/zasoby/film` zwraca 0 plików, na commicie sprzed etapu 7.
- Trivy: przed 1 CRITICAL, 3 HIGH, 5 MEDIUM; po 0 CRITICAL, 0 HIGH, 5 MEDIUM; nowych 0.
- Tester (subagent, Opus) zrozumiał z samego filmu, czym jest RelAI, dla kogo i skąd go wziąć. Bez wysokich. Poprawione: większe zbliżenia i przygaszona druga kolumna (telefon, ucięte zdania czatu), jeden wynik
  limitu w pasku i w Kosztach, napis o koszcie bez obietnicy etapu, „pomocnicy AI”, krótszy początek, angielszczyzna. Zostają słowa samego panelu (niżej).
- Recenzent (subagent, Opus): bez wysokich, 3 średnie i 6 niskich, wszystkie poprawione. Najważniejsze: kafel „najbliższy limit” zawsze mówił o tygodniu, a zmiana dnia bez przesunięcia kotwicy przechodziła na zielono.
- Wydanie: hook `pre-push` przepuścił tag, sumy MP4 na GitHubie równe lokalnym, `release-verify` 4.1.0 zgodny (2170 plików, 0 rozjazdów). Workflow strony i testów zielone. Pod publicznym adresem oba odtwarzacze
  grają film z `v4.1.0` (93 s, 1920 px) i mówią prawdziwy czas i rozmiar. Strona główna nie prowadzi do filmu.
- Katalog roboczy E7: przed 304 pliki i 92 MB, po 0. Skasowane też pliki wydania (43 MB), rendery (390 MB), `node_modules` filmu (718 MB) i katalogi `remotion-v4.0.535-*` w `%TEMP%`. Czternaście
  katalogów `relai-esm-*` i `relai-pokaz` w `%TEMP%` nie są z tego etapu i zostają.

**Świadomie odłożone:**

- Słowa panelu, które myliły testera (Koszty bez „zostało”, „2 z 6”, „E4 z E6”, „limit planu”, „week limit”): panel był poza zakresem, lista w `STATE.md`, „Co dalej”.
- Propozycja numeru wydania liczy „feat” strony jako zmianę pluginu, gdy commit dotknie też README: wydanie dostało 4.1.0, choć plugin działa jak 4.0.0. Notatki wydania mówią to wprost.
- Prawdziwy telefon i Safari: film niesprawdzony.

**Do zrobienia przez człowieka:**

- Restart aplikacji albo `/reload-plugins`, żeby otwarte sesje wzięły `relai` 4.1.0.

### 2026-12-28 — SLOWNIK_RZEMIOSLA E1 zamknięty: kopia skilla działa w pierwszej turze Claude Code

Autor: RelAI (Opus 5.6) + Lukasz

**Zrobione:**

- [POMIAR_E1.md](plany/SLOWNIK_RZEMIOSLA/POMIAR_E1.md): bramka planu przechodzi, aneks nie jest potrzebny. Katalogi dla E2: `.claude/skills/`, `.agents/skills/`, `.cursor/skills/`.
- [PROMPT_ETAP_2.md](plany/SLOWNIK_RZEMIOSLA/PROMPT_ETAP_2.md), pułapka P-104, lekcje L-0438 i L-0439. Ryzyko SR1 z wysokiego na średni.
- Sprostowanie do planu: CLI Cursora jest na maszynie (`%LOCALAPPDATA%/cursor-agent`, 2026.09.02), brakuje tylko logowania.

**Zweryfikowane — jak dokładnie:**

- Claude Code 2.1.355, `claude -p` na Opus 5.6, bez ustawień użytkownika. Kontrola: z kopią skill na liście i wywołany, bez kopii nie ma go wcale. Hook startu z `reloadSkills` 6 z 6, bez niego 0 z 6;
  wynik nie zależy od tego, czy `.claude/skills/` istniało.
- W trakcie sesji (9 sesji) i w worktree (8 sesji): kopia dodana między turami działa, gdy katalog był przy starcie, inaczej dopiero po `/reload-skills`. Worktree z kopią z głównego drzewa nie może czytać `references/`.
- Codex 0.179.0: `codex debug prompt-input`, 7 sesji `codex exec` i zapis żądania na lokalnym serwerze. Kopia z hooka jest widoczna dopiero przy następnym starcie, kopia dodana między turami od następnej tury.
  Wywołany po nazwie skill działa; sam nie włączył się w żadnej z 6 prób na jednej prośbie.
- Prywatny skill, `config.toml` i `hooks.json` Codeksa: sumy takie same przed i po.
- Testy: pełny zestaw jednostkowy, 21 komend, 0 porażek po powtórce. Film padł za pierwszym razem (21 z 22), bo jego `node_modules` skasowano przy zamknięciu NOWY_WYGLAD; po `npm ci` 22 z 22, paczki znów usunięte.
- Katalog roboczy E1: przed 95 plików i 2,1 MB, po 0. Skasowane też 56 pozycji `%TEMP%/relai-slownik-e1-*` (127 MB, w tym próbny plugin `relai-slownik-e1-plugin`) i 39 katalogów transkryptów sesji próbnych.
  Wpisów zaufania w Codeksie nie było.

**Świadomie odłożone:**

- Cursor na żywo: decyzja Łukasza „Pomiń Cursora”, próba przechodzi do E4. W pomiarze jest tylko odczyt kodu.
- Hook próbny w prawdziwej sesji Codeksa: wymagałby ręcznego zaufania hooka (P-054).
- Samoczynne włączanie w Codeksie: 0 z 6 to sygnał dla E4, nie wynik E4.

**Do zrobienia przez człowieka:**

- Worktree utworzony przez aplikację desktop: sprawdzenie, czy skill jest na liście (w E2, na prawdziwej kopii).
  *(rozstrzygnięte 2026-12-28 — sprawdzone w E5: od 4.2.1 skill jest na liście)*
- Cursor: zalogowanie CLI `agent` albo ręczna próba w aplikacji (przed E4).
  *(rozstrzygnięte 2026-12-28 — Łukasz zostawił pomiar otwarty, pozycja w `docs/STATE.md`, „Co dalej”)*

### 2026-12-28 — SLOWNIK_RZEMIOSLA E2 zamknięty: jeden wiersz ustawień daje albo zabiera skill

Autor: RelAI (Opus 5.6) + Lukasz

**Zrobione:**

- `core/optional-skills/craft-anchors/`: treść prywatnego skilla z jedną zmianą. Krok czytający dziennik Codeksa ma wyjście, gdy brakuje dostępu. Prywatnych preferencji w nim nie ma.
- `core/process/craft-vocabulary.js`: odczyt wiersza `Słownik rzemiosła`, kopia, odświeżenie, usunięcie oraz polecenia `on`, `off` i `status`. Kopia narzędzia i źródło skilla jadą do `.claude/relai/` projektu.
- Hooki startu trzech adapterów uzgadniają kopię z wierszem. Hook Claude Code oddaje JSON z `reloadSkills` tylko wtedy, gdy zmienił kopię; każdy inny start daje ten sam tekst co dotąd.
- Cursor korzysta z kopii w `.agents/skills/`, gdy ją zastanie, i sam ją odświeża.
- Manifest, mapa wydania (nowy wiersz `skill-opcjonalny`), walidator, `docs/TESTY.md`, `docs/ARTEFAKTY.md`, uwaga w statusie LEKKA_INSTALACJA, [PROMPT_ETAP_3.md](plany/SLOWNIK_RZEMIOSLA/PROMPT_ETAP_3.md).

**Zweryfikowane — jak dokładnie:**

- Testy modułu: 21, z tego 19 czerwonych na zaślepce i 21 zielonych po napisaniu kodu. Osiem mutacji, wszystkie zabite.
- Dowód negatywny SR2: suma całego katalogu bez znacznika jest ta sama po „włączony”, „wyłączony”, starcie hooka i obu poleceniach narzędzia, w trzech adapterach. Kontrola pozytywna w tym samym teście kasuje kopię ze znacznikiem.
- Claude Code 2.1.355, `claude -p` na Opus 5.6 z tym drzewem jako `--plugin-dir`, 7 sesji. Skill na liście i wywołany w pierwszej turze 4 z 4: bez `.claude/skills/`, z nim i w dwóch świeżych worktree; `references/` czytane bez odmowy.
  Po „wyłączony” kopia i pozycja znikają, bez wiersza nic nie powstaje.
- Kontekst startu z transkryptów: 4002 znaki i, po pominięciu liczby skopiowanych plików, ta sama suma w siedmiu sesjach, w tym jednej na kodzie sprzed zmiany. Próg cięcia długiego kontekstu jest wspólny dla tekstu i JSON (P-104 pkt 7).
- Projekt bez wiersza: kolejny start identyczny co do znaku w trzech hookach. Pierwszy różni się tylko liczbą skopiowanych plików, 61 zamiast 52, bo doszło narzędzie i osiem plików źródła skilla.
- Codex 0.179.0, `codex debug prompt-input`: po hooku jest nowa pozycja z projektu, po „wyłączony” znika. W pierwszej turze jej nie ma, dlatego hook podaje modelowi ścieżkę do `SKILL.md`.
- `git status` projektów próbnych nie pokazuje kopii. Prywatny skill: osiem plików, sumy bez zmian.
- Ocena wpływu przed testami (subagent) znalazła atrapę bez nowego modułu (L-0440), zbędne kasowanie wspólnej kopii przy dowiązanych katalogach w Cursorze i braki w mapie testów. Wszystko poprawione.
- Testy: pełny zestaw zamknięcia, 21 komend z `record`, 0 porażek. Walidator i `release-check` zielone, 0 plików poza mapą.
- Katalog roboczy E2: przed 62 pliki i 0,7 MB, po 0. Skasowane też 20 pozycji `%TEMP%/relai-slownik-e2-*` (145 MB, w tym worktree `relai-slownik-e2-baza`), 13 katalogów transkryptów i `node_modules` filmu.

**Świadomie odłożone:**

- Do E5: README ma mówić, że przed odinstalowaniem pluginu wyłącza się słownik. Deinstalator Cursora kopii nie usuwa.
- Na maszynie Łukasza Codeks pokaże dwie pozycje `craft-anchors`, dopóki istnieje prywatna kopia; znika ona w E5.
- `AGENTS.md` ma starszą linię aktywnego planu niż `CLAUDE.md`; synchronizacja czeka na zgodę.

**Do zrobienia przez człowieka:**

- Worktree utworzony przez aplikację desktop: sprawdzenie listy skilli po wydaniu, w E5. Dziś aplikacja ładuje wersję bez tego mechanizmu.
  *(rozstrzygnięte 2026-12-28 — sprawdzone w E5: w 4.2.0 brak na liście, od 4.2.1 jest)*

### 2026-12-28 — SLOWNIK_RZEMIOSLA E3 zamknięty: jedno pytanie, dwie frazy i przycisk

Autor: RelAI (Opus 5.6) + Lukasz

**Zrobione:**

- Pytanie tak/nie o słownik rzemiosła w trzech miejscach: po wygenerowaniu nowego projektu, po `/relai-adopt` i w `/relai-update`. Pada tylko wtedy, gdy wiersza nie ma ani w projekcie, ani globalnie.
  W `/relai-update` stoi przed dziennikiem i commitem, żeby odpowiedź nie zostawała poza nimi (L-0441).
- Frazy „włącz słownik rzemiosła” i „wyłącz słownik rzemiosła” z angielskimi odpowiednikami, w trzech adapterach. Trzy pytania startowe bez zmian; aneks do D-20 w [DECYZJE.md](DECYZJE.md).
- `SPEC_USTAWIENIA`, `SPEC_KOMENDY`, [KOMENDY.md](KOMENDY.md), wersje w `docs/ARTEFAKTY.md`, mapa w `docs/TESTY.md`.
- Panel, zakładka „Pomoc”: sekcja „Słownik rzemiosła” ze stanem i przyciskiem, karta z tym, co się stanie, wynik po „Tak”.
- [PROMPT_ETAP_4.md](plany/SLOWNIK_RZEMIOSLA/PROMPT_ETAP_4.md), lekcje L-0441 i L-0442, pułapka P-105.

**Zweryfikowane — jak dokładnie:**

- Na żywo, Claude Code 2.1.355, `claude -p` na Opus 5.6 z tym drzewem jako `--plugin-dir`; skrypt odpowiadał wyłącznie na `AskUserQuestion`. Nowy projekt: trzy pytania razem, słownik osobno po generacji. „Tak” daje wiersz `włączony` i kopię, „nie” daje wiersz `wyłączony` bez kopii.
- Pytanie pada raz: następna sesja, `/relai-update` i `/relai-adopt` w projekcie z wierszem milczą, tak samo przy wierszu tylko globalnym. Projekt bez wiersza: `/relai-update` pyta raz, drugi przebieg milczy.
- Pierwsza próba projektu bez wiersza nie dała wyniku: model uznał sesję za nieinteraktywną, a mój skrypt odmówił mu `echo`. Powtórka z węższą odmową i z jawną informacją, że odpowiada skrypt, przeszła.
- Sesja nieinteraktywna bez wiersza: brak pytania i brak wiersza.
- Fraza i przycisk: ten sam wiersz i ta sama suma kopii po „włącz”, ten sam wiersz i brak kopii po „wyłącz”.
- Panel w działającej aplikacji, projekt polski i angielski: karta, „Tak”, wynik, wiersz i kopia na dysku; zrzuty `SLOWNIK_RZEMIOSLA_E3_*` w `docs/zasoby/PANEL_RELAI/zrzuty/`.
  Na czas próby zainstalowany panel 0.27.0 był za zgodą Łukasza podmieniony na wersję z repo. Potem przywrócony, 188 plików identycznych z kopią.
- Sekcja „Paczka dokładnie trzech pytań (D-20)”: suma przed i po ta sama.
- Ocena wpływu przed testami (subagent) znalazła podwójne tłumaczenie „Zapis”, polski tytuł karty w projekcie angielskim, zapis odpowiedzi po commicie i luki w mapie testów. Wszystko poprawione (L-0442).
- Testy sekcji z `record`: mod panel za pierwszym razem 35 porażek (klucz na `Text`, brak nowego słownika w teście języka), po poprawce 1700 z 1700; pozostałe sekcje bez porażek.
- Pełny zestaw zamknięcia: 21 komend z `record`, 0 porażek. Walidator, generator skilli Codeksa, zgodność kopii wspólnego kodu i `release-check` zielone.
- Katalog roboczy E3: przed 264 pliki i 6 MB, po 0. Skasowana też zawartość dziewięciu projektów `%TEMP%/relai-slownik-e3-*` (`adopt`, `brak`, `en`, `glob`, `home`, `kopie`, `nie`, `nieint`, `tak`; 695 plików, 9 MB),
  siedem katalogów transkryptów (16 plików, 7 MB) i `node_modules` filmu. Zostały dwa puste foldery, `-tak` i `-en`: trzymają je otwarte sesje aplikacji.

**Świadomie odłożone:**

- **Pytanie po udanej adopcji nie było sprawdzone na żywo**, tylko testem tekstu komendy. Próba utknęła na kopii zapasowej, której skrypt odmówił; szersze uprawnienia zablokował tryb auto, a Łukasz wybrał „Pomiń”.
- Przebieg panelu na starym silniku 2.1.295: przed wydaniem, w E5.
- Do E5: nowe numery dostają `relai`, `relai-panel` i cztery mody z kopią wspólnego kodu (`relai-progress`, `relai-cache-keeper`, `relai-input-router`, `relai-model-router`).
- Skrypty zrzutów w `docs/zasoby/PANEL_RELAI/narzedzia/` nie znajdują okna aplikacji (P-105). Poprawione tylko w kopii roboczej.
- `POMIAR_E1.md` i zmiany w `PROMPT_ETAP_1.md` z E1 nadal nie są w gicie; to osobny commit.
- `AGENTS.md` różni się od `CLAUDE.md` w „Stanie prac”, a `docs/USTAWIENIA.md` ma 6,2 KB przy progu 6 KB. Oba czekają na zgodę.
- Sesja szła na `/effort medium`, choć prompt zalecał `high`.

**Do zrobienia przez człowieka:**

- Decyzja, kto mierzy Cursora: Łukasz w aplikacji czy sesja przez CLI `agent` po zalogowaniu (przed E4).
  *(rozstrzygnięte 2026-12-28 — nikt; Cursor pominięty w E4 decyzją Łukasza)*

### 2026-12-28 — SLOWNIK_RZEMIOSLA E4 zamknięty: słownik włącza się sam w Claude Code, w Codeksie nie zawsze

Autor: RelAI (Opus 5.6) + Lukasz

**Zrobione:**

- Zestaw w `core/evals/triggers.json`: 6 próśb i 4 kontrolne, z progiem zapisanym przed pomiarem. Projekt próbny `core/evals/fixtures/slownik` z wierszem „włączony”.
- `core/tools/eval-triggers.js` zapisuje, czy mierzony skill był na liście sesji. Gdy go nie było, brak wywołania to „nie zmierzono”, a nie wynik.
- [POMIAR_E4.md](plany/SLOWNIK_RZEMIOSLA/POMIAR_E4.md), [PROMPT_ETAP_5.md](plany/SLOWNIK_RZEMIOSLA/PROMPT_ETAP_5.md), lekcje L-0443 i L-0444. Linia „Aktywny plan” w `AGENTS.md` zrównana z `CLAUDE.md`.

**Zweryfikowane — jak dokładnie:**

- Claude Code 2.1.355, Sonnet 5.6 i Opus 5.6, 60 sesji: prośby 36 z 36, kontrolne 0 z 24, „nie zmierzono” 0. Skill na liście w każdej sesji. Koszt według CLI 21,44 USD, na subskrypcji.
- Kontrola: przed sesją kopii nie ma, po niej jest ze znacznikiem RelAI. Ten sam projekt bez wiersza nie dostaje kopii ani pozycji na liście.
- Codex 0.179.0, `gpt-6.2-sol`, sama kopia projektowa, 30 przebiegów: prośby 15 z 18, kontrolne 0 z 12. `craft-p6` (przeróbka opisu do Midjourney) 1 z 3, więc próg nie przechodzi. Łukasz przyjął ten wynik.
- Codex z prywatną kopią obok, 30 przebiegów i jedna powtórka: prośby 18 z 18, kontrolne 1 z 12. Zawsze czytał kopię projektową.
- Opis skilla bez zmian: Codex go modelowi nie wysyła, a w Claude Code próg przeszedł.
- Ocena wpływu przed testami (subagent) wskazała, że nowe pole nie wpływało na werdykt, a test zestawu nie sprawdzał markera projektu. Oba poprawione.
- Testy sekcji z `record`: Rdzeń procesu 670, Panel rdzenia 429, Spójność adapterów 3, bez porażek. Pełny zestaw zamknięcia: 21 komend, 0 porażek. Walidator, `test-scope.js check` i `release-check` zielone.
- Katalog roboczy E4: przed 176 plików i 3,1 MB, po 0. Skasowane też 65 projektów `%TEMP%/relai-slownik-e4-*` (`z-wierszem`, `bez-wiersza`, `codex-lista` i 62 `codex-<seria>-<prośba>-r<n>`; 2269 plików, 10 MB),
  transkrypty sesji próbnych Claude (66 plików, 36 MB) i `node_modules` filmu.

**Świadomie odłożone:**

- **Cursor niesprawdzony** („Start, bez Cursora”); bramka przeszła do E5.
- Hook podpowiadający skill w Codeksie: nie powstaje, decyzja Łukasza.
- Dlaczego E1 dał w Codeksie 0 z 6: nie mierzyłem. Inna była i nazwa skilla, i prośba.
- Zapisy sesji próbnych Codeksa zostały w `~/.codex/sessions/2026/12/28/`.
- `docs/USTAWIENIA.md` ma 6,2 KB przy progu 6 KB; rotacja czeka na zgodę.

**Do zrobienia przez człowieka:** —

### 2026-12-28 — SLOWNIK_RZEMIOSLA E5 w toku: 4.2.0 wydane, skill niewidoczny w worktree z aplikacji

Autor: RelAI (Opus 5.6) + Lukasz

**Zrobione:**

- Wydane: RelAI 4.2.0, relai-panel 0.28.0, relai-progress 0.11.0, relai-cache-keeper 0.18.0, relai-input-router 0.5.0, relai-model-router 0.4.0. Zainstalowane u Łukasza.
- Słownik włączony globalnie. Prywatna kopia usunięta, backup w katalogu backupów pod nazwą craft-anchors_2026-12-28.
- Próbna linia z katalogiem kopii w .worktreeinclude tego repo, bez commita. Kodu mechanizmu nie zmieniono.

**Zweryfikowane — jak dokładnie:**

- Pełny zestaw zamknięcia: 21 komend, 4353 testy, 0 porażek. Na silniku 2.1.295 te same porażki co w 4.1.0; Łukasz to przyjął.
- Sześć pluginów w pliku instalacji zgodnych z tagami, każdy sprawdzony świeżą sesją.
- Wydana wersja z wiersza poleceń, 2.1.355 i 2.1.358: projekt z „tak” i worktree gita mają skill w pierwszej turze, projekt z „nie” nie ma kopii ani pozycji na liście.
- Worktree z aplikacji desktop, silnik 2.1.358, jedna sesja: kopia na dysku, skilla nie ma na liście w pierwszej ani drugiej turze. Hook oddał prośbę o przeładowanie 1,8 s przed zbudowaniem listy. Punkt Weryfikacji nie przeszedł.

**Świadomie odłożone:**

- Aneks A i wydanie 4.2.1: dopiero po wyniku próby z .worktreeinclude. Łukasz wybrał „Aneks i poprawka”.

**Do zrobienia przez człowieka:**

- Uruchomienie próby 2 w świeżym worktree z aplikacji.
  *(rozstrzygnięte 2026-12-28 — próba 2 i próba na wydanej 4.2.1 przeszły)*

### 2026-12-28 — SLOWNIK_RZEMIOSLA zamknięty: słownik rzemiosła wydany w 4.2.0 i 4.2.1

Autor: RelAI (Opus 5.6) + Lukasz

**Zrobione — dowiezione vs plan:**

- Miało powstać: skill `craft-anchors` jako komponent opcjonalny, bez śladu po „nie”. Powstało: kopia sterowana wierszem ustawień, jedno pytanie, dwie frazy, przycisk w „Pomocy”, opis w README.
- Poza planem doszedł Aneks A: linia kopii w `.worktreeinclude`, bo w 4.2.0 nowy worktree z aplikacji nie miał skilla na liście. Wydane w RelAI 4.2.1 z `relai-panel` 0.28.1.
- Porządek u Łukasza zrobiony: słownik włączony globalnie, prywatna kopia usunięta, backup został.
- Przepadło: pomiar w Cursorze. Codex zostaje poniżej progu z planu (15 z 18), co Łukasz przyjął w E4.
- Plan przeniesiony do [archiwum](archiwum/plany/SLOWNIK_RZEMIOSLA/STATUS.md), aktywny jest LEKKA_INSTALACJA (wybór Łukasza). Ryzyka SR1 i SR2 zamknięte, lekcje L-0445 i L-0446, P-104 z ósmym punktem.

**Zweryfikowane — jak dokładnie:**

- Worktree z aplikacji, po jednej sesji: 4.2.0 bez skilla w dwóch turach, z próbną linią i na wydanej 4.2.1 skill na liście od pierwszej tury, `git status` czysty.
- 4.2.1: pełny zestaw zamknięcia, 21 komend, 4363 testy, 0 porażek; bramka wydania z kodem 0; na GitHubie zielone testy i wdrożenie strony. Panel na 2.1.295: te same 5 porażek co wcześniej.
- `relai` i `relai-panel` w pliku instalacji zgodne z tagami (`release-verify.js`).
- Ocena wpływu Aneksu A (subagent) znalazła, że błąd zapisu linii wyłączyłby przeładowanie skilli, a panel milczał o zmianie widocznej dla gita. Poprawione z testami.
- Skan Trivy: HIGH tylko w celowo starych plikach próbnych `trivy-scan/evals/`; pakiety filmu bez znalezisk. Nowych ryzyk brak.
- Katalog roboczy: przed E5 74 pliki i 1942 KB, `WYDANIE/4.2.0` 7 plików i 17 KB, `WYDANIE/4.2.1` 2 pliki i 9 KB; po 0. Projekty `%TEMP%/relai-slownik-e5-*` (`frazy-claude`, `frazy-codex`, `cache-tak`, `cache-nie`,
  `cache-tak-worktree`, `zywa-*`, `strumien-*`, `baza`) i `node_modules` filmu też skasowane.

**Świadomie odłożone:**

- Cursor, pierwsza sesja aplikacji w zwykłym folderze, pytanie po udanej adopcji i projekt w podfolderze repozytorium: [STATE.md](STATE.md), „Co dalej”.
- `docs/USTAWIENIA.md` ma 6,2 KB przy progu 6 KB; rotacja czeka na zgodę.
- Zostały `%TEMP%/relai-slownik-e3-tak` i `-en` oraz trzy sesje próbne z worktree; do sprzątnięcia po zgodzie.

**Do zrobienia przez człowieka:**

- Restart aplikacji albo `/reload-plugins`, żeby otwarte sesje wzięły `relai` 4.2.1.

### 2026-12-28 — Hook startu nie czeka już na skan plików roboczych

Autor: RelAI (Opus 5.6) + Lukasz

**Zrobione:**

- Start sesji pokazuje ostatni zapisany pomiar z datą (`.claude/relai/artefakty-start.json`, poza gitem), a nowy uruchamia w osobnym procesie. Zmiana jest w rdzeniu, więc obejmuje Claude Code i Cursora; Codex tego skanu nie woła.
- Kasowanie i „zachowaj” w `/relai-clean` od razu odświeżają zapisany wynik. Bramka ochronna i asercje kasowania bez zmian.
- Pierwszy start w projekcie milczy, a po ręcznym skasowaniu plików jeden start może podać stare liczby.
- `SPEC_USTAWIENIA.md` wersja 29, `SPEC_KOMENDY.md` wersja 17, akapit w `KOMENDY.md`.

**Zweryfikowane — jak dokładnie:**

- Stary i nowy hook na przemian na klonach repozytorium, po 8 przebiegów: mediana 1311 i 283 ms. Cel „poniżej 250 ms” nieosiągnięty; największa część reszty to wywołania `git`.
- Dwie sesje `claude -p` w projekcie próbnym: pierwsza bez linii, druga z linią z pomiaru pierwszej, więc Claude Code nie zabija osobnego procesu.
- Testy z planu zakresu: 1165, 0 porażek (rdzeń procesu 688, panel rdzenia 430, Codex 33, spójność 3, Cursor 11).
- Ocena wpływu (subagent) wykryła okno konsoli `git` przy każdym starcie i brak zapisu przy pierwszym starcie bez `.claude/relai`; oba poprawione z testami.

**Świadomie odłożone:**

- Cursor sprawdzony tylko testem hooka, nie żywą sesją. Zmiana niewydana.

### 2026-12-28 — Szybsze testy: rdzeń, kontrola wydania i mod panel

Autor: RelAI (Opus 5.6) + Lukasz

**Zrobione:**

- `release-check.test.js` podzielony na pięć plików, a repozytorium próbne powstaje raz na plik i jest kopiowane dla każdego testu.
- Ekrany panelu po angielsku (części A, B i C) biegną w dziesięciu plikach zamiast w trzech. Treść testów bez zmian; nowe testy pilnują, że żadna część tabeli nie wypadła.
- `core/tools/mod-test.js`: wybrane pliki testów moda w trakcie pracy. Etap nadal zamyka pełny zestaw. Opis w [TESTY.md](TESTY.md), pułapka P-106.

**Zweryfikowane — jak dokładnie:**

- Rdzeń procesu: 113–147 s przed, 44–51 s po. Testy wydania w tym zestawie: 141 s przed, 30 s po.
- Mod panel: 96–115 s przed (przebiegi z 24–28 grudnia), 83–88 s po, 1700 testów w obu. Jeden lub dwa pliki przez `mod-test.js`: 17 s.
- `release-check.js`: 158 s (rdzeń 56 s, panel 98 s). Wcześniejsze 278–328 s obejmowały też inne zestawy, więc to nie jest czyste porównanie.
- Nazwy testów rdzenia sprzed zmiany są w nowym zestawie wszystkie; żadna linia testu nie zginęła poza nagłówkami pętli.
- Testy z planu zakresu: 2829, 0 porażek (rdzeń procesu 693, panel rdzenia 433, spójność 3, mod panel 1700). Czasy mierzone z grą działającą w tle.
- W pomiarze kontroli wydania padł raz jeden test rdzenia, bez zapisanej nazwy; powtórka tego samego zestawu i późniejszy przebieg rdzenia były zielone. Prawdopodobna przyczyna: równoległe polecenie `git add` w tym samym repozytorium.

**Świadomie odłożone:**

- Pamięć wyników w `release-check.js`: bramka wydania ma za każdym razem naprawdę uruchomić testy, a po podziale rdzeń trwa niecałą minutę.
- Dalsze przyspieszenie panelu: silnik ładuje cały mod przy każdym teście (P-106), więc dałoby je dopiero mniej testów albo lżejszy mod.
- Typów nie sprawdziłem, `tsc` nie jest zainstalowany.

### 2026-12-28 — Aneks B do planu LEKKA_INSTALACJA: baza 4.2.1 i nowy zakres E2

Autor: RelAI (Opus 5.6) + Lukasz

**Zrobione:**

- Aneks B w [planie](plany/LEKKA_INSTALACJA/PLAN.html), sekcja 10, po zgodzie Łukasza („Dopisz aneks”). Baza pomiaru to `v4.2.1` (`eef1f42`) zamiast `v3.12.0`.
- E2 zmienia zakres (wybór Łukasza: „Porządek we wpisach”): raport o tym, kto trzyma stare wersje, usunięcie wpisów nieistniejących folderów po „tak” i polecenia aktualizacji dla istniejących projektów.
- `PROMPT_ETAP_1.md` przepisany na nową bazę, `STATUS.md`, `STATE.md`, `CLAUDE.md` i `AGENTS.md` zaktualizowane.

**Zweryfikowane — jak dokładnie:**

- Drzewo tagu `v4.2.1`: 2203 pliki, 118,2 MB; warstwa do przeniesienia 587 plików, 5,6 MB (`git ls-tree`).
- Cache na maszynie Łukasza: 12 wersji, 1478 MB. Wersje bez wpisu mają plik `.orphaned_at`, a 3.10.0 i 3.11.x zniknęły bez naszego udziału. Założenie planu, że Claude Code sam nie kasuje starych wersji, było więc nieprawdziwe.
- Wpisów `relai@relai` jest 25, z tego 11 prowadzi do nieistniejących folderów. Tylko odczyt, w profilu użytkownika nic nie zmienione.

**Świadomie odłożone:**

- Sposób usunięcia wpisu nieistniejącego folderu (polecenie `plugin uninstall` albo zmiana `installed_plugins.json`) nie jest sprawdzony; ustala go początek E2.
- E1 rusza w świeżej sesji.

### 2026-12-28 — LEKKA_INSTALACJA E1: aktualizacja na podkatalog `plugin/` przechodzi

Autor: RelAI (Opus 5.6) + Lukasz

**Zrobione:**

- [POMIAR_E1](plany/LEKKA_INSTALACJA/POMIAR_E1.md) z werdyktem **PRZECHODZI**: instalacja 4.2.1 po `plugin update` ładuje się z `plugin/`, waży 5,7 MB zamiast 118,5 MB.
- [PROMPT_ETAP_2](plany/LEKKA_INSTALACJA/PROMPT_ETAP_2.md), E2 gotowy do startu. Lekcja L-0447, pułapka P-107. Ryzyko I1 spada z wysokiego na niskie, zostaje otwarte do E5.
- Commit `a091824` z Aneksem B przed startem etapu, po „Zaczynamy” Łukasza.

**Zweryfikowane — jak dokładnie:**

- Świeże sesje `claude -p` na 2.1.358: po instalacji, po samym odświeżeniu marketplace, po aktualizacji i po instalacji od zera. W każdej 16 komend, 4 skille, 4 agentów, hook startu i `bash-guard`.
  Sesja bez próbnego pluginu pokazała zera, więc czytnik umie wykryć brak.
- Wszystkie 15 skryptów hooków z obu wersji na tych samych danych (29 uruchomień): różni się tylko linia o wersji. Kopia bez `core/` dała inny wynik w 20 z 29.
- Zgody Łukasza na kroki w `~/.claude`: instalacja A „Tak”, aktualizacja B „Tak”, instalacja C „Tak”, sprzątanie profilu „Tak”, pliki robocze „Tak”.
- Po sprzątaniu 25 wpisów `relai@relai` ma tę samą treść co przed pomiarem, a `relai-pomiar` nie ma na liście marketplace ani w cache.
- Pełny zestaw jednostkowy, 21 komend z `record`: 20 zielonych. Zestaw rdzenia miał w przebiegu równoległym jedną porażkę (limit czasu w `start-hook-cost.test.js`), a uruchomiony osobno 693 z 693.
  **Film: 21 z 22**, test muzyki pada, bo w `docs/zasoby/film/zrodla` nie ma `node_modules` (wymóg z `docs/TESTY.md`). Etap nie zmienił kodu.
- Katalog roboczy E1: 40 plików, 1,2 MB przed, 0 po. Spoza niego skasowane: `relai-pomiar-g1-marketplace`, `-projekt`, `-projekt-c`, `-serwer`, `-bez-core` w `os.tmpdir()` (ok. 211 MB),
  cache i klon `relai-pomiar` (ok. 320 MB) oraz dwa foldery transkryptów prób.

**Świadomie odłożone:**

- Dwa wpisy 3.8.0 wskazują ten sam folder co inne wpisy, tylko inną wielkością liter, a mody mają własne martwe wpisy. Aneks B o tym nie mówi, więc E2 zaczyna od pytania do Łukasza.
- Zakres `user` na prawdziwej instalacji sprawdza E5, niewydany hook startu z `main` — E3.
- `declinedPlugins` w `~/.claude.json` ma wzmiankę o próbnym pluginie. Plikiem zarządza Claude Code, więc zostaje.

**Do zrobienia przez człowieka:** —

### 2026-12-28 — LEKKA_INSTALACJA E2: martwe wpisy instalacji usunięte, narzędzie gotowe do wydania

Autor: RelAI (Opus 5.6) + Lukasz

**Zrobione:**

- `core/process/install-entries.js`: `raport` pokazuje, kto trzyma którą wersję pluginów `@relai`, a `usun` kasuje wpisy nieistniejących folderów. Samo pisze tylko kopię w `~/.claude/relai/kopie/`; wpis usuwa `claude plugin uninstall`.
  Jeden samowystarczalny plik jak `crew.js`, bez osobnego narzędzia w `core/tools/`, bo hook startu kopiuje go do projektów.
- `/relai-clean` w wersji 3: osobna grupa „wpisy instalacji” i polecenia aktualizacji istniejących projektów. Kopia Codeksa wygenerowana, Cursor bierze ten sam plik.
- Kokpit `relai-mods`: przycisk „Posprzątaj” z kartą „Tak / Nie”, po polsku i po angielsku. Uruchamia narzędzie wyłącznie z zainstalowanego pluginu `relai`, nigdy z folderu sesji.
- Decyzje Łukasza: zakres „relai i mody @relai”; wpisy powtórzone inną wielkością liter „Tylko pokazać w raporcie”.
- Pułapka P-108, lekcja L-0448, [PROMPT_ETAP_3](plany/LEKKA_INSTALACJA/PROMPT_ETAP_3.md).

**Zweryfikowane — jak dokładnie:**

- Pomiar CLI na podstawionym profilu (2.1.355 i 2.1.358): `plugin uninstall alfa@probny --scope local` z innego folderu → kod 1, „is not installed in local scope”; z odtworzonego pustego folderu → kod 0, „Successfully uninstalled”,
  wpis znika, w folderze nic nie powstaje. Tak samo dla skasowanego worktree w repozytorium i dla zakresu `project`. Bezpośredni zapis `installed_plugins.json` nie był potrzebny.
- Przebieg u Łukasza po „Tak, usuń 74 wpisy”: 74 wpisy z 11 folderów usunięte w 74 s. Osobny skrypt porównał plik przed i po: 177 → 103 wpisy, wszystkie 103 identyczne, podmieniona wersja wykryta, martwych 0, `settings.json` bez zmian.
  Kopia: `~/.claude/relai/kopie/installed_plugins-2026-12-28T22-30-04-470Z.json`.
- Testy narzędzia: 39 zaliczonych, 1 pominięty (tylko macOS i Linux). Mod mods: 127 na 127. `plugin validate mods`: „Validation passed with warnings”; ostrzeżenia tych samych rodzajów były przed zmianą, doszło ich siedem.
- Ocena wpływu przez subagenta przed testami rdzenia. Poprawione po niej: dyski wymienne i punkty montowania, limit czasu przed kolejnym folderem, język poza nową sekcją, trzy brakujące testy, wiersz w `docs/TESTY.md`.
- Pełny zestaw jednostkowy, 21 komend z `record`: 20 zielonych. **Film: 21 z 22**, ta sama porażka co w E1 (brak `node_modules` w `docs/zasoby/film/zrodla`); decyzja: „Zamknij, porażka zastana”.
  Jeden z późniejszych przebiegów równoległych dał porażkę w teście hooka Cursora („Cursor nie uruchomil pomiaru”). Potem `start-hook-cost.test.js` osobno trzy razy 18 na 18, a cały rdzeń 735 zaliczonych, 0 porażek; przyczyna nieustalona, podejrzenie: obciążenie maszyny.
- Katalog roboczy E2: ok. 80 plików, 1,4 MB przed, 0 po. Spoza niego skasowany `relai-wpisy-pomiar` w `os.tmpdir()` (43 pliki, 33 KB). Zgoda: „Tak, skasuj oba”.

**Świadomie odłożone:**

- Siedem wpisów istniejących folderów zapisanych inną wielkością liter zostaje; relai 3.8.0 trzymają tylko one (120 MB).
- Projekty na starszych wersjach czekają na aktualizację; polecenia daje `raport`. Żadnego nie uruchomiłem.
- `SPEC_KOMENDY.md` nie wspomina jeszcze o nowej grupie; to dokumenty wydania, E5.
- Zabicie narzędzia w środku wywołania CLI zostawia pusty folder, a jego wpis wygląda wtedy na żywy. Limit czasu zmniejsza to ryzyko, ale go nie usuwa.

**Do zrobienia przez człowieka:**

- Obejrzeć przycisk „Posprzątaj” w kokpicie po wydaniu (E5). Teraz się nie da, bo zainstalowana wersja 4.2.1 nie ma narzędzia.
