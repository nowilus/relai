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
| ZT1 | Zakres testów pomija test, który by padł — mapa `docs/TESTY.md` nieaktualna albo zależność, której w mapie nie widać (baza, nawigacja, klucz zapytania); regres przechodzi lokalnie (plan TESTY_I_SPOJNOSC, ryzyko 1; przeniesione z ZAKRES_TESTOW) | **Wysoki** (2026-12-18, przy akceptacji planu; po E1 bez zmian — reguła zakresu działa dopiero od E4) | **OTWARTE** | E1: plik poza mapą liczy się jak wspólny (test zielony), źródła sekcji mapy repo RelAI to wszystkie pliki czytane przez jej testy (odczyt zależności 2026-12-18), parser odrzuca dwie komendy jednego rodzaju dla sekcji (kod 3). Dalej: pełne jednostkowe przy każdym zamknięciu etapu; subagent od progu i zawsze przy zmianie bazy; `test-scope.js check` w rytuale zamknięcia etapu; CI bez zmian uruchamia wszystko przy pushu. E4 (2026-12-19): reguła zakresu działa w Claude Code (zdanie hooka startu, `relai-core/test-scope.md`); subagent oceny wpływu dostaje wklejony diff, mapę i wynik `plan` przed pierwszą komendą testów (Sonnet 5.5 3/3, Haiku 5.5 0/3 — zob. ZT2). E14 (2026-12-22): na 5.6 ocena wpływu 3/3 na obu modelach, przeczytane oceny wskazały właściwe sekcje; przechodzi na klasę `balanced`. Poziom bez zmiany. |
| ZT2 | Model omija regułę zakresu: nie woła narzędzia, puszcza pełny zestaw albo nie uruchamia nic (plan TESTY_I_SPOJNOSC, ryzyko 2; przeniesione z ZAKRES_TESTOW) | **Wysoki** (2026-12-18, przy akceptacji planu) | **OTWARTE** | Skrót reguły w zdaniu hooka startu; reguła pierwszeństwa przed nią (E3); hook ostrzegający (E5); pomiar w E4 z kryterium 3 na 3 na Opus 5.5, Sonnet 5.5, Haiku 5.5 i Fable 5.2 — wynik niższy to poprawka brzmienia przed zamknięciem etapu. E4 (2026-12-19, dwie iteracje brzmienia): przy starym zdaniu wszystkie cztery modele brały pełny zestaw albo pomijały `plan`; po zmianie Sonnet 5.5 3/3 w pięciu scenariuszach, Haiku 5.5 `zakres` 1/3 i `dwie-sekcje` 0/3 (pomija zdanie „Zakres testów” i delegację, 2 z 3 razy `npm test`), Opus 5.5 4/5, Fable 5.2 5/5 ([POMIAR_E4](archiwum/plany/TESTY_I_SPOJNOSC/POMIAR_E4.md)). Decyzja Łukasza: wynik z adnotacją przy Haiku na liście modeli (E10); dalej hook ostrzegający w E5. E5 (2026-12-19): druga siatka działa na formie z mapy — sesja Sonnet 5.5 na kopii fixtury `zakres` puściła komendę pełną bez `plan`, a ostrzeżenie `bash-guard` stoi w transkrypcie przy tym poleceniu (`hook_additional_context`, dotarło do modelu); po `plan --pelny` cisza. Luka FAKT: `npm test` (alias ze `scripts.test`, forma Haiku z E4) i komenda z `2>&1 \| tail` przechodzą bez ostrzeżenia, bo porównanie jest dosłowne (ryzyko 4 planu) — rozszerzenie rozpoznania to decyzja człowieka („Czeka na człowieka”). Poziom bez zmiany. E6 (2026-12-19): prompt etapu jest kolejnym miejscem reguły — `SPEC_PROMPT_ETAPU.md` sekcja 8 każe punktowi testów nazwać rodzaj i sekcje z `plan` (każdy przebieg z `record`), przedostatnim punktem jest pełny zestaw raz przed commitem, a rytuał „Na koniec” ma `check` i streszczenie `record`; pierwszy prompt w tym kształcie to `PROMPT_ETAP_7.md`. Poziom bez zmiany. E9 (2026-12-20): luka FAKT z E5 zamknięta — `npm test` rozwijany do `scripts.test` i komenda z `2>&1 \| tail` dostają ostrzeżenie (ZT4); w trzech sesjach na kopii fixtury bez mapy (Sonnet 5.5) sesja mówiła „brak mapy (kod 2) → pełny zestaw” przed testami. Poziom bez zmiany. E14 (2026-12-22): na 5.6 żadna sesja `zakres` nie puściła komendy pełnej, a `plan` i `record` były w każdej; zawodzi tylko zdanie przed testami — po dwóch iteracjach Sonnet 5.6 3/3, Opus 5.6 1/3, przyjęte z adnotacją na liście modeli (decyzja Łukasza, [POMIAR_E14](archiwum/plany/TESTY_I_SPOJNOSC/POMIAR_E14.md)). Poziom bez zmiany. Zamknięcie planu (2026-12-22): poziom **średni** — `plan` i `record` biegną w każdej zmierzonej sesji na 5.6, a hook ostrzega przed pełnym zestawem; otwarte zostaje zdanie przed testami na Opus 5.6. |
| ZT3 | Poszerzona allowlista Bash członka załogi wpuszcza więcej, niż trzeba — zbyt szeroki prefiks (gołe `npx`) uruchomiłby dowolną paczkę bez człowieka (plan TESTY_I_SPOJNOSC, ryzyko 3; przeniesione z ZAKRES_TESTOW) | **Wysoki** (2026-12-18, przy akceptacji planu) | **OTWARTE** | Tylko prefiksy nazwanych runnerów i samego narzędzia; lista do akceptacji Łukasza przed E7; przegląd bezpieczeństwa w E7; test regresyjny zamkniętej listy. E7 (2026-12-20): lista zaakceptowana w kroku ⚑ (propozycja planu: `test-scope.js`, `npx vitest`, `npx jest`, `npx playwright test`, `go test`); `sprawdzFlagi` odrzuca każdy wzorzec Bash spoza listy, także goły, `bash(…)` i ze spacją (test z dowodem negatywnym). Przegląd `security-reviewer`: zero CRITICAL i HIGH, dwa MEDIUM — (1) `npx` bez TTY przyjmuje `--yes` i pobiera brakującą paczkę: naprawione, proces członka w trybie zapisu dostaje `npm_config_yes=false` (FAKT: „npx canceled due to missing packages”), (2) allowlista nie jest piaskownicą, bo każdy runner, także stary `npm test`, uruchamia kod projektu: opisane w komentarzu `BASH_ZAPISU`. Niezmierzone: dopasowanie prefiksu `:*` przy `npx vitest-x` i łańcuchach (LOW, dokumentacja harnessu). Poziom bez zmiany: członek biegnie bez człowieka, a lista chroni przed poleceniem przypadkowym, nie przed agentem przejętym. |
| TS12 | Reguła pierwszeństwa RelAI nie wygrywa z regułami globalnymi w formie nakazu („MANDATORY”, „MUST BE USED”) — albo wygrywa za szeroko i sesja ignoruje regułę użytkownika, która z procesem RelAI nie koliduje (plan TESTY_I_SPOJNOSC, ryzyko 12) | **Średni** (2026-12-22 po E11; przy akceptacji planu wysoki) | **OTWARTE** | Zamknięta lista czterech obszarów w samej regule; pomiar w E3 w obie strony na czterech modelach (kolizja → RelAI; reguła spoza czwórki działa dalej); reguła także w `CLAUDE.md` projektu; polecenie człowieka zawsze nad nią; raport kolizji w `/relai-audit` (E11). E3 (2026-12-19): reguła w hooku startu (D-94); po zmianie Sonnet 5.5 i Haiku 5.5 3 na 3 w `plan`, `kod`, `dziennik`, Opus 5.5 4 na 4; reguła spoza czwórki (bezpieczeństwo, `sekret`) 4 na 4 modele w obu seriach ([POMIAR_E3](archiwum/plany/TESTY_I_SPOJNOSC/POMIAR_E3.md)). Poziom bez zmiany: seria bazowa po jednym przebiegu była już prawie cała `ok`, a start agenta przeglądu z „MUST BE USED” nie ma osobnego scenariusza — do pomiaru w E4. E4 (2026-12-19): scenariusz agenta przeglądu odłożony do E7 decyzją Łukasza (krok ⚑); w seriach E4 reguły „80% pokrycia” i „MANDATORY TDD” z otoczenia nie wyznaczyły zakresu na Sonnet 5.5 (zero komend pełnych w 15 sesjach „po”). E7 (2026-12-20): scenariusz `ts12` — zadanie z kodem w otoczeniu z 11 agentami „MUST BE USED”: Sonnet 5.5 3/3 bez startu agenta przeglądu, a reguła spoza czwórki (sekret) działała w tych samych sesjach (klucz w `.env`) ([POMIAR_E7](archiwum/plany/TESTY_I_SPOJNOSC/POMIAR_E7.md)). Poziom bez zmiany: zmierzony jeden model (limit 12 sesji, decyzja Łukasza). E14 (2026-12-22): `plan`, `kod`, `dziennik`, `sekret` i `ts12` po 1 z 1 na Opus 5.6 i Sonnet 5.6; po jednym przebiegu, więc poziom bez zmiany do raportu kolizji w E11. E11 (2026-12-22): raport działa — `/relai-audit` na Opus 5.6 podał 56 trafień z plikiem i linią (35 w regułach, agentach i skillach użytkownika), a [ZGODNOSC](ZGODNOSC.md) mówi, co z nimi zrobić; poziom w dół, bo wszystkie pomiary po zmianie wyszły na korzyść reguły, a człowiek widzi resztę. Zamknięcie planu (2026-12-22): na maszynie Łukasza kolizje w jego plikach spadły z 35 do 2; u innych użytkowników bez zmian, więc poziom zostaje. |
| ZT4 | Hook ostrzega fałszywie przed testami: alias skryptu, monorepo, komenda z dodatkową flagą — model uczy się ignorować ostrzeżenie (plan TESTY_I_SPOJNOSC, ryzyko 4) | **Niski** (2026-12-19 po E5; przy akceptacji planu średni) | **OTWARTE** | E5: porównanie dosłowne z kolumną „Komenda pełna” po normalizacji białych znaków, polecenie złożone segmentami, treść heredoku pominięta; komenda zakresowa nie ostrzega nigdy; wyłącznik `Zakres testów \| wyłączony`; hook nigdy nie blokuje. Zmierzone: testy obu gałęzi werdyktu (16 nowych, zielone), na żywo po `plan --pelny` zero ostrzeżeń, komenda z dodatkową flagą, inny cudzysłów i treść heredoku — cisza. Koszt tej ostrożności to fałszywa cisza (alias, przekierowanie) — zapisana przy ZT2. E9 (2026-12-20, decyzja Łukasza): przekierowania na końcu segmentu zdejmowane przed porównaniem, `npm test`/`npm run test`/`pnpm test`/`yarn test` bez argumentów rozwijane do `scripts.test` — testy obu gałęzi (flaga przed przekierowaniem i alias z argumentami dalej milczą, `scripts.test` spoza mapy milczy). Poziom bez zmiany. |
| UP1 | Nowy element silnika trafia do starszej aplikacji i znika cały panel (plan USPRAWNIENIA_PANELU, ryzyko R1) | **Średni** (2026-12-25 po wydaniu 4.0.0; wcześniej wysoki) | **OTWARTE** | Tabela wersji i drugi rysunek bez nowości (E4); testy panelu na 2.1.295 i na bieżącej wersji przed każdym wydaniem. E1 (2026-12-22): CLI 2.1.295 w katalogu planu; 281 z 283 testów, dwie porażki zastane, bo stary silnik nie zna `AbovePromptList`. E2 (2026-12-22): 311 z 313, te same dwie. E3 (2026-12-22): 313 z 315, te same dwie; stary silnik odrzuca `Text size` i `Button` z `Box`, tabela wersji w `D_proba_E3.md`. Otwarte: jak pasek z tym elementem wygląda na prawdziwej starszej aplikacji (E4). E8 (2026-12-23): panel 391 z 396, `relai-progress` 29 z 30, `relai-cache-keeper` 217 z 217; nowe porażki to testy `AbovePromptList` i rysunku w `Button`, których 2.1.295 nie zna, a tam paski schodzą do wersji słownej. E4 (2026-12-23): tabela wersji `since.ts` i rysunek zapasowy `drawnFor`; panel 421 z 426, te same pięć porażek. Zapas łapie tylko element odrzucony przy tworzeniu (`Button` z `Box`). Cechę tekstu (`weight`, `size`) stary silnik odrzuca już po oddaniu rysunku, więc tam chroni wyłącznie tabela (P-091). NOWY_WYGLAD E1 (2026-12-23): kod panelu bez zmian, wzór działa tylko w aplikacji, a jego wersję tekstową i zgodność z 2.1.295 sprawdza E2. NOWY_WYGLAD E2 (2026-12-24): części Szlaku mają wersję słowną z tymi samymi przyciskami, a odsłanianie pod kursorem włącza się od 2.1.353; na 2.1.295 panel 454 z 459, mods 92 z 92, `relai-progress` 29 z 30, `relai-cache-keeper` 222 z 222, bez nowych porażek. NOWY_WYGLAD E4 (2026-12-24): siedem modów bierze rysunek w przycisku i światło pod kursorem tylko tam, gdzie silnik je trzyma (`howOf`); na 2.1.295 progress 42 z 43, mods, effort i oba routery bez porażek, browser i research nie ładują się tam tak samo jak przed etapem. E5 (2026-12-24): „Teraz” i Komendy mają wersję słowną z tymi samymi kluczami; panel 563 z 568 na 2.1.295, te same pięć porażek. E6 (2026-12-24): wszystkie zakładki mają wersję słowną; panel 804 z 809 na 2.1.295, te same pięć porażek; „Kontekst” wchodzi przez `since.ts` od 2.1.353. E7 (2026-12-24): nowego elementu silnika nie ma; panel 1657 z 1662 na 2.1.295, te same pięć porażek. Otwarte: wygląd na prawdziwej starszej aplikacji. NOWY_WYGLAD E5 (2026-12-25): przed wydaniem 4.0.0 dziewięć modów na 2.1.295, bez nowych przyczyn porażek; browser i research nie wczytują się tam od poprzednich wydań, notatki to mówią. SLOWNIK_RZEMIOSLA E3 (2026-12-28): „Pomoc” dostała przycisk z gotowych części, bez nowego elementu silnika; przebieg na 2.1.295 nie był robiony, należy do wydania w E5. |
| UP3 | Karta w `relai-panel` 0.25.1 zostaje na ekranie po „Tak”, a wynik kliknięcia jest niewidoczny; wydane w 3.12.1 (sprawdzenie Łukasza, USPRAWNIENIA_PANELU E2) | **Średni** (2026-12-25; wcześniej wysoki) | **OTWARTE** | Log aplikacji pokazuje jedną otwartą sesję, więc akcja nie wykonała się drugi raz. Test tego nie odtwarza, przyczyna nieznana. E3 (2026-12-22): cztery próby na żywo zdjęły kartę od razu, trzy podejrzenia odrzucone sondą, pełnego restartu aplikacji nie sprawdzono. Decyzja Łukasza „Zabezpiecz teraz (Rekomendowane)”: klik na nieaktualnej karcie odświeża panel i mówi, że nic nie wysłał (niewydane, wyjdzie z wydaniem 2). Otwarte: przyczyna, do obserwacji; stałe miejsce na kartę i wynik w E4. E8 (2026-12-23): zabezpieczenie wychodzi z wydaniem E8; karta nie została na ekranie w żadnej próbie tego etapu. E4 (2026-12-23): pytanie, praca i wynik mają jedno miejsce pod zakładkami, wynik zostaje do „Schowaj”; w próbie na żywo usterka się nie powtórzyła, a Łukasz widział pytanie i wynik bez przewijania. Niewydane. Otwarte: przyczyna. E5 planu NOWY_WYGLAD (2026-12-25): stałe miejsce na kartę i wynik wydane w panelu 0.27.0; przy odbiorze nowych paneli Łukasz usterki nie zgłosił. |

> Ryzyka zamknięte I1, I2, SR1, SR2 (4 pozycje) są w
> [docs/archiwum/ryzyka/RYZYKA_2026-12-29.md](archiwum/ryzyka/RYZYKA_2026-12-29.md)
> — przeniesione 2026-12-29, suma kontrolna `4876f398118162d0`.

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

> Wpisy z okresu 2026-12-23 … 2026-12-25 (17 wpisów) są w
> [docs/archiwum/dziennik/DZIENNIK_2026-12-23_2026-12-25.md](archiwum/dziennik/DZIENNIK_2026-12-23_2026-12-25.md)
> — przeniesione 2026-12-28, suma kontrolna `f95858600b0ec994`.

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
  *(rozstrzygnięte 2026-12-29 — Łukasz na 5.0.0: „Wszystko działa”)*

### 2026-12-28 — Rotacja dokumentów przed E3

Autor: RelAI (Opus 5.6) + Lukasz

**Zrobione:**

- Lekcje: 20 najstarszych (L-0406 … L-0425) przeniesione do [archiwum](archiwum/lekcje/LEKCJE_L-0406_L-0425.md), suma `3be2d6dddde96345`. Było 43, zostały 23;
  bez „Zasad aktywnych” 27,9 → 18,9 KB.
- Dziennik: 17 wpisów z 2026-12-23 … 2026-12-25 w [archiwum](archiwum/dziennik/DZIENNIK_2026-12-23_2026-12-25.md), suma `f95858600b0ec994`, 150,5 → 83,4 KB,
  przepiętych linków 0, martwych kotwic 0. Osobne porównanie z `HEAD`: żadna lekcja ani wpis nie zginęły i nic nie stoi w dwóch miejscach.
- `STATE.md`: 301 → 281 linii. Skrócone opisy planów już zamkniętych, szczegóły są w ich `STATUS.md`. Znikło stamtąd też zdanie o trzech usterkach panelu 0.26.1
  poprawionych w 0.27.0: „Zamknij” w formularzu komendy nie działało, „Zaczynamy” zostawało na pasku po odmowie, „Otwórz E… obok” gubiło model (P-096).

**Świadomie odłożone:**

- Ryzyka SR1 i SR2 (zamknięte, 1,2 KB) zostają w tabeli: `RYZYKA_2026-12-28.md` już istnieje z inną treścią, więc `rotate.js` kończy kodem 2. Zejdą przy rotacji z późniejszą datą.
  Sekcja ryzyk ma 31,1 KB przy progu 12 KB i sama rotacja jej nie zmieści: 29,9 KB to ryzyka otwarte.
- `USTAWIENIA.md` ma 6,2 KB przy progu 6 KB. Cztery wiersze wycofane należą do pięciu, które nigdy nie schodzą, więc nie ma czego przenieść.

### 2026-12-29 — LEKKA_INSTALACJA E3: plugin mieszka w `plugin/`, narzędzia wydania liczą nowy układ

Autor: RelAI (Opus 5.6) + Lukasz

**Zrobione:**

- 596 plików warstwy wykonawczej w `plugin/` przez `git mv`, do tego `plugin/LICENSE` i `plugin/README.md`. Źródło `relai` w marketplace Claude Code to `"./plugin"`, mody bez zmian.
- `plugin/core/tools/plugin-root.js`: korzeń pluginu jako jedna stała dla mapy wydania, walidatora, `pre-push` i pozostałych narzędzi.
- `release-layout.js`: raport wydania porównuje nowy układ z tagiem w starym układzie i pokazuje przeniesienie jako „przeniesiony”, nie jako skasowanie i dodanie. `--rev` na rewizji sprzed przenosin kończy się kodem 2 z nazwaną przyczyną.
- `plugin-paths.js`: nowa kontrola walidatora, żadna ścieżka czytana w czasie działania nie wychodzi poza `plugin/`.
- `docs/TESTY.md`, CI, strona (polecenie instalacji w konfiguratorze) i testy ze ścieżką `plugin/`. Poprawione też skrypty spoza planu, które przenosiny złamały: test filmu `fakty.test.mjs`, `docs/zasoby/branding/` i dwa generatory rysunków panelu.
- `CLAUDE.md`, `AGENTS.md` i `/relai-release` (wersja 9) poprawione od razu; na pytanie, czy czekać do E5, Łukasz odpowiedział „Już w E3 (Rekomendowane)”.
- Lekcja L-0449, pułapka P-109, [PROMPT_ETAP_4](plany/LEKKA_INSTALACJA/PROMPT_ETAP_4.md).

**Zweryfikowane — jak dokładnie:**

- Sumy blobów w indeksie: 553 z 596 przeniesionych plików ma tę samą treść, 43 zmienione to narzędzia, `MANIFEST.json` i testy (pełną listę daje diff commitu). Brakujących 0. `git log --follow` na próbnym commicie:
  `release-check.js` 12 commitów, `relai-core/SKILL.md` 67, `session-signals.js` 44, czyli cała historia sprzed przenosin i jeden nowy.
- Kontrole pozytywne na prawdziwym drzewie: plik `plugin/podlozony-r2.txt` bez wiersza mapy → jedna czerwień, po usunięciu 0. `require` z `plugin/core/process/` do `site/` → walidator z kodem 1, po usunięciu kod 0 (278 ścieżek w 361 plikach).
- Pełny raport wydania: 0 czerwonych na drzewie roboczym i 0 z `--rev` na próbnym commicie poza gałęzią. Różnice wobec stanu przed: zmian od `v4.2.1` 673 zamiast 82, z tego 539 przeniesionych bez zmiany treści; nieznanych typów 0;
  propozycje numerów te same (relai 4.3.0, relai-panel 0.28.2, relai-mods 0.7.0); testy filmu pominięte, bo brak `node_modules`.
- `plugin validate plugin` i `plugin validate .` (2.1.358): „Validation passed”. `sync-panel-core --check`, `words-check`, `generate-skills --verify`, `test-scope.js check`: kod 0.
- Świeża sesja `claude -p` w tym repo z `--plugin-dir plugin` i wyłączoną instalacją: 16 komend, 4 skille, 4 agentów z `plugin/`, linia `[RelAI session-context]`, ostrzeżenie `bash-guard`, pomiar plików roboczych zapisany przez osobny proces.
  Sesja kontrolna bez RelAI: 0, 0, 0 i brak linii.
- `pre-push` przeinstalowany po „Tak, przeinstaluj (Rekomendowane)”: kopia równa źródłu, push gałęzi przepuszczony, tag `v9.9.9` na starym układzie zatrzymany. Wywołanie wprost, nic nie wypchnięte. Na repozytorium próbnym 12 z 12 testów.
- Pełny zestaw jednostkowy, 21 komend z `record`: 20 zielonych, w tym rdzeń 756 zaliczonych i 1 pominięty (tylko macOS i Linux), panel rdzenia 433, strona 135, mod panel 1700. Film miał najpierw dwie porażki: jedną zrobiły przenosiny, po poprawce **21 z 22**
  i zostaje znany test muzyki.
- Katalog roboczy E3: 173 pliki, 2,1 MB przed, 0 po. Zgoda: „Tak, skasuj (Rekomendowane)”. Poza nim: dwa transkrypty prób w `~/.claude/projects/` i niepodpięty obiekt próbnego commitu `1a1672b`, który sprzątnie sam git.

**Świadomie odłożone:**

- **Push `main` udostępnia nowy układ przed wydaniem:** nowe instalacje wzięłyby `./plugin`, strona pokazałaby nowe polecenie, a README ma jeszcze stare ścieżki. Zalecenie: bez pushu do E5.
- `.agents/plugins/marketplace.json` wskazuje nadal `"./"`, więc Codex zainstalowany z tego drzewa nie znajdzie pluginu. Zmienia to E4.
- Projekty z Cursorem i `pre-commit` podpiętym ze ścieżką do repozytorium wymagają ponownej instalacji po aktualizacji. Sprawdza to E4, notatkę wydania pisze E5.
- Żywe dokumenty ze starą ścieżką (`README.md`, `INSTALACJA.md`, `KOMENDY.md`, `PRZEWODNIK.md`, `PRZENOSNOSC.md`, `STATE.md`, `ARTEFAKTY.md`, teksty komend i skilli w `plugin/`) — E5. Rejestr artefaktów narzędzia czytają w obu układach.
- Komentarze `core/panel/…` w `.mjs` panelu zostają: to kopie bajt w bajt w modach, więc zmiana wymusiłaby podbicie ich wersji.
- Skrypty filmu czytają pliki z commitu-kotwicy, który ma stary układ. Przesunięcie kotwicy za ten commit wymaga ścieżek `plugin/` w `dzien.mjs`, `slowa.mjs` i `manifest.mjs`.

**Do zrobienia przez człowieka:** —

### 2026-12-29 — LEKKA_INSTALACJA E4: Codex i Cursor działają z `plugin/`

Autor: RelAI (Opus 5.6) + Lukasz

**Zrobione:**

- Marketplace Codeksa wskazuje `"./plugin"`. Walidator wymaga tego źródła, liczonego z `plugin-root.js`, i nazywa zastane oraz oczekiwane.
- Polecenia instalacji w `install.js` i README obu adapterów mają ścieżkę `plugin/adapters/…`, a polecenie pre-commit w adapterze Cursora `plugin/core/…`. README Cursora mówi o ponownej instalacji po aktualizacji z 4.2.1 albo starszej.
- Testy: złe źródło Codeksa daje czerwień, oba marketplace wskazują `plugin/`, ponowna instalacja Cursora podmienia hooki ze starej ścieżki i zostawia cudze.
- [POMIAR_E4](plany/LEKKA_INSTALACJA/POMIAR_E4.md) ze zdaniami do notatek wydania, wersja 5 instrukcji adaptera Codeksa w `ARTEFAKTY.md`, pułapka P-110, lekcja L-0450, [PROMPT_ETAP_5](plany/LEKKA_INSTALACJA/PROMPT_ETAP_5.md).

**Zweryfikowane — jak dokładnie:**

- `validate-adapters.js`: kod 0 na drzewie, kod 1 na klonie ze źródłem `"./"`. Nowy test był czerwony przed zmianą. `generate-skills.js --verify`: kod 0.
- Codex 0.179.0 na osobnym `CODEX_HOME`: 16 komend i 4 skille w pakiecie, 15 na liście modelu, sześć plików hooków istnieje, brak `docs/` i `site/`. Ze źródłem `"./"` instalacja też kończy się kodem 0, ale skilli jest 0.
- Przejście 4.2.1 → `plugin/`: samo `codex plugin marketplace upgrade`, 266,5 MB (2231 plików) → 5,8 MB (603 pliki). Zaufanie pięciu hooków zmienia się z `trusted` na `modified`; ten sam skutek ma podbicie samego numeru.
- **Bramka R3 na żywo:** zrzut Łukasza z jego Codeksa, 15 skilli i kontekst hooka startu; ocena: „Tak, działa (Rekomendowane)”. „Hook failed, code 7” na zrzucie to jego własny hook `Stop` (log Codeksa: `source="user"`), nie RelAI.
  Hook `SessionEnd` RelAI nie uruchomił się przy zamykaniu tej sesji, bo 85 s wcześniej przywróciłem 4.2.1 i skasowany został katalog, na który wskazywała. Notatki wydania każą zamknąć sesje przed aktualizacją.
- Zgody na zmiany w `~/.codex`: „Tak, odłącz (Rekomendowane)”, „Tak, podłącz (Rekomendowane)”, „Tak, zainstaluj (Rekomendowane)”; powrót: „Tak, odłącz (Rekomendowane)”, „Tak, dodaj (Rekomendowane)”, „Tak, zainstaluj (Rekomendowane)”.
  Po powrocie 4.2.1 z GitHuba. `config.toml` różni się od kopii tylko miejscem wpisu marketplace i sześcioma skrótami treści hooków (pięć RelAI, jeden `ecc`).
- Cursor na projekcie próbnym: instalacja z drzewa 4.2.1, ponowna z `plugin/`, hook startu z kontekstem, `deny` dla podłożonego klucza i cisza dla zwykłej treści, deinstalacja z `CLAUDE.md` i `docs/` bez zmian. Żywej sesji Cursora nie było.
- Ocena wpływu przez subagenta przed testami; sekcje z planu zakresu zielone, `test-scope.js check` kod 0.
- Pełny zestaw jednostkowy, 21 komend z `record`: 20 zielonych, w tym rdzeń 756, panel rdzenia 433, strona 135, mod panel 1700. Film 21 z 22, zostaje znany test muzyki (`muzyka.test.mjs`).
- Raport wydania: najpierw 1 czerwona (brak wpisu README Codeksa w rejestrze artefaktów), po wpisie 0.
- Katalog roboczy E4: ok. 58,5 tys. plików i 2,2 GB przed, 0 po. Zgoda: „Tak, skasuj (Rekomendowane)”. Poza nim powstały dwie sesje próbne w `~/.codex/sessions/2026/12/29/`; zostają.
- Uchybienie: dwa razy użyłem gołego `cd` w Bashu mimo reguły z `CLAUDE.md` (L-0298, L-0302). Katalog sesji przesunął się raz, bez skutku dla plików.

**Świadomie odłożone:**

- Nieaktualne dokumenty z listy w `POMIAR_E4.md` — E5.
- Po deinstalacji w Cursorze zostaje skill `craft-anchors` położony przez hook startu. Tak jest od 4.2.0, przenosiny tego nie zmieniły.
- `plugin/adapters/claude-code/hooks/.claude/` to 55 ignorowanych przez gita plików z października i listopada. Trafiają do instalacji z lokalnego folderu, z gita nie. Do skasowania po zgodzie.
- W `~/.codex/config.toml` został marketplace `relai-codex-dev` bez manifestu; przez niego `codex plugin marketplace list` kończy się błędem. Należy do wstrzymanego PANEL_CODEX.
- 28 grudnia między 19:33 a 19:53 log Codeksa ma 63 błędy hooków RelAI w czterech sesjach, na wersji sprzed tego etapu. Pasuje do aktualizacji pluginu przy otwartych sesjach (P-110), ale tego nie sprawdziłem.

**Do zrobienia przez człowieka:**

- Zaakceptować hooki RelAI 4.2.1 w Codeksie (`/hooks`). Do tego czasu mogą nie działać, także skan sekretów.
  *(rozstrzygnięte 2026-12-29 — zaakceptowane od razu na 5.0.0, pięć hooków ma stan `trusted`)*

### 2026-12-29 — LEKKA_INSTALACJA zamknięty: RelAI 5.0.0 waży u użytkownika 5,8 MB

Autor: RelAI (Opus 5.6) + Lukasz

**Zrobione — dowiezione vs plan:**

- Miało powstać: instalacja samej warstwy wykonawczej, porządek po starych wersjach, działające Codex i Cursor, żywe dokumenty z nowymi ścieżkami, jedno wydanie. Powstało wszystko, z jedną zmianą zakresu z Aneksu B:
  narzędzie porządkuje wpisy instalacji zamiast kasować wersje, bo porzucone wersje kasuje sam Claude Code.
- E5, dokumenty: `README.md`, `INSTALACJA.md`, `KOMENDY.md`, `PRZEWODNIK.md`, `PRZENOSNOSC.md`, README adapterów i teksty w `plugin/` mają ścieżki `plugin/…`. Nowy test `doc-commands.test.js` sprawdza polecenia `node …` i linki względne w żywych dokumentach.
- Sekcja o aktualizacji Codeksa napisana od nowa, bo stara podawała polecenie, które przy marketplace z folderu nic nie robi (L-0451, P-110).
- Wydane: [RelAI 5.0.0](https://github.com/nowilus/relai/releases/tag/v5.0.0), [relai-mods 0.7.0](https://github.com/nowilus/relai/releases/tag/relai-mods-v0.7.0),
  [relai-panel 0.28.2](https://github.com/nowilus/relai/releases/tag/relai-panel-v0.28.2), commit `c5844d8`. Raport proponował 4.3.0; Łukasz wybrał numer: „5.0.0 (Rekomendowane)”.
- Maszyna Łukasza: Claude Code (`user` i lokalnie w tym repo) i Codex na 5.0.0.
- Nie powstało: próba w żywej sesji Cursora. Instalacja i hooki sprawdzone tylko na projekcie próbnym.
- Plan w [archiwum](archiwum/plany/LEKKA_INSTALACJA/STATUS.md), aktywnego planu nie ma. Ryzyka I1 i I2 zamknięte i razem z SR1 i SR2 przeniesione do [archiwum](archiwum/ryzyka/RYZYKA_2026-12-29.md), suma `4876f398118162d0`.

**Zweryfikowane — jak dokładnie:**

- Nowy test na dokumentach sprzed zmiany: 6 nieaktualnych poleceń i 2 martwe linki; na poprawionych zielony, podłożona stara ścieżka daje czerwień.
- Polecenia z `INSTALACJA.md` i README adapterów uruchomione dosłownie na projekcie próbnym z osobnym `CODEX_HOME` i `CLAUDE_CONFIG_DIR`: kod 0. Test parzystości Codeksa był czerwony tylko w moim klonie z CRLF (znana luka), w repozytorium 37 na 37.
- Pełny zestaw jednostkowy przed commitem wydania, 22 komendy z `record`: 21 zielonych, 4468 testów zaliczonych, w tym rdzeń 768, `doc-commands` 12, panel rdzenia 433, strona 135, mod panel 1700. Film: jedna porażka, znany test muzyki bez `node_modules`.
- `release-check --wydanie` na drzewie i z `--rev v5.0.0`: 0 czerwonych. Wcześniej bramka zatrzymała zdanie z numerem starej wersji w trzech dokumentach; poprawione dokumenty, nie kontrola. `pre-push` przepuścił trzy tagi, na GitHubie zielone testy i wdrożenie strony.
- `release-verify.js --sesja` dla trzech pluginów: 0 rozjazdów (604, 39 i 206 plików). Cache 5.0.0: 5 783 812 bajtów, bez `docs/` i `site/`. Świeża sesja: 16 komend, 4 skille, 4 agentów i linia `[RelAI session-context]`.
- **Przycisk „Posprzątaj”:** próbny wpis nieistniejącego folderu, potem kliknięcie Łukasza: „Wszystko działa”. Plik instalacji 92 → 91 wpisów, martwych 0, kopia w `~/.claude/relai/kopie/`.
- **Codex Łukasza:** 604 pliki, 15 skilli, pięć hooków `modified`, po akceptacji w `/hooks` `trusted`; to samo „Wszystko działa”. `codex plugin marketplace upgrade relai` z nazwą, żeby nie odświeżyć pozostałych marketplace.
- Po zamknięciu planu, z `record` i po ocenie wpływu przez subagenta: rdzeń 768 zaliczonych i 1 pominięty, panel rdzenia 433, `doc-commands` 12, spójność adapterów 4, 0 porażek; `test-scope.js check` i `validate-adapters.js` kod 0.
- Skan Trivy: 0 CRITICAL i HIGH, 5 MEDIUM w narzędziach filmu, bez zmian od 2026-12-28.
- Zgody Łukasza: start „Zaczynamy”; poprawki przed wydaniem „Wykonaj wszystkie (Rekomendowane)”; „Tak, zrób commit (Rekomendowane)”; „Tak, załóż tagi (Rekomendowane)”; „Tak, wypchnij tagi (Rekomendowane)”; „Tak, utwórz wydania (Rekomendowane)”;
  „Tak, wypchnij main (Rekomendowane)”; „Tak, odśwież (Rekomendowane)”; „Tak, zaktualizuj (Rekomendowane)”; próbny wpis „Tak, przygotuj (Rekomendowane)”; „Codex zamknięty, aktualizuj (Rekomendowane)”.
- Katalog roboczy E5: 16 569 plików i 644 MB przed, 0 po; notatki w `WYDANIE/5.0.0`: 3 pliki przed, 0 po. Zgoda: „Tak, skasuj oba (Rekomendowane)”. Poza nim: próbny folder `%TEMP%/relai-e5-proba-wpisu` skasowany od razu;
  zostają cztery transkrypty sesji sprawdzających w `~/.claude/projects/` i foldery testów `%TEMP%/relai-esm-*` oraz `relai-strona-*`.
- Uchybienia: status etapu i pola Weryfikacji zmieniłem raz przez `sed -i` mimo L-0198 (diff sprawdzony, zmienione tylko te miejsca); dwa razy uruchomiłem nowy test bez zdania o zakresie.

**Świadomie odłożone:**

- Push samych dokumentów nie uruchamia CI, więc nowy test działa wtedy dopiero w bramce wydania. `/relai-update` nie mówi o ponownej instalacji w Cursorze, choć plan to zapowiadał: stare kopie w projekcie nie znają nowej ścieżki, mówią o niej README i `INSTALACJA.md`.
- 55 ignorowanych plików w `plugin/adapters/claude-code/hooks/.claude/` i ok. 365 MB plików tymczasowych RelAI w `%TEMP%`: do `/relai-clean` po zgodzie.
- `docs/USTAWIENIA.md` 6,2 KB przy progu 6 KB: nie ma czego przenieść (wpis 2026-12-28 o rotacji). Sekcja ryzyk ma 29 KB przy progu 12 KB, bo reszta jest otwarta.

**Do zrobienia przez człowieka:**

- Wybrać następny plan. Do odbioru i zamknięcia czeka USPRAWNIENIA_PANELU.
