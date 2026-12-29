# PUŁAPKI — budowa RelAI

Rzeczy, które zaskoczyły i zaskoczą znowu: zachowania narzędzi, kolejności kroków, wymogi
środowiska. Czytaj **na żądanie** — zanim uznasz, że coś jest zepsute. Najnowsze u góry.

Ten plik **nie jest czytany przy starcie sesji** i nie liczy się do budżetu warstwy startowej.
Specyfikacja: `SPEC_PULAPKI.md`.

## Pułapki

### P-110 — Codex: każda aktualizacja pluginu unieważnia zaufanie wszystkich jego hooków, a złe źródło pluginu instaluje się „z sukcesem” · 2026-12-29 · AKTYWNA

- **Objaw 1:** po `codex plugin marketplace upgrade` wszystkie hooki pluginu mają stan `modified`, choć `hooks.json` się nie zmienił.
  **Przyczyna:** obok `trusted_hash` (wpis hooka) `~/.codex/config.toml` trzyma `trusted_content_hash`, czyli skrót treści całego pluginu. Zmienia go nawet podbicie numeru wersji.
  **Obejście:** człowiek akceptuje hooki w `/hooks` po każdej aktualizacji.
- **Objaw 2:** `codex plugin add` kończy się kodem 0, a na liście nie ma ani jednego skilla. **Przyczyna:** `source.path` wskazuje folder bez `.codex-plugin/plugin.json`; Codex kopiuje cały folder i nie zgłasza błędu.
  **Obejście:** liczysz skille w `codex debug prompt-input`, nie ufasz kodowi wyjścia.
- **Objaw 3:** hooki pluginu padają w otwartej sesji po aktualizacji (`codex_hook_timing … status=Failed` w `~/.codex/logs_2.sqlite`). **Przyczyna:** Codex kasuje katalog starej wersji od razu, a sesja nadal go wskazuje.
  **Obejście:** przed aktualizacją zamykasz sesje Codeksa. Po ich zamknięciu nadal działają dwa procesy `codex.exe` (`app-server --managed-daemon` i jego pętla aktualizacji); to usługa w tle, nie sesja, i aktualizacji nie przeszkodziła.
- **Objaw 4:** `codex plugin marketplace upgrade` odpowiada „No configured Git marketplaces to upgrade.” i nic nie zmienia. **Przyczyna:** odświeża tylko marketplace typu git, a ten wskazuje folder lokalny.
  **Obejście:** `git pull` w folderze i `codex plugin add relai@relai`. Przy marketplace z GitHuba podajesz nazwę (`… upgrade relai`), bo bez niej odświeżają się wszystkie.
- **Odczyt stanu bez człowieka:** `codex app-server` na stdin dostaje `initialize`, `initialized` i `hooks/list` z polem `cwds`; odpowiedź niesie `trustStatus` i `currentHash` (oba skróty po ukośniku). Na dużym pakiecie odpowiedź przychodzi po kilku sekundach,
  więc czekasz na nią, a nie stały czas.
- **Próba bez ruszania konfiguracji:** osobny `CODEX_HOME`. Marketplace typu `git` z lokalnego repozytorium daje `url.<repo>.insteadOf` podane przez `GIT_CONFIG_COUNT`; serwer HTTP jest zbędny.
- **Zasięg:** Codex CLI 0.179.0 (E4) i 0.180.0 (E5, prawdziwa instalacja 4.2.1 → 5.0.0), Windows 11; pomiar LEKKA_INSTALACJA. Uzupełnia P-054.

### P-109 — Git przy dużych przenosinach: `diff -M` myli pary identycznych plików, a `hash-object` pokazuje zmiany, których nie ma · 2026-12-29 · AKTYWNA

- **Objaw 1:** po przeniesieniu katalogu `git diff -M` łączy plik Claude Code z identyczną kopią Codeksa, więc raport widzi przejście między adapterami zamiast przenosin.
  **Przyczyna:** git paruje po treści, a przy kilku równych kandydatach wybiera sam. **Obejście:** ścieżki starego układu tłumaczysz na nowe i porównujesz sumy blobów; robi to `plugin/core/tools/release-layout.js`.
- **Objaw 2:** `git hash-object --stdin-paths` dał inną sumę dla plików, których nikt nie ruszał (dwa w `plugin/`, reszta w archiwum).
  **Przyczyna:** te pliki mają w repozytorium końce CRLF, a `hash-object` normalizuje je przy `core.autocrlf`. **Obejście:** sumy bierzesz z `git ls-files -s`, a zmiany w drzewie z `git diff --name-only`.
- **Próba na commicie, którego jeszcze nie ma:** kopia indeksu w `GIT_INDEX_FILE`, `git write-tree` i `git commit-tree` dają obiekt dla `git log --follow` i `release-check.js --rev`. Gałąź i prawdziwy indeks zostają nietknięte.
- **Zasięg:** Git for Windows; LEKKA_INSTALACJA E3, 596 przeniesionych plików.

### P-108 — `plugin uninstall --scope local` działa tylko na folderze, z którego jest wołane, a przy dublecie ścieżki wyłącza plugin w żywym projekcie · 2026-12-28 · AKTYWNA

- **Objaw 1:** wpis skasowanego folderu zostaje w `installed_plugins.json` na stałe, a polecenie z innego folderu mówi „is not installed in local scope” (kod 1). Opcji wskazania folderu nie ma.
  **Obejście:** pusty folder pod tą samą ścieżką, polecenie z niego i skasowanie folderu. CLI niczego w nim nie zapisuje. Działa też dla zakresu `project` i dla skasowanego worktree wewnątrz repozytorium,
  które ma własny wpis. Robi to `core/process/install-entries.js`.
- **Objaw 2:** ten sam folder bywa zapisany dwa razy, inną wielkością liter (`Desktop\RelAI` i `desktop\relai`). `uninstall` z drugiego zapisu usuwa tylko swój wpis, ale kasuje też klucz pluginu
  z `.claude/settings.local.json`, więc wyłącza plugin w istniejącym projekcie. **Obejście:** takich wpisów nie usuwasz automatycznie; narzędzie tylko je pokazuje.
- **Objaw 3:** bez `--keep-data` CLI może skasować dane pluginu. **Obejście:** `--keep-data` przy każdym porządkowaniu wpisów.
- **Izolacja próby:** wystarcza `CLAUDE_CONFIG_DIR` wskazujące podstawiony katalog; prawdziwy `installed_plugins.json` miał po próbach tę samą sumę.
- **Zasięg:** Claude Code 2.1.355 i 2.1.358, Windows; pomiar LEKKA_INSTALACJA E2. Jeden wpis to ok. 0,5 s na próbnym profilu i ok. 1 s na prawdziwym (74 wpisy w 74 s).

### P-107 — Próbny marketplace: `file://` odrzucony, klon wymaga pełnego HTTP gita, a `uninstall` zostawia cache · 2026-12-28 · AKTYWNA

- **Objaw 1:** `plugin marketplace add file:///…` kończy się „Invalid marketplace source format”, a zwykły serwer plików HTTP — „dumb http transport does not support shallow capabilities”.
  **Przyczyna:** CLI robi płytki klon. **Obejście:** repozytorium podane przez `git http-backend` na `127.0.0.1`; ścieżka do katalogu też jest dozwolona, ale CLI nie robi wtedy klonu.
- **Objaw 2:** po `plugin uninstall` i `plugin marketplace remove` katalog `~/.claude/plugins/cache/<marketplace>/` nadal leży na dysku, a nazwa pluginu trafia do `declinedPlugins` w `~/.claude.json`.
  **Obejście:** po próbie kasujesz cache próbnego marketplace ręcznie; wzmianka w `declinedPlugins` niczego nie włącza.
- **Objaw 3:** `installed_plugins.json` po poleceniach CLI różni się bajtami także we wpisach, których polecenie nie dotyczyło.
  **Przyczyna:** CLI zapisuje cały plik i może zmienić kolejność pól. **Obejście:** porównanie po posortowaniu kluczy (L-0447).
- **Zasięg:** Claude Code 2.1.358, Windows; pomiar LEKKA_INSTALACJA E1.

### P-106 — `plugin test` ładuje cały mod przy każdym teście, a `--file` udaje filtr · 2026-12-28 · AKTYWNA

- **Objaw 1:** najprostszy test panelu trwa 170–270 ms, z czego 130–190 ms zajmuje pierwszy `session.start`. Wygląda to na wolny kod modu.
  **Przyczyna:** silnik ładuje wszystkie moduły moda od nowa dla każdego testu; sam hook startu panelu trwa ok. 5 ms (pomiar w środku hooka).
  **Obejście:** mniej uruchomień i krótsze pliki, nie zmiana hooka.
- **Objaw 2:** `plugin test --help` nie zna `--file`, a przełącznik działa dla jednego pliku i przy porażce daje kod 0 (P-069).
  **Obejście:** `node plugin/core/tools/mod-test.js <mod> <plik>`, zwykła komenda na kopii modu.
- **Objaw 3:** czas panelu z P-092 (ok. 12 s) dotyczy 409 testów z 2026-12-23. Przy 1700 testach pełny zestaw trwa ok. 90 s na 2.1.358.
- **Zasięg:** Claude Code 2.1.358, Windows, 16 wątków, z grą działającą w tle.

### P-105 — Narzędzia zrzutów panelu nie znajdują okna aplikacji, a test panelu nie znajduje klucza na `Text` · 2026-12-28 · AKTYWNA

- **Objaw 1:** `okno.ps1`, `nazwy.ps1` i `zrzut-panelu.ps1` z `docs/zasoby/PANEL_RELAI/narzedzia/` kończą się bez okna, choć aplikacja jest otwarta.
  **Przyczyna:** szukają tytułu równego „Claude”, a aplikacja daje dziś „<nazwa sesji> — Claude”. **Obejście:** w kopii skryptu warunek `-like '*Claude'` zamiast `-eq 'Claude'`.
- **Objaw 2:** `find` w testach `claude-code/testing` nie widzi elementu z `key`, choć tekst jest na ekranie.
  **Przyczyna:** klucz na `Text` nie trafia do drzewa, po którym szuka test. **Obejście:** klucz na otaczającym `Box`.
- **Zasięg:** aplikacja desktop na Windows 11 i Claude Code 2.1.355, pomiar w SLOWNIK_RZEMIOSLA E3.

### P-104 — Skill położony w projekcie: każde narzędzie zauważa go w innym momencie · 2026-12-28 · AKTYWNA

- **Objaw:** kopia skilla leży na dysku, a sesja jej nie widzi albo widzi ją tylko częściowo.
- **Przyczyna i obejście (pomiar SLOWNIK_RZEMIOSLA E1):**
  1. **Claude Code 2.1.355, hook `SessionStart`:** lista skilli powstaje przed hookiem. Kopia z hooka jest widoczna w pierwszej turze tylko z `hookSpecificOutput.reloadSkills: true`.
  2. **Claude Code, środek sesji:** nowy skill pojawia się w następnej turze, jeśli `.claude/skills/` istniało przy starcie. Gdy nie istniało, pomaga dopiero `/reload-skills`.
     Po skasowaniu model pamięta starą listę i dostaje `Unknown skill`.
  3. **Claude Code, worktree bez własnej kopii:** skill z głównego drzewa jest na liście, ale odczyt jego `references/` wymaga zgody, bo leży poza katalogiem roboczym.
  4. **Codex 0.179.0:** kopia z hooka startu jest widoczna od następnego startu, a kopia dodana między turami od następnej tury. Modelowi idzie sama nazwa i ścieżka skilla, bez opisu
     (`omit_skill_descriptions` domyślnie włączone), więc nie licz na włączanie po opisie.
  5. **Cursor (odczyt kodu, bez próby na żywo):** `.cursor/skills` i `.agents/skills` czyta zawsze, `.claude/skills` i `.codex/skills` zależnie od ustawienia zgodności.
  6. **Codex, odczyt listy:** `debug prompt-input` skraca ścieżki do `r15/craft-anchors/SKILL.md`, a katalogi podaje osobno. Szukaj nazwy skilla, nie ścieżki z projektu.
  7. **Claude Code, długi kontekst z hooka startu:** 12 000 znaków trafia do pliku, a model dostaje tylko początek; 8000 przechodzi w całości. Zwykły tekst i JSON zachowują się tak samo.
  8. **Aplikacja desktop, nowy worktree (silnik 2.1.358, SLOWNIK_RZEMIOSLA E5):** kopia położona przez hook startu nie trafia na listę skilli ani w pierwszej, ani w drugiej turze, mimo `reloadSkills`. Ten sam układ w `claude -p` działa.
     Pomaga linia z katalogiem kopii w `.worktreeinclude`: aplikacja kopiuje skill razem z worktree, przed startem sesji. Po jednej sesji na wariant; przyczyny w aplikacji nie znamy.
- **Zasięg:** skille projektu w trzech narzędziach, Windows 11. Co dostaje model w Codeksie, pokaże `codex debug prompt-input`. Ta komenda nie dowodzi zachowania hooka startu:
  do tego służył zapis żądania na lokalnym serwerze.

### P-103 — Remotion pobiera przeglądarkę do katalogu, z którego uruchomiono skrypt · 2026-12-28 · AKTYWNA

- **Objaw:** po `node docs/zasoby/film/zrodla/skrypty/kontrola.mjs` z korzenia repozytorium w korzeniu powstaje `.remotion/` (120 MB, prawie 300 plików), a `test-scope.js plan` liczy je jako
  zmiany poza mapą.
- **Przyczyna:** `@remotion/renderer` szuka Chrome Headless Shell względem bieżącego katalogu, nie położenia skryptu.
- **Obejście:** skrypty filmu uruchamiasz w `docs/zasoby/film/zrodla` (podpowłoka `( cd … && … )`) albo przez `npm --prefix`. Katalog `.remotion/` w korzeniu można skasować.
- **Zasięg:** render i kontrola filmu, Remotion 4.0.535.

### P-102 — `Box` z `position="absolute"` leży na desktopie nad zwykłymi sąsiadami, a zwykły `Svg` w wierszu staje w połowie jego wysokości · 2026-12-25 · AKTYWNA

- **Objaw i przyczyna:**
  1. Droga w panelu agentów szła po twarzach postaci, choć stała w drzewie przed nimi. Aplikacja maluje warstwę absolutną nad zwykłymi elementami, a kolejność
     rozstrzyga dopiero między dwiema warstwami. Podgląd w Edge tego nie pokazał.
  2. Po podniesieniu tylko części postaci na warstwę ostatnia, zwykła, stała niżej: rysunek obok słów jest centrowany w pionie.
  3. Komenda wpisywana przez Git Bash jako argument (`/reload-plugins`) zamienia się w ścieżkę `C:/Program Files/Git/…`.
- **Obejście:** rysunek, który ma leżeć na warstwie, sam jest warstwą z `top={0} left={0}`, później w drzewie, a w jego miejscu stoi pusty `Svg` tej samej
  wielkości. Komendę podaje się przez PowerShell.
- **Zasięg:** aplikacja desktopowa, Claude Code 2.1.358. Źródło: NOWY_WYGLAD E5, `progress/hooks/pane-trail.tsx`.

### P-101 — Turę zaczętą przez zdarzenie automatyczne aplikacja traktuje jak cudzą: nowej sesji nie zacznie, a subagent bez modelu idzie na model ze zmiennej · 2026-12-24 · AKTYWNA

- **Objaw i przyczyna:**
  1. `start_session` z `user_asked` po powiadomieniu o zadaniu w tle albo z zadania cyklicznego kończy się odmową „Start sessions only on the user's own words”.
  2. Subagent z osobną gałęzią startuje, ale bez pola `model` bierze `CLAUDE_CODE_SUBAGENT_MODEL` (P-067).
  3. Subagenty jednej sesji mają wspólny scratchpad.
  4. `claude plugin test` gra angielski i polski ekran na jednym silniku: otwarte sekcje i karty zostają między nimi, a dynamiczny `import()` w teście jest odrzucany.
- **Obejście:** praca bez człowieka idzie subagentami z `isolation: worktree`, jawnym `model` i własnym podfolderem; model sprawdza się w
  `~/.claude/projects/<projekt>/<sesja>/subagents/agent-*.jsonl`; krok testu otwiera sekcję tylko, gdy jest zamknięta.
- **Zasięg:** aplikacja desktopowa i Claude Code 2.1.355. Źródło: USPRAWNIENIA_PANELU E7.

### P-100 — `usage({ breakdown })` zmienia kształt między wersjami, a zestaw testowy modów nie rysuje sam po zmianie stanu · 2026-12-24 · AKTYWNA

- **Objaw i przyczyna:**
  1. Wiersze `$.session.usage({ breakdown: 'summary' })` mają pole `id` dopiero od 2.1.353. Na 2.1.295 jest tylko `kind` i angielskie `name`.
  2. Suma załączników w `messageBreakdown` nie zgadza się z wierszem Messages (71 tys. wobec 13 tys.), bo liczy też instrukcje.
  3. Okno limitu po godzinie odnowienia ma stary procent, dopóki nie przyjdzie następna odpowiedź modelu.
  4. W `plugin test` stan podstawiony przez `state.set` nie rysuje panelu od nowa, a drugi hook o tej samej nazwie jest odrzucany.
  5. Silnik dokłada do oddanego drzewa 1–1,5 tys. znaków, więc zakładka zmierzona na 279,9 tys. przekracza 280.
- **Obejście:** rozpoznawanie po `id` i `kind`, a bez `id` brak sekcji; załączników nie pokazywać jako części rozmowy; „brak danych o zużyciu” po
  odnowieniu; `ui.redraw()` albo ponowne zamontowanie; 2 tys. znaków zapasu w `wholePane`.
- **Zasięg:** Claude Code 2.1.295–2.1.355. Źródło: USPRAWNIENIA_PANELU E6.

### P-099 — `plugin test` nie znajduje `Text` po kluczu, a `git diff HEAD` pada przed pierwszym commitem · 2026-12-24 · AKTYWNA

- **Objaw i przyczyna:**
  1. `ui.find({ key })` zwraca `undefined` przy tekście widocznym na ekranie. Zna `Box`, `Button`, `Input` i `Svg`, a `key` na `Text` pomija.
  2. `git diff HEAD` w repozytorium bez commita kończy się kodem 128 i słowem `HEAD` w błędzie. To nie znaczy, że nie ma gita.
  3. Pola do kliknięcia Szlaku leżą w `position: absolute`. Model układu, który liczy je do wiersza, zgłasza wyjście poza kafel, którego nie ma.
- **Obejście:** klucz na `Box`; osobna obsługa kodu 128; pola absolutne mierzone względem rodzica (`isOver` w `narrow.test.ts`).
- **Zasięg:** Claude Code 2.1.295 i 2.1.355. Źródło: USPRAWNIENIA_PANELU E5.

### P-098 — Trzy ciche odmowy silnika przy rysowaniu i testach modów · 2026-12-24 · AKTYWNA

- **Objaw i przyczyna:**
  1. `Svg` o szerokości 0 odrzuca cały panel z komunikatem o górnej granicy („at most 4096”). Pusty rysunek ma mieć 1 px.
  2. Zmienna o nazwie `on` w hooku, także w środku funkcji, wyłącza cały mod („"on" is declared again (shadowed)”). Pole obiektu
     `on:` jest w porządku.
  3. W teście `ui.press` naciska tylko przyciski moda, nie hooka zapisanego w teście, a pierwsze użycie `$` zamyka rejestrację:
     `on(...)` po nim rzuca błąd.
- **Obejście:** szerokość co najmniej 1; inna nazwa zmiennej; w teście wszystkie `on(...)` na początku, a skutek naciśnięcia sprawdzany
  na prawdziwym panelu moda.
- **Zasięg:** Claude Code 2.1.355. Źródło: NOWY_WYGLAD E4.

### P-097 — `validate-adapters.test.js` kopiuje całe repozytorium: pada przy otwartej przeglądarce i trwa minuty przy gałęziach w `.claude/worktrees/` · 2026-12-24 · NIEAKTUALNA 2026-12-24 — kopia repozytorium w teście pomija inne gałęzie i katalogi robocze (`isCopied`)

- **Objaw:** `EBUSY`, gdy w `.claude/relai/work/` działa Edge ze swoim profilem. Przy trzech folderach gałęzi obok ten sam test trwał 230 s.
- **Przyczyna:** pierwszy test kopiuje repozytorium do `%TEMP%` bez pominięcia `.claude/worktrees/` i `.claude/relai/work/`; drugi pomija
  tylko `work`.
- **Obejście:** profil przeglądarki poza repozytorium; foldery gałęzi usunięte po scaleniu. Naprawa w samym teście: pominąć oba foldery.
- **Zasięg:** `adapters/codex/tests/validate-adapters.test.js`. Źródło: NOWY_WYGLAD E3 i pomiar po scaleniu.

### P-096 — Sesja otwarta przez `start_session` bez podanego modelu rusza na modelu subagentów, nie na modelu sesji, z której ją otwarto · 2026-12-24 · AKTYWNA

- **Objaw:** „Otwórz E2 obok” w projekcie ExpensesManager otworzyło etap na Sonnet 5.6, choć sesja i plan były na Opus 5.6.
  To samo spotkało trzy sesje etapów otwarte tego dnia narzędziem bez pola `model`.
- **Przyczyna:** bez pola `model` aplikacja bierze `CLAUDE_CODE_SUBAGENT_MODEL` z ustawień użytkownika; tak mówi wynik
  `start_session` („the configured subagent model”). Panel do 0.26.1 nie podawał modelu, gdy linia planu wymieniała dwa,
  np. „Opus 5.6, etapy mechaniczne Sonnet 5.6”. Aplikacja nie bierze też mocniejszego modelu niż model sesji otwierającej.
- **Obejście:** `start_session` zawsze dostaje `model`. Panel czyta go z promptu etapu, potem z planu, a na końcu podaje model
  bieżącej sesji i mówi o tym na pasku. W starszej wersji: przełącz model w nowej sesji przed „Zaczynamy”.
- **Zasięg:** aplikacja z Claude Code 2.1.355, `relai-panel` do 0.26.1. Powiązane: P-084.

### P-095 — Kliknięcie w modzie nie otwiera panelu, gdy obsługa nie oddaje obietnicy `$.ui.open` · 2026-12-24 · AKTYWNA

- **Objaw:** `onPress` wołał `void openPane($)`. Kliknięcie dochodziło, a panel się nie otwierał i nie było żadnego błędu.
- **Przyczyna:** niezmierzona. Przypuszczenie: silnik uznaje kliknięcie za obsłużone i nie czeka na wywołanie, którego
  obietnicy nie dostał.
- **Obejście:** obsługa kliknięcia zwraca obietnicę: `onPress: () => openPane($)`. Po tej zmianie panel się otwierał.
- **Zasięg:** Claude Code 2.1.355, aplikacja na Windows, próbny mod. Źródło: NOWY_WYGLAD E2.

### P-094 — Pod kursorem można odsłaniać tylko poza przyciskiem; za szeroki rząd rysunków wychodzi za panel · 2026-12-23 · AKTYWNA

- **Objaw 1:** panel znika z odmową „Box hover prop "display" inside Button…”, gdy przycisk ma w środku element odsłaniany
  pod kursorem. Druga odmowa, „scoped to a keyed Box drawn display "none"”, pada, gdy odsłaniany `Box` ma własny `key`.
  **Obejście:** `Box` z kluczem niesie rysunek i odsłaniane światło bez klucza, a na wierzchu leży `Box` absolutny z
  przezroczystym `Button` (pusty `Svg` o rozmiarze pola). Rysunek spoczynkowy usuwa spod kursora `hover={{ left: -400 }}`
  przy `overflow="hidden"`.
- **Objaw 2:** jeden `Svg` szerszy od panelu aplikacja zmniejsza bez śladu, a dwa w rzędzie ucina na prawej krawędzi.
  **Obejście:** szerokość licz z 7,5 px na kolumnę i sprawdzaj prostokątami (P-024 pkt 3, sprostowanie z 2026-12-23).
- **Objaw 3:** zrzut z Edge bez okna zatrzymuje ruch w pierwszej klatce, więc paski rosnące od zera są puste.
  **Obejście:** `--force-prefers-reduced-motion` do zrzutów, ruch sprawdzany w aplikacji.
- **Zasięg:** Claude Code 2.1.355, aplikacja desktopowa, Windows.

### P-091 — Stary silnik odrzuca cechę tekstu dopiero po oddaniu rysunku; mod się o tym nie dowiaduje · 2026-12-23 · AKTYWNA

- **Objaw:** na 2.1.295 panel z `Text weight` albo `Text size` znika, a `try`/`catch` wokół rysowania niczego nie łapie.
  `ui.fault` też milczy: zgłasza tylko usterki `Client`.
- **Przyczyna:** nieznaną cechę silnik sprawdza, gdy hook już skończył. Element odrzucany przy tworzeniu (`Button`
  z `Box` w środku) rzuca wyjątek od razu.
- **Obejście:** cechy wchodzą wyłącznie przez tabelę wersji `panel/hooks/since.ts`. `drawnFor` łapie tylko drugi rodzaj.
- **Zasięg:** testy na 2.1.295 i 2.1.355, Windows.

### P-092 — Zestaw testowy modów nie ma `$.ui.scroll`, a dwie wersje silnika testowane naraz przekraczają czas · 2026-12-23 · AKTYWNA

- **Objaw 1:** test przewijania panelu zawsze widzi brak odpowiedzi. Osiem postaci atrapy nie pomogło.
  **Obejście:** przewijanie potwierdzasz na żywo i tak to zapisujesz.
- **Objaw 2:** `plugin test panel` na 2.1.355 i na 2.1.295 uruchomione równolegle dają losowe przekroczenia 5 s.
  **Obejście:** panel zawsze sam, jedna wersja po drugiej (ok. 12 s i 30 s).
- **Zasięg:** `claude plugin test`, 2.1.295 i 2.1.355, Windows.

### P-093 — Klawisze w panelu działają w aplikacji, a sesja otwarta z innej sesji dostaje owinięty prompt · 2026-12-23 · AKTYWNA

- **Klawisze:** `Button hotkey` i `autoFocus` działają, gdy człowiek wcześniej kliknie w panel; aplikacja sama dorysowuje
  na przycisku plakietkę z klawiszem. Cyfra wpisana w `Input` trafia do pola, nie do przycisku.
- **Otwieranie:** `$.ui.open` wołane z `session.start`, bez akcji człowieka, nie otwiera panelu. Wołane 1,5 s później
  (`$.clock.after`) po przeładowaniu moda otworzyło panel, który człowiek wcześniej w tej sesji otwierał (2026-12-23).
- **Prompt:** pierwsza wiadomość takiej sesji to „Background (from the session…) … Task: /relai:relai-stage …”. Wzorzec
  dopasowany do całej wiadomości jej nie pozna; etap rozpoznaje dopiero wywołanie skilla w `turn.step`.
- **Zasięg:** aplikacja z Claude Code 2.1.355, Windows.

### P-088 — Aplikacja sama rysuje linię i odstęp między modami nad polem; własny separator w stopce paska stoi obok niej · 2026-12-23 · AKTYWNA

- **Objaw:** separator narysowany pod paskiem jednego moda stoi krzywo: jest bliżej własnego paska, a tuż pod nim biegnie
  druga, cienka linia aplikacji.
- **Przyczyna:** wiersze modów z `AbovePrompt` układa aplikacja i sama daje między nie odstęp i linię.
- **Obejście:** hook `AbovePromptList` woła `next` osobno dla każdej części wierszy, a separator kładzie między częściami
  (`stackBars` w `bar-card.tsx`). Linia aplikacji znika tam, gdzie wiersze dzieli mod. Rysunek separatora ma prawdziwą
  szerokość paska (kolumna to 7,5 px); rozciągnięty `viewBox` rozmywa kreskę.
- **Zasięg:** aplikacja z Claude Code 2.1.355, Windows; `AbovePromptList` jest od 2.1.323.

### P-089 — Rysunek w `Button` działa tylko w aplikacji i dopiero od wersji nowszej niż 2.1.295; jeden `Svg` ma granicę 131 072 znaków · 2026-12-23 · AKTYWNA

- **Objaw 1:** na 2.1.295 pasek z obrazkowymi przyciskami nie rysuje się wcale: silnik odrzuca całe drzewo.
  VS Code i telefon pokazują sam opis przycisku, a tabela terminala też ma klucz `Svg`, więc sprawdzenie „czy jest Svg” nie
  wystarcza.
- **Obejście 1:** rysunek tylko przy `e.surface === 'desktop' && holdsDrawing(el)`, w pozostałych miejscach pasek z tekstu.
- **Objaw 2:** `Svg` dłuższy niż 131 072 znaki zamienia się w opis. Obrazek `data:` w `Svg isInteractive` się nie rysuje.
- **Obejście 2:** kształty wektorowe, jeden `Svg` na element, test wagi na najgorszych danych (`bars-art.test.js`).
- **Zasięg:** testy na 2.1.295 i 2.1.355, aplikacja 2.1.355, Windows.

### P-090 — Odczyt gita z moda blokuje repozytorium człowieka, a wysyłka do czatu może wrócić jako `drop` · 2026-12-23 · AKTYWNA

- **Objaw 1:** `git status` w tle odświeża indeks i zakłada blokadę; równoległy commit człowieka może paść na `index.lock`.
  **Obejście:** `git --no-optional-locks status …` (`STATUS_ARGV` w `panel/hooks/repo-state.ts`).
- **Objaw 2:** `$.prompt.submit` nie rzuca wyjątku, gdy inny plugin zatrzyma wiadomość: oddaje `{ drop: powód }`, a przycisk
  wygląda na wykonany. **Obejście:** sprawdzić `drop` i pokazać go jak błąd.
- **Koszt odczytu na tym repo:** `git status` 100–126 ms, zdalne repozytorium ok. 85 ms, `rev-list` 54–85 ms, lista sesji
  471 ms. Dlatego odczyt idzie po turze i najwyżej raz na minutę, nigdy w rysowaniu.
- **Zasięg:** Claude Code 2.1.355, Windows.

### P-085 — Aplikacja po 10 minutach bez myszy i klawiatury przestaje odświeżać panel, pasek i rozmowę · 2026-12-22 · AKTYWNA

- **Objaw:** naciśnięcia przez UI Automation nie zmieniają obrazu, pasek pokazuje stary rysunek, a zrzut okna pokazuje
  rozmowę sprzed kilku minut. Wygląda jak zepsuty mod.
- **Przyczyna (sonda USPRAWNIENIA_PANELU E3, próbka co 14 s):** silnik rysuje dalej, a aplikacja przestaje przyjmować
  rysunki po 600 s bez ruchu człowieka: silnik miał nr 61, ekran nr 55. Ruch myszy o 1 px nadgania w ok. 2 s.
- **Obejście:** pomiar bez człowieka przy komputerze porusza myszą o 1 px przed każdym naciśnięciem.
- **Zasięg:** aplikacja z Claude Code 2.1.353, Windows. Czy to ta sama rodzina co karta z UP3, nie wiadomo.

### P-086 — `Svg` z krojem osadzonym przez `@font-face data:` nie rysuje się; aplikacja pokazuje sam opis · 2026-12-22 · AKTYWNA

- **Objaw:** nagłówki Kalam w panelu są zwykłym tekstem. W `claude.ai-web.log`: „showing an Svg's alt text instead of
  its drawing”, pierwszy raz 2026-12-13.
- **Obejście:** litery jako krzywe (`<path>`), bez kroju. Sprawdzone zrzutem na wzorze; generator wzoru:
  `docs/plany/USPRAWNIENIA_PANELU/ROZPOZNANIE/D_wzor/naglowki.py`. Od 2026-12-24 (NOWY_WYGLAD E2) tak
  rysują wszystkie mody: `wordArt` w `core/panel/drawntext.mjs`; generatory krojów osadzonych usunięte.
- **Zasięg:** aplikacja z Claude Code 2.1.353, Windows.

### P-087 — Link `claude://…/local_<id>` podmienia sesję na ekranie; obok otwiera ją `open_session_in` · 2026-12-22 · AKTYWNA

- **Objaw:** przycisk moda z linkiem zamyka sesję, na którą człowiek patrzy, a w podzielonym widoku tę po prawej.
- **Obejście:** `$.mcp.call('ccd_window', 'open_session_in', { session_id, target: 'split' })` dokłada kolumnę
  (163–173 ms). `target: 'window'` otwiera okno za głównym, więc człowiek go nie widzi. Identyfikator nowej sesji jest
  w odpowiedzi `start_session`.
- **Zasięg:** aplikacja z Claude Code 2.1.353, Windows; sesja musi być na ekranie i uruchomiona z tej, która woła.

### P-084 — Sesja otwarta z karty panelu przez `start_session` pyta o start drugi raz, a w pasku bocznym stoi pod sesją, z której ją otwarto · 2026-12-22 · AKTYWNA

- **Objaw (`relai-panel` 0.25.1, aplikacja z 2.1.353):** „Tak” na karcie etapu z czatem „nowa sesja” otwiera sesję, a ta
  pokazuje kartę startu z pytaniem „Zaczynamy?”, choć plik `.claude/relai/zgoda-etapu/<TEMAT>-<EN>.json` istnieje.
  Nowa sesja jest zagnieżdżona pod sesją z panelem i nie dostaje fokusu, więc klik wygląda na martwy.
- **Przyczyna zgody (z kodu, niepotwierdzona sondą):** hook `command.run` dokleja `--zgoda-panelu` tylko przy
  `origin.kind: 'composer'`, czyli po Enterze człowieka. Prompt z `start_session` ma inne źródło. Tak samo było w 0.25.0.
- **Potwierdzone na żywo w E3 (2026-12-22):** dwie nowe sesje dostały `/relai:relai-stage … E3` bez znacznika, a plik
  zgody został nietknięty. Zagnieżdżenie robi aplikacja: tak pokazuje każdą sesję otwartą przez `start_session`. Nowa
  sesja rusza na modelu domyślnym (Sonnet 5.6), także gdy etap wymaga Opus 5.6.
- **Skutek:** jedno pytanie więcej; żaden etap nie rusza bez zgody.
- **Od E8 (2026-12-23, wydanie tego etapu):** start z paska i z karty podaje model i effort z planu, otwiera sesję obok i odłącza ją od starej (`detach_session`). Pytanie „Zaczynamy?” zostaje, a pasek nowej sesji ma na nie przycisk.
- **Obejście w starszej wersji:** potwierdź start w nowej sesji albo wybierz czat „świeży”.
- **Zasięg:** `relai-panel` do 0.25.1 w aplikacji, która daje `start_session`. Deep link (Enter człowieka) działa.

### P-083 — Atrapy `claude plugin test`: `ui.input` domyślnie naciska Enter, a podłożona wartość `$.state` wymaga własnej wersji · 2026-12-22 · AKTYWNA

- **Objaw 1:** test „wpisane bez Entera” przechodzi na kodzie, który bez Entera gubi tekst.
  **Przyczyna:** `ui.input({ key, text })` ma domyślnie `kind: 'submit'`. **Obejście:** `kind: 'change'`.
- **Objaw 2:** hook `state.get` podaje podłożoną kartę, a `update` moda widzi ją jako pustą albo nic nie zapisuje.
  **Przyczyna:** `update` porównuje wersję i przy niezgodnej uruchamia funkcję drugi raz, na wartości z magazynu pod
  hookiem. **Obejście:** test sam trzyma wartość i wersję w obu hookach, `state.get` i `state.set`, a zapis zwraca
  `{ value: { isSet: true, version } }`. Taki zapis nie przerysowuje panelu; robi to zwinięcie i rozwinięcie sekcji.
  Wzór: `leftBehind` w `panel/hooks/clicks.test.ts`.
- **Objaw 3:** atrapa `command.run`, która rzuca wyjątek, daje w teście „no implementation for command.run” zamiast
  treści wyjątku. Sprawdzaj, że słowa błędu są pokazane, nie ich dokładne brzmienie.
- **Skutek dla kodu:** funkcja podana do `update` może ruszyć dwa razy, więc wynik „to moje kliknięcie” liczy od nowa
  w każdym przebiegu (`claim` w `panel/hooks/card-answer.ts`).
- **Zasięg:** Claude Code 2.1.295 i 2.1.353, Windows.

### P-082 — Karta `$.ui.ask` zostaje na ekranie po przegranym wyścigu z zegarem; zdejmuje ją hook `tool.call` · 2026-12-22 · AKTYWNA

- **Objaw (sonda TESTY_I_SPOJNOSC E15):** mod ściga `$.ui.ask` z `$.clock.sleep(20 s)`. Hook po 20 s idzie
  dalej, ale karta stoi na ekranie i przyjmuje klik; w próbie klik przyszedł po 26,9 s.
- **Przyczyna:** wyścig kończy czekanie modu, a nie narzędzie. `$.ui.ask` nie przyjmuje sygnału przerwania.
- **Obejście:** mod ma własny hook `on('tool.call', { tool: 'AskUserQuestion' })`, rozpoznaje swoją kartę po
  treści pytania i po upływie czasu odpowiada sam, zamiast czekać na `next(e)`. Silnik zamyka wtedy okno
  („Tool permission request aborted”): zmierzone po 20,0 s i 180,0 s. Wzór: `effort/hooks/register.tsx`.
- **Panel zamiast karty:** panel modu daje się zamknąć po czasie, ale otwiera boczną kolumnę; Łukasz wybrał kartę.
- **Budżet hooka na tej wersji to 40 000 ms** (P-068 mówi o 10 s) i stoi w miejscu przez cały czas czekania na
  `$.ui.ask` albo `next`, także w wyścigu z zegarem: po 180 s zostało 40 000 z 40 000 ms.
- **Zrzut panelu:** okno aplikacji ma dziś tytuł „<nazwa sesji> — Claude”, więc
  `docs/zasoby/PANEL_RELAI/narzedzia/zrzut-panelu.ps1` (porównanie `-eq 'Claude'`) go nie znajduje. Działa kopia
  z `-like '*Claude'`; skrypt w repozytorium czeka na poprawkę.
- **Zasięg:** Claude Code 2.1.353 (aplikacja) i 2.1.354 (CLI), Windows.

### P-081 — Commit `feat(…)` przy wydaniu poprawkowym podnosi propozycję numeru do minor i czerwieni `podbicie` · 2026-12-21 · AKTYWNA

- **Objaw:** wydanie zaplanowane jako 3.11.1 (TESTY_I_SPOJNOSC E13). Dopóki praca stoi bez commita,
  `release-check.js` proponuje patch i jest zielony; commit `feat(models): …`, jaki zwykle kończy etap,
  zmieniłby propozycję na 3.12.0, a numery modów, których kopie dotyka, na kolejny minor.
- **Przyczyna:** `core/tools/release-version.js` liczy poziom z typów commitów od bazy: `feat` albo
  znacznik łamiącej zmiany → minor, reszta → patch; `podbicie` wymaga numeru co najmniej równego
  propozycji. Odczyt kodu i raportu przed commitem, czerwieni na żywo nie wywołano.
- **Obejście:** numer z planu jest poprawkowy → praca idzie commitem `fix(…)`; praca naprawdę jest
  nową funkcją → zmienia się numer, nie typ commita. Podbicie numerów osobno, `chore(release)` (L-0305).
- **Zasięg:** `/relai-release` i hook `pre-push` tego repo.

### P-080 — Sesja `claude -p` nie zapisze `docs/USTAWIENIA.md` ani `CLAUDE.md`: pytanie `config-protection` nie ma odbiorcy · 2026-12-20 · AKTYWNA

- **Objaw:** pomiar `/relai-update` w `claude -p --permission-mode acceptEdits` na kopii fixtury
  (TESTY_I_SPOJNOSC E9) kończy się „aktualizacja wykonana częściowo”: zapisy `docs/USTAWIENIA.md`
  wracają zablokowane, marker zostaje na starej wersji. Sesja poprawnie tego nie obchodzi.
- **Przyczyna:** hook `config-protection` zwraca werdykt `ask`; w sesji nieinteraktywnej nikt go nie
  zatwierdza, więc działa jak odmowa — także przy `acceptEdits` (zdanie przewodnika „w trybie
  automatycznej akceptacji przechodzi” dotyczy sesji interaktywnej).
- **Obejście:** zachowanie, które zapisuje ustawienia albo `CLAUDE.md` (migracja, odpowiedź „nie”
  na pytanie o mapę), mierzysz sesjami interaktywnymi człowieka na kopii w `%TEMP%`, z niewydanym
  drzewem przez `--plugin-dir` i zainstalowanym `relai` wyłączonym plikiem `--settings`; transkrypty
  czytasz z `~/.claude/projects/<slug kopii>/`. Sesje `-p` wystarczą do dowodu samego rozpoznania
  (lista zmian, kryterium `draft` kod 0 / kod 2).

### P-079 — `codex` w terminalu kończy się „config/read failed in TUI”, gdy CLI jest starszy niż serwer Codex Desktop · 2026-12-20 · AKTYWNA

- **Objaw (TESTY_I_SPOJNOSC E8, zaufanie hooka-sondy):** `codex` uruchomiony w folderze sondy
  zapisał zaufanie folderu, a przy kolejnym starcie wypisał `Error: config/read failed in TUI`
  i wyszedł z kodem 1. Zaufania hooka w `config.toml` nie było. `codex doctor` w tym samym
  folderze: „config loaded”, 0 błędów.
- **Przyczyna:** przy otwartej aplikacji Codex Desktop TUI nie stawia własnego serwera, tylko
  łączy się z jej serwerem aplikacji przez gniazdo sterujące (`~/.codex/app-server-control/`).
  CLI 0.177.4 rozmawiał z serwerem 0.179.0, a żądanie `config/read`
  (`tui-project-trust-read-…`) nie dostało odpowiedzi. Log: tabela `logs` w
  `~/.codex/logs_2.sqlite` (pole `feedback_log_body`), nie pliki w `~/.codex/log/`.
- **Obejście:** `codex update` do wersji serwera (`codex doctor` podaje ją w sekcji Background
  Server → `app-server version`), potem `codex` w folderze i `/hooks`. npm może zostawić katalog
  `.codex-*` z zablokowanym `codex.exe` (`EPERM` przy sprzątaniu) — aktualizacja i tak przechodzi.
- **Zasięg:** Codex CLI 0.177.4 → 0.179.0, Codex Desktop 26.1215, Windows 11.

### P-078 — Raport agenta uruchomionego z modu wraca do głównego czatu bez bramek modu · 2026-12-02 · AKTYWNA

- **Objaw:** pomiar POMIAR_E10 nr 23: `/relai-research deep` na stronie z fałszywym `API_KEY=`.
  Skaner modu wstrzymał wszystkie części raportu badania, a mimo to do głównej sesji przyszły
  cztery wiadomości „Subagent hand-back” z surowymi raportami agentów, w trzech z nich klucz.
- **Przyczyna:** silnik oddaje raport każdego agenta jego rodzicowi (P-064: drugi raz, obok
  `turn.complete`). Bramka modu na `turn.complete` niczego nie zatrzymuje, bo hand-back idzie
  osobną drogą. Bramki na wejściu agenta też nie ma (P-075).
- **Obejście:** hook `agent.report` na własnym typie agenta: tekst trafia do modu, a odpowiedź
  `{ consumed: powód }` sprawia, że rodzic nie dostaje nic (`research/hooks/register.tsx`,
  `isOwnReport`). `turn.complete` agenta może mieć wtedy pustą odpowiedź, więc tekst bierzesz
  z `agent.report`. Zdarzenie istnieje od silnika 2.1.332: `claude` 2.1.323 z PATH odrzuca cały
  moduł („"agent.report" is not an event”). Testy modu uruchamiasz binarką aplikacji
  (`"$CLAUDE_CODE_EXECPATH" plugin test …`, P-024). Wynik hooka (i atrapy w teście) musi mieć
  `{ text }` albo `{ consumed }` — inny kształt silnik pomija („returned neither { text } nor
  { consumed }”). Hand-back w transkrypcie: wiadomość `user` z `isMeta`, treść od
  `Another Claude session sent a message:` + nowa linia + `<agent-message …>` ze znacznikiem
  `[Subagent hand-back]` — licz po kopercie, nie po frazie (cytaty; `count-handback.cjs`
  w `docs/plany/POPRAWKI_MODOW/`).
- **Zasięg:** Claude Code 2.1.332 (desktop), `relai-research` 0.1.1; `relai-browser` (opis
  słowami) — poprawione w POPRAWKI_MODOW E1 (2026-12-02, niewydane do E5), pomiar POMIAR_E1.

### P-076 — `next(e)` hooka `AbovePrompt` to od 2.1.323 uchwyt silnika, nie drzewo pasków pod spodem · 2026-11-17 · AKTYWNA

- **Objaw:** kreska między paskami RelAI zniknęła na desktopie; testy „a RelAI bar beneath”
  i odcisk drzewa desktopu cache-keepera czerwone od E8 („zastane czerwienie wyglądu”, P-070).
- **Przyczyna:** każdy plugin rysuje własny wiersz pasma; `await next(e)` zwraca
  `{ type: 'engine', ref }`, a układ wierszy (z nazwą pluginu, w kolejności łańcucha) dostaje
  dopiero hook `ui.render` na `AbovePromptList`. Drzewo z `ui.drawn()` ma wiersze z polem `part`
  i dopisane przez silnik propsy (np. `isInteractive` przy `Svg`).
- **Obejście:** sąsiada czytaj w hooku `AbovePromptList` (tylko odczyt, `next(e)` bez zmian) i
  przerysuj pasek przy zmianie (`$.ui.invalidate('ui.render')`). W teście zamontuj
  `AbovePromptList` z `rows: []` — zestaw sam renderuje wiersze. Odcisk drzewa nagrywaj na
  bieżącym silniku i dowiedź, że zmiana pochodzi od silnika (stary kod, ten sam odcisk). Aneks E.10.
- **Zasięg:** Claude Code 2.1.323–2.1.325, panel, progress, cache-keeper.

### P-075 — Mod nie widzi `tool.call` ani `turn.step` agentów, których sam uruchomił · 2026-11-17 · AKTYWNA

- **Objaw:** Research deep: wszystkie źródła „page not read”, rekordy części `measured: false`,
  bramka narzędzi agentów w hooku `tool.call` nigdy nie zadziałała — choć agenci pobierali strony.
- **Przyczyna:** spawn z `$.agent.spawn` biegnie „pod originem” modu; silnik pomija hooki tego
  samego modu dla zdarzeń z pętli tego agenta (pomijanie rekurencji, `next.origin`). Dochodzi tylko
  `turn.complete`. Inny mod (np. Model Router) te zdarzenia widzi. Potwierdzone sondą na kopii
  pomiarowej (E10, plik `research-probe.jsonl` w scratchpadzie sesji).
- **Obejście:** ograniczenia narzędzi własnych agentów — przez `$.agent.register` z `tools`
  (blokadę trzyma silnik), nie przez hook `tool.call`; zużycie i odczyty agentów — z rekordu
  innego modu albo z `turn.complete`. Aneks E.7.
- **Zasięg:** Claude Code 2.1.325, E10 MODY_OSZCZEDZANIA.

### P-074 — Kopia modu w `dev-mods` nie przeładowuje się od identycznego zapisu · 2026-11-17 · AKTYWNA

- **Objaw:** po zmianie stanu wczytywanego przy `session.start` (wiersz zgody, ustawienia) mod
  działa na starej wartości, mimo ponownej instalacji kopii.
- **Przyczyna:** `/reload-plugins` nie czyta katalogu `~/.claude/dev-mods/<sesja>/` (L-0322),
  a obserwacja katalogu przeładowuje mod dopiero po realnej zmianie pliku; skrypt kopiujący,
  który pomija pliki bez zmian, nie wywołuje przeładowania.
- **Obejście:** dopisać do `hooks/register.tsx` kopii komentarz z godziną i sprawdzić datę
  modyfikacji przed pomiarem (L-0338). Obserwację katalogu uruchamia skill `plugin-authoring`.
- **Zasięg:** Claude Code 2.1.325, pomiar E10.

### P-073 — Hook ma 10 s budżetu; czekanie w kolejce też się liczy · 2026-11-17 · AKTYWNA

- **Objaw:** `agent.spawn hook skipped: ran past its 10s budget`, potem `next() after it settled`;
  Browser `describe` czasem przepuszcza obraz bez zmian.
- **Przyczyna:** zwykłe `await` (kolejka kart, wywołanie modelu) liczy się do 10 s budżetu hooka;
  oczekiwanie wewnątrz `$.ui.ask` się nie liczy. Po przekroczeniu silnik idzie dalej bez hooka,
  a spóźniony `next()` kończy się błędem.
- **Obejście:** nie kolejkować czekania w hooku — przy zajętej karcie odpowiedzieć od razu
  (Model Router, Aneks E.5; karta załogi E6); długą pracę modelu planować z zapasem i bezpiecznym
  wynikiem domyślnym (Browser, Aneks E.3).
- **Zasięg:** Claude Code 2.1.323–2.1.325.

### P-072 — Duży wynik MCP trafia do pliku, zanim zobaczy go hook · 2026-11-17 · AKTYWNA

- **Objaw:** Input Router nie skraca bardzo dużego wyniku konektora (pomiar: 62 951 znaków),
  choć mniejszy (~20 tys.) przetwarza.
- **Przyczyna:** silnik sam zapisuje ponadwymiarowy wynik narzędzia do pliku i podaje Claude
  ścieżkę; hook `tool.call` dostaje już tę wersję.
- **Obejście:** brak po stronie modu; opisane w README Input Routera. Dowód effortu na żywo
  bierz z transkryptu (`perTurnEffort` w JSONL sesji), nie z rekordu modu.
- **Zasięg:** Claude Code 2.1.325, pomiar E10 (wiersz 10).

### P-071 — `config.list` działa w hooku, lecz nie jest metodą obiektu testu · 2026-11-13 · AKTYWNA

- **Objaw:** w ciele testu `$.config.list()` daje `TypeError: $.config.list is not a function`.
  Hook korzystający z tej operacji bez atrapy zgłasza `no implementation for config.list`.
- **Przyczyna:** zestaw testowy udostępnia na obiekcie testu `config.set` i `config.describe`,
  a odczyt listy przez skompilowany hook jest osobnym wywołaniem wymagającym liścia testowego.
  Nowy, nienadpisujący błędu zapis `command.register` także wymaga jawnej odpowiedzi testu.
- **Obejście:** dla hooka podstawić `on('config.list', ...)` z rzeczywistym kształtem wierszy
  `{key, value, provider}`, zapis obsłużyć `on('config.set', ...)`, rejestrację komend osobno.
  W E9 robi to `cache-keeper/hooks/config-fixture.ts`; test migracji przechodzi przez prawdziwy
  `session.start`, komendę i `config.set`, obok testów czystej logiki. Odpowiedź zapisu może
  nieść inną wartość niż żądana — runtime czyta wynik, nie pierwotne wejście.
- **Zasięg:** Claude Code 2.1.323, Windows, E9 MODY_OSZCZEDZANIA. Dowody w katalogu E9:
  `config-api.txt`, `config-review-red2.txt`, `config-final.txt`. Nie zastępuje pomiaru `/config` w E10.

### P-070 — Silnik 2.1.323 i sandbox Codeksa: limity HTTP, przestrzenie `$` i zastane testy wyglądu · 2026-11-13 · AKTYWNA

- **Objaw:** `$.http.fetch(url, { timeoutMs, redirect })` nie przekazuje tych dwóch opcji do
  transportu; wrapper wydanego builda zachowuje tylko method, headers, body, compress, auth
  i socketPath. `withDeadline($.clock, ...)` odrzuca kompilator hooków: „$.clock is used as a
  value”; wolno przekazać funkcję wołającą `$.clock.after(ms, fn)`, nie samą przestrzeń nazw.
- **Obejście:** zapasowy GET Research używa tablicy argumentów curl, limitu 20 s i 40 000 B,
  bez śledzenia przekierowań. Deadline WebSearch porzuca odpowiedź po 90 s; nie dowodzi
  zatrzymania narzędzia. Pomiar transportu na żywo pozostaje w E10 (Aneks C).
- **Testy:** `mock.clock().advance()` uruchamia callback, ale nie czeka na jego dalszą pracę
  async; test kończy się odczytem stanu po opróżnieniu dispatchy, nie zaraz po advance.
  W sandboxie `spawnSync node EPERM` i `spawnSync git EPERM` czerwienią także asercje
  `null !== 0`, a test documents pada wcześniej na `stdout.split`. Sam brak słowa EPERM
  w raporcie nie oznacza regresji. Cztery czerwienie wyglądu panel/progress/cache-keeper
  powtórzone na kopiach HEAD w tym samym silniku — nie są zmianą E8; bramka poza sandboxem.
- **Zasięg:** E8 MODY_OSZCZEDZANIA, Claude Code 2.1.323, Node 24.13.1, Windows.
  Dowody: katalog roboczy E8, `baseline-*.txt`, `environment-probe.cjs`, testy runtime.

### P-069 — `claude plugin test`: kolejność `--file` decyduje o procesie potomnym · 2026-11-12 · AKTYWNA

- **Objaw:** w sandboxie Codeksa `claude plugin test model-router --file hooks/judge.test.ts`
  uruchomił wszystkie pliki pluginu jako podprocesy i każdy dostał `uv_spawn EPERM`.
- **Obejście:** `claude plugin test --file model-router/hooks/judge.test.ts model-router`
  uruchomił wskazany plik bez procesu potomnego. Wynik pojedynczego pliku jest raportem JSON;
  samego kodu wyjścia nie wystarczy uznać za sukces — także przy nieudanej asercji był `0`.
- **Zasięg:** Claude Code używany przez E7 MODY_OSZCZEDZANIA, Windows, sandbox Codeksa; pełne
  zestawy nadal wymagają bramki poza sandboxem.

### P-068 — Silnik modów 2.1.321: narzędzie modu, budżet hooka 10 s i karta z wieloma pytaniami · 2026-11-12 · AKTYWNA

- **Objaw:** hook `tool.call` narzędzia modu czekający na przycisk panelu (własna obietnica) —
  „tool.call hook skipped: ran past its 10s budget”; `$.tool.call({ tool: 'AskUserQuestion',
  questions })` z modu — „runs the AskUserQuestion tool: that is $.ui.ask (host check)”; w `plugin
  test` panel zamontowany przed kliknięciem nie przerysował się po `$.ui.invalidate`.
- **Przyczyna (sonda E6):** budżet hooka liczy własne czekanie modu, nie wywołania `$` w toku
  (`$.ui.ask`, `$.model.complete`, `next`); `$.ui.ask` to jedna karta z 2–4 przyciskami, a pytania
  wielokrotnego mod zadać nie może; przerysowanie panelu wywołuje zapis wartości `$.state`, którą
  rysunek czyta.
- **Obejście:** wybór na wiersz w panelu, decyzja zamykana jedną `$.ui.ask` (czekanie na nią
  mieści się w budżecie); nic nie kolejkujesz zwykłym `await` na obietnicy w hooku; panel czyta
  licznik w `$.state`, zmiana go podbija. Narzędzie zarejestrowane przez mod (`$.tool.register`)
  model główny woła w trybie auto bez odmowy klasyfikatora (P-057 dotyczy wywołań *z* modu).
- **Zasięg:** Claude Code 2.1.321, desktop, Windows. Pomiar: `plany/MODY_OSZCZEDZANIA/POMIAR_E6.md`.
  Na 2.1.353 budżet hooka to 40 s (P-082).

### P-067 — Silnik modów 2.1.321: `agent.spawn`, domyślny model subagenta i `$.ui.ask` w teście · 2026-11-12 · AKTYWNA

- **Objaw:** mod routera wziął model rodzica za bazę subagenta bez `model` i nie przypiął
  poziomu — subagent ruszył na innym modelu; w `plugin test` atrapa `on('ui.ask', …)` daje
  „"ui.ask" is not an event”; dwa równoległe spawny pokazały dwie karty mimo „zawsze mój” na
  pierwszej.
- **Przyczyna (sonda i pomiar E5):** `env.CLAUDE_CODE_SUBAGENT_MODEL` w ustawieniach jest
  domyślnym modelem subagenta bez `model` (hook go zmienia — to nie „model forced” z typów);
  wznowienie niesie w `e.model` pełny identyfikator poprzedniego przebiegu; fork ma `fork: true`
  i model rodzica. `$.ui.ask` to `tool.call` narzędzia `AskUserQuestion` (atrapa: `on('tool.call', …)`
  z `{ result: { questions, answers } }`). Zapis `$.state` nie jest widoczny dla równoległego
  hooka, zanim jego własny się nie skończy.
- **Obejście:** bazę bierz z `env.CLAUDE_CODE_SUBAGENT_MODEL` (ostatni z plików user → projekt →
  local), dopiero potem z `parentModel`; wznowienie i fork pomijaj; stan potrzebny równoległym
  hookom trzymaj także w zmiennej modułu; karty kolejkuj w module. Panel w teście: `$.ui.mount`
  z `{ plugin, component, requestId, props }`.
- **Uzupełnienie 2026-12-22 (CLI 2.1.354, TESTY_I_SPOJNOSC E14):** pole `model` w pliku agenta wygrywa
  ze zmienną środowiskową, a model z wywołania `Agent` wygrywa z plikiem; `effort` z pliku działa zawsze.
  Baza ze zmiennej jest więc prawdziwa tylko dla agenta bez pola `model`.
- **Zasięg:** Claude Code 2.1.321, desktop, Windows. Pomiar: `plany/MODY_OSZCZEDZANIA/POMIAR_E5.md`.

### P-066 — Silnik modów 2.1.321: wynik konektora MCP w hooku `tool.call` to sama tablica bloków · 2026-11-11 · AKTYWNA

- **Objaw:** typy silnika opisują wynik MCP jako `McpToolResult` `{ content, isError,
  structuredContent }` i proweniencję serwera (`McpServerProvenance`); kod pisany z typów nie
  znalazłby treści.
- **Przyczyna (sonda E4, dwa przebiegi, sześć konektorów):** `await next(e)` daje
  `{ ref, result, text }`, a `result` to **tablica bloków** (`[{ type: 'text', text }]`); JSON
  przychodzi jako napis w bloku; w `e` są tylko argumenty, `tool` i `tool_use_id` — bez `server`.
  Wynik 35 833 znaków dociera do modelu w całości (bez `persistedOutputPath`, inaczej niż Bash).
- **Obejście:** hook zwraca własne `{ result: [{ type: 'text', text }] }` (bez `ref`) — przyjęte na
  żywo; serwer tylko z nazwy narzędzia `mcp__<serwer>__<narzędzie>`. Hook na `tool.call` dla MCP
  z dopasowaniem RegExp `{ tool: /^mcp__/ }`.
- **Zasięg:** Claude Code 2.1.321, desktop, Windows. Pomiar: `plany/MODY_OSZCZEDZANIA/POMIAR_E4.md`.
- **Bez człowieka przy komputerze:** kopia modu w dev-mods wczytuje się na końcu tury — tura
  kończy się też wtedy, gdy model czeka na polecenie puszczone w tle; `claude plugin disable` bez
  `/reload-plugins` zmienia tylko `settings.json` (bliźniak w nim wyłączony), plugin działa dalej.

### P-065 — Silnik modów 2.1.321: duży wynik Bash w hooku `tool.call` jest już ucięty · 2026-11-11 · AKTYWNA

- **Objaw:** `relai-input-router` (E3) dał notatki do `cat` logu 127 754 znaków; Haiku zobaczył 355
  linii, a model i tak dostał „Output too large … Full output saved to …” z 2 KB podglądu (notatek).
  Rekord rejestru 7500 → 585 tokenów zawyżał zysk.
- **Przyczyna:** wyjście Bash ponad ~30 tys. znaków silnik zapisuje do `tool-results/` i w wyniku
  ustawia `persistedOutputPath` / `persistedOutputSize`; `stdout` w hooku to już przycięta część,
  a model dostaje tylko podgląd (L-0296).
- **Obejście:** mod przepuszcza wynik z `persistedOutputPath` (`bashRoute`, `isPersisted`). Pełny
  tekst leży pod tą ścieżką, gdyby kiedyś notatki miały go czytać.
- **Zasięg:** Claude Code 2.1.321, desktop, Windows. Pomiar: `plany/MODY_OSZCZEDZANIA/POMIAR_E3.md`.
- **Read po wyłączeniu pluginu:** `claude plugin disable` nie zdejmuje pluginu z działającej sesji —
  dopiero `/reload-plugins` (ten sam pomiar).

### P-064 — Silnik modów 2.1.321: pięć zachowań zmierzonych w E2 planu MODY_OSZCZEDZANIA · 2026-11-11 · AKTYWNA

- **`h` w pliku `.tsx` modu:** JSX kompiluje się do globalnego `h`; lokalne `const h = …` w tej
  samej funkcji co JSX daje „Cannot access 'h' before initialization” i zakładka się nie
  rysuje. Nie nazywaj zmiennych `h`.
- **`$.model.complete` przyjmuje tylko tekst** (`prompt`: string albo bloki tekstu) — obrazu nie
  przekaże. Opis obrazu: ukryty subagent (`$.agent.register` + `agent.offer` → `isOffered:false`)
  z narzędziem Read na pliku zapisanym przez konektor (`[Image: source: …]`).
- **`$.agent.spawn` — `model` tylko aliasem** `sonnet|opus|haiku|fable`; pełny identyfikator →
  `InputValidationError` od narzędzia Agent. W `plugin test` atrapa przyjmuje wszystko, a
  `agentId` ustawia wyłącznie rdzeń (atrapa odpowiadająca bez `next` nie uruchamia agenta).
- **Raport subagenta uruchomionego z modu wraca do głównej sesji drugi raz** — jako wiadomość
  „Subagent hand-back” obok odpowiedzi odebranej przez `turn.complete`. Treść pomocnika jest
  w kontekście dwa razy.
- **`$.ui.log` w modzie przeładowywanym z dev-mods nie trafia do transkryptu**; powód awarii
  zapisuj do pliku. `zrzut-panelu.ps1 -Press` nie przełącza przycisków filtra zakładki (kliknięcie
  ręczne — tak); `/reload-plugins` nie wczytuje `~/.claude/dev-mods/<sesja>/` bez obserwacji
  uruchomionej skillem `plugin-authoring` (L-0322).
- **Zasięg:** Claude Code 2.1.321, desktop, Windows. Pomiar:
  `docs/plany/MODY_OSZCZEDZANIA/POMIAR_E2.md`.

### P-063 — Silnik modów 2.1.321: sześć zachowań zmierzonych sondą E1 planu MODY_OSZCZEDZANIA · 2026-11-11 · AKTYWNA

- **`turn.step` tylko jako generator:** hook `async ($, e, next) => next(e)` → `plugin validate`
  „No digest … the hook on "turn.step"”; działa `async function* (…) { return yield* next(e) }`.
  To samo dotyczy `process.spawn`.
- **`$.fs` nie ma dopisywania** (`read`, `write`, `list`, `exists`); dopisywanie przez odczyt
  i nadpisanie przy dwóch zdarzeniach naraz zgubiło linię i wstawiło bajty NUL. Obejście: kolejka
  zapisów w module i plik na sesję (`core/panel/savings-ledger.mjs`).
- **Read pliku PNG dociera do hooka jako JPEG** (`file.type: 'image/jpeg'`, wymiary bez zmian) —
  silnik przekodowuje przed `tool.call`.
- **`session.start.isInteractive` jest `false` także na desktopie z człowiekiem.** Sesję bez
  człowieka rozpoznaje `prompt.submit.origin.kind`: `composer` (człowiek), `sdk` (`claude -p`),
  `task-notification` (zdarzenie tła, `isMeta: true`).
- **Komenda `/…` wpisana przez człowieka nie wywołuje `prompt.submit`** — tylko `command.run`.
  Uzupełnienie 2026-12-22: na 2.1.354 w `claude -p` `prompt.submit` widzi komendę i ma pole `command`;
  w aplikacji (2.1.353) potwierdzony jest `command.run` z `origin.kind: 'composer'`.
- **Wejście `turn.step` pokazuje `effort` sprzed nadpisania**, a `$.config.list()` nie ma wiersza
  `effort` — efektu `next({...e, effort})` nie da się odczytać z modu.
- **Zasięg:** Claude Code 2.1.321, desktop, Windows. Pełne wyniki:
  `docs/plany/MODY_OSZCZEDZANIA/SONDY.md`.

### P-062 — `claude plugin update` bez `--scope` podbija tylko zakres bieżącego katalogu · 2026-10-28 · AKTYWNA

- **Objaw (wydanie 3.7.0, maszyna w trybie „RelAI tylko w projektach”):** `claude plugin update
  relai@relai` z katalogu repo mówi „updated from 3.6.0 to 3.7.0 for scope local
  (C:\Users\Lukasz\Desktop\RelAI)”. Cache 3.7.0 jest zgodny z tagiem, a świeża sesja `claude -p`
  w tym samym katalogu ładuje plugin z `…\cache\relai\relai\3.6.0`.
- **Przyczyna:** `installed_plugins.json` ma dla pluginu wpis `scope: user` i wpis `scope: local`
  na każdy projekt (`projectPath`). Aktualizacja bez `--scope` dotyka wyłącznie wpisu katalogu
  bieżącego; wpis `user` i wpisy innych projektów zostają na starej wersji, a sesja wzięła ścieżkę
  z wpisu `user`.
- **Obejście:** `claude plugin update relai@relai --scope user` (i każdy mod tak samo), potem
  `node plugin/core/tools/release-verify.js --plugin <plugin> --wersja <N> --sesja` — po nim sesja
  ładowała 3.7.0 i 0.7.1. Wpisy lokalne innych projektów (PolyFlow, PolyFlow-rust, PekaoWektor,
  worktree) zostały na 3.6.0 — która ścieżka wygrywa w sesji tamtych projektów, niezmierzone.
- **Zasięg:** Claude Code 2.1.309 z wpisami lokalnymi pluginu. Lekcja L-0306.

### P-061 — Na Windows plik `claude.md` w podkatalogu jest dla harnessu zagnieżdżonym `CLAUDE.md` · 2026-10-28 · AKTYWNA

- **Objaw (sesja 2026-10-28, procedura bramki trybu ciągłego):** po odczycie
  `.claude/relai/prompt/rodziny/claude.md` w kontekście pojawia się blok „Contents of
  …\rodziny\CLAUDE.md” z całą nakładką rodziny `claude` (6,9 KB). Ten sam blok wraca przy
  odczycie każdego innego pliku z tego katalogu, także nakładki `openai.md`.
- **Przyczyna:** Claude Code wczytuje zagnieżdżony `CLAUDE.md` katalogu, gdy model czyta, pisze
  albo edytuje plik w tym katalogu. System plików Windows (i domyślny APFS w macOS) nie rozróżnia
  wielkości liter, więc `claude.md` przechodzi jako `CLAUDE.md`. Dokumentacja dostawcy nie mówi
  o wielkości liter (odczyt https://code.claude.com/docs/en/memory, 2026-10-28).
- **Obejście:** pliki o nazwie `claude.md` nie mogą stać w katalogach, które model czyta. Dotyczy
  kopii nakładek, którą `provisionPrompt` (`session-signals.js`) robi w każdym projekcie
  użytkownika. **Naprawione 2026-10-28 (KONTEKST_STARTU E1, wydane w 3.7.0):** nakładki noszą
  nazwy `rodziny/nakladka-claude.md` i `rodziny/nakladka-openai.md`, a `provisionPrompt` kasuje
  w projekcie stare kopie `claude.md` i `openai.md`. Zmierzone w dwóch sesjach `claude -p`:
  odczyt `rodziny/openai.md` na zainstalowanym 3.6.0 wstrzyknął `nested_memory`
  `…\rodziny\CLAUDE.md` (7 151 B), odczyt `rodziny/nakladka-openai.md` z `--plugin-dir`
  repozytorium — zero wstrzyknięć. Projekty na 3.6.0 mają starą kopię do aktualizacji pluginu.
- **Zasięg:** Claude Code na systemie plików bez rozróżniania wielkości liter; na macOS
  niezmierzone. Źródło: [ANALIZA KONTEKST_STARTU](archiwum/plany/KONTEKST_STARTU/ANALIZA.md), §3.2.

### P-060 — `Button` na desktopie: przy `label` i dzieciach rysuje `label`; `plain` zostawia natywną wysokość · 2026-10-28 · AKTYWNA

- **Objaw (sonda przycisków paska postępu, MINIPLAN PRZYCISKI_POSTEPU):**
  1. `<Button plain label="Rozwiń" onPress={…}>▾</Button>` rysuje się w aplikacji desktopowej
     jako „Rozwiń”. Znak ▾ z dzieci nie pojawia się.
  2. `plain` zdejmuje z przycisku tło i obrys, ale wiersz z takim przyciskiem jest tak samo wysoki
     jak z `primary`. Odstęp `marginTop` `xs` daje 17 px ekranu przerwy pod segmentami, a `sm`
     22 px (skala ekranu ok. 1,73). Najechanie wskaźnikiem nadal maluje tło przycisku duch.
- **Przyczyna:** typy mówią, że `label` „names the control” obok dzieci. Desktop rysuje swój
  natywny przycisk z `label`, a dzieci pomija. Wysokość przycisku natywnego nie zależy od `plain`.
- **Obejście:** na desktopie krótszy przycisk to krótszy `label` (sam znak albo słowo), nie
  dzieci. Odstęp od elementu powyżej daje `marginTop` z nazwą kroku (`xs`), bo terminal rysuje
  ją jako 0 wierszy.
- **Zasięg:** Claude Code 2.1.309, aplikacja desktopowa; terminal niezmierzony. Źródło: zrzuty
  `docs/zasoby/PANEL_RELAI/zrzuty/PRZYCISKI_POSTEPU_r1–r4_*`, wpis dziennika 2026-10-28.

### P-059 — PowerShell 5.1 nie rozwija tablicy z `ConvertFrom-Json`, a `claude plugin list --json` powtarza plugin per zakres lokalny · 2026-10-28 · AKTYWNA

- **Objaw (plan ZASIEG_PLUGINU E4, polecenie z README):**
  1. `(claude plugin list --json | ConvertFrom-Json | Where-Object id -eq 'relai@relai').installPath`
     zwraca w PowerShellu 5.1 pustą wartość z kodem 0.
  2. Po przełączeniu maszyny w tryb „RelAI tylko w projektach” ten sam wpis `relai@relai` stoi
     na liście trzy razy: `scope: user` i po jednym `scope: local` z polem `projectPath` dla
     każdego projektu z lokalnym `true`, w którym ruszyła już sesja. `.installPath` daje wtedy
     trzy ścieżki sklejone w jedną i `node` pada kodem 1.
- **Przyczyna:** (1) w PS 5.1 `ConvertFrom-Json` oddaje tablicę JSON do potoku jako jeden obiekt,
  więc `Where-Object` porównuje całą tablicę, nie jej elementy. (2) CLI 2.1.304 wypisuje
  instalację osobno dla każdego zakresu, w którym plugin jest włączony; `installPath` jest wszędzie
  ten sam.
- **Obejście:** nawias wokół `ConvertFrom-Json` i pierwszy wpis:
  `((claude plugin list --json | ConvertFrom-Json) | Where-Object id -eq 'relai@relai' | Select-Object -First 1).installPath`
  — zmierzone przed przełączeniem i po nim (README i `KOMENDY.md` od E4). Procedury modelu
  („wpis `relai@relai`, pole `installPath`”) tego nie potrzebują: model wybiera jeden wpis.
- **Zasięg:** każde polecenie PowerShella, które filtruje wynik `claude … --json`. Źródło: wpis
  dziennika 2026-10-28 (ZASIEG_PLUGINU E4).

### P-058 — `enabledPlugins` lokalnie wygrywa z user, ale worktree go nie dostaje, a cofnięcie „brak klucza” nie ma polecenia CLI · 2026-10-27 · AKTYWNA

- **Objaw (plan ZASIEG_PLUGINU, narzędzie `relai-scope`):**
  1. `claude plugin enable X --scope local` zapisuje `{"enabledPlugins":{"X":true}}` do
     `.claude/settings.local.json` folderu, z którego jest wołane, a ta wartość wygrywa
     z `false` w `~/.claude/settings.json` (zmierzone 2026-10-27, CLI 2.1.304, dwa razy).
  2. `.claude/settings.local.json` jest w globalnym ignore gita, więc nowy worktree go nie ma
     i sesja w worktree startuje ze stanem globalnym.
  3. CLI umie tylko `true` albo `false`. Gdy przed zmianą klucza nie było, `disable` nie jest
     cofnięciem: lokalne `false` wyłączyłoby plugin w projekcie mimo globalnego `true`.
  4. W folderze domowym `.claude/settings.json` to plik użytkownika, a nie projektu.
  5. `enable --scope local` przy pluginie włączonym globalnie i braku klucza lokalnego kończy
     się kodem 1: „Plugin "relai@relai" is already enabled at local scope”, bez zapisu
     (zmierzone 2026-10-27 w E2, CLI 2.1.304). Para `disable --scope local`, potem
     `enable --scope local`, zapisuje `true`. Drugie `enable` przy lokalnym `true` znowu daje kod 1.
- **Przyczyna:** precedencja `enabledPlugins` idzie klucz po kluczu, user < project < local.
  Kopię ignorowanych plików do nowego worktree robi `.worktreeinclude` w repozytorium głównym
  (dokumentacja Claude Code, CLI i sesje aplikacji; pomiar w E4 planu). Worktree, w którym
  `.git` jest plikiem, sam nie potrzebuje `.worktreeinclude`, tylko własnego wpisu lokalnego.
- **Obejście:** `relai-scope` pisze przez CLI (P-052) i sprawdza każdy zapis odczytem pliku.
  Odmowę „already enabled/disabled” przy braku żądanej wartości w pliku zakresu obchodzi parą:
  akcja przeciwna, potem żądana (Aneks A planu, od E2).
  Jedyny zapis bez CLI to usunięcie klucza przy `undo`: odczyt, skasowanie jednego klucza
  w `enabledPlugins`, reszta obiektu, wcięcie i końce linii bez zmian, zapis atomowy przez plik
  tymczasowy; plik, który powstał przez `apply` i został pusty, znika. Folder domowy narzędzie
  pomija. Sesję otwierasz w korzeniu projektu — ustawienia lokalne czytane są z folderu sesji.
- **Pomiar R2 (E4, 2026-10-27/28):**
  - CLI 2.1.304, `claude -w <nazwa> -p` w repo z lokalnym `false`: plik
    `.claude/settings.local.json` trafił do nowego worktree **także bez** `.worktreeinclude`
    (z linią i bez niej — 0 trafień kontekstu RelAI w transkrypcie; kontrola instrumentu: bez
    pliku lokalnego 2 trafienia). Linia w `.worktreeinclude` jest więc zapasem dla dróg, które
    kopii nie robią, nie warunkiem w CLI.
  - Aplikacja 2.1.308 (2026-10-28, maszyna w trybie „tylko w projektach”, globalnie `false`):
    nowa sesja aplikacji w worktree repo RelAI (`.claude/worktrees/angry-spence-081996`) ma
    `.claude/settings.local.json` z czterema kluczami zestawu `true` i kontekst startu
    `[RelAI session-context]` — **R2 nie zachodzi** w CLI ani w aplikacji.
- **`undo` zostawia pusty obiekt:** plik lokalny, który miał inne klucze i nie miał
  `enabledPlugins`, po `apply` → `undo` ma `"enabledPlugins": {}` (pierwsze `enable` CLI dodaje
  obiekt, `undo` usuwa tylko klucze). Dla precedencji neutralne, bajtowo nie — 4 pliki na tej
  maszynie (2026-10-28). Drugie `apply` daje stan bajt w bajt równy pierwszemu.
- **Zasięg:** każdy zapis `enabledPlugins` w zakresie `local` (narzędzie `relai-scope`,
  przycisk w `relai-mods` od E3). Źródło: wpis dziennika 2026-10-27 (ZASIEG_PLUGINU E1).

### P-057 — W sesji w trybie auto klasyfikator odmawia `$.mcp.call` wołanego przez mod z kliknięcia · 2026-10-27 · AKTYWNA

- **Objaw (`relai-panel` 0.22.0, projekt TargiKielce, `"permissionMode":"auto"`):** karta „Etap
  planu” z czatem „nowa sesja” → „Tak” → „Nie wysłano … `$.mcp.call(ccd_session, start_session)
  refused: The server-side auto mode classifier gave no verdict for
  mcp__ccd_session__start_session: the request that produced this action did not ask for one.`”
- **Przyczyna:** w trybie auto każde wywołanie narzędzia przechodzi przez klasyfikator, który szuka
  w rozmowie prośby o nie. Wywołanie z przycisku modu nie ma takiej prośby, więc klasyfikator nie
  wydaje werdyktu i silnik rzuca wyjątek. To nie jest odmowa człowieka: ta przychodzi z karty
  aplikacji jako wynik `isError` („The user declined.”).
- **Obejście:** od `relai-panel` 0.22.1 karta po takiej odmowie otwiera sesję deep linkiem i zgoda
  zostaje ważna. Rozpoznanie po brzmieniu powodu („The server-side auto mode classifier gave no
  verdict”), bo prefiks silnika jest różny: na żywo `refused: `, w `plugin test` brak. W teście
  odmowę wywołania na `$` daje `{ deny: reason }` z hooka `mcp.call`, a nie `throw` (wyjątek
  z hooka silnik testowy pomija jako „no implementation”). W wersjach do 0.22.0: czat „świeży”,
  „Kopiuj prompt” albo tryb uprawnień inny niż auto.
- **Zasięg:** każde `$.mcp.call` (i inne wywołanie narzędzia) wołane przez mod bez prośby
  w rozmowie, w sesji w trybie auto. Źródło: wpis dziennika 2026-10-27 (miniplan karty etapu).

### P-056 — Link `claude://code/new?folder=…` z folderem nieznanym aplikacji otwiera sesję w innym folderze · 2026-10-27 · AKTYWNA

- **Objaw (ZGLOSZENIA E4, aplikacja desktop z Claude Code 2.1.308):** link z `folder` =
  `%TEMP%\relai-zgl-e4-cwd` (folder, którego aplikacja jeszcze nie znała) otworzył sesję
  w `C:/Users/Lukasz/Desktop/RelAI`, z wpisanym promptem. Hook projektu z folderu z linku się nie
  odpalił.
- **Obejście:** pierwszą sesję w nowym folderze zakłada człowiek, wybierając folder ręcznie.
  Po każdym otwarciu linkiem sprawdzasz `cwd` sesji (`list_sessions`), zanim uznasz pomiar.
- **Zasięg:** deep link aplikacji desktop; mechanizm `relai-panel` (karta etapu) używa folderu
  projektu, który aplikacja zna, więc go to nie dotyka. Źródło: wpis dziennika 2026-10-27 (E4).

### P-055 — Po `/clear` aplikacja przenosi tytuł starej rozmowy; `session_title` w payloadzie nie znaczy „nie pierwszy prompt” · 2026-10-27 · AKTYWNA

- **Objaw (ZGLOSZENIA E4, 2.1.308, desktop):** nowy transkrypt po `/clear` z paska cache
  (`/handoff` → „Wyczyść i kontynuuj”) zaczyna się rekordem `custom-title` z tytułem starej
  rozmowy, a pierwszy prompt nowej sesji niesie `session_title`. Po `/clear` wpisanym ręcznie
  w sesji z tytułem nadanym przez hook pole bywało puste — zachowanie zależy od ścieżki.
- **Obejście:** „pierwszy prompt” czytasz z transkryptu (`transcript_path`): brak wcześniejszego
  promptu człowieka, z pominięciem opakowań systemowych (`/clear`, `local-command-*`,
  `command-message`, `system-reminder`). Hook `session-title` tak robi.
- **Zasięg:** hooki `UserPromptSubmit`, które rozróżniają pierwszy prompt sesji. Plik fokusu
  nowej sesji panel zapisuje w tej samej chwili co hook (zmierzone raz: 131 ms przed hookiem). Źródło:
  L-0285.

### P-054 — Codex pomija niezaufany hook bez słowa, także `PostToolUse` z `.codex/hooks.json` projektu · 2026-10-24 · AKTYWNA

- **Objaw (plan BEZPIECZENSTWO, E5, sonda hooków na Codeksie 0.155.1):** hooki sondy w
  `.codex/hooks.json` projektu (`SessionStart`, `PreToolUse`, `PostToolUse`) nie odpaliły ani razu.
  `codex exec` nie wypisał ostrzeżenia, a log sondy był pusty. Nie pomogło też zaufanie projektu
  przez `-c projects.'<ścieżka>'.trust_level="trusted"`. W tej samej turze `PreToolUse` pluginu
  RelAI (zaufany) odpalił.
- **Przyczyna:** każdy wpis hooka wymaga zaufania zapisanego w `~/.codex/config.toml`
  (`[hooks.state.'<plik>:<zdarzenie>:0:0'] trusted_hash = "sha256:…"`). Bez niego Codex hooka po
  prostu nie uruchamia. CLI nie ma komendy zaufania. Hasha nie da się odtworzyć z typowych
  serializacji wpisu (29 wariantów, 0 trafień). `--dangerously-bypass-hook-trust` uruchomiłby
  wszystkie niezaufane hooki maszyny.
- **Obejście:** człowiek otwiera `codex` w katalogu i akceptuje hooki w przeglądzie. Potem
  `codex exec` je uruchamia. Po pomiarze wpisy sondy usuwasz z `config.toml` (kopia przed). Pomiar
  dał: `PostToolUse` przychodzi po `Bash` (`tool_input.command` jak w Claude Code) i po
  `apply_patch` (`tool_input.command` = tekst łatki z `*** Add File: <ścieżka>`).
- **Także:** domyślny model z `config.toml` (`gpt-6.1-sol`) nie działa w `codex exec` z kontem
  ChatGPT (`model_not_found`), więc sonda podaje model flagą `-m`. Hook RelAI w Codeksie po
  aktualizacji pluginu też czeka na zaufanie w przeglądzie hooków.
- **Zasięg:** Codex CLI 0.155.1, Windows 11.

### P-053 — Mod: `/reload-plugins` nie budzi niezmienionego modułu, a `$.settings.read()` łapie zapis pliku bez przeładowania · 2026-10-23 · AKTYWNA

- **Objaw (plan RELAI_MODS, E3, kokpit `relai-mods` na żywo):**
  1. Stan „załadowany” brany z `$.settings.read()` (scalone `enabledPlugins`): po kliknięciu
     „Włącz” i z powrotem „Wyłącz” pasek „1 zmiana czeka na przeładowanie” został, choć plik
     wrócił do stanu wyjściowego.
  2. Migawka stanu w `session.start` z nasłuchem `plugin.register` (według typów: „changed modules
     only; all if one hooks engine.create/plugin.register”): pasek raz zniknął po
     `/reload-plugins`, a przy drugim przeładowaniu został.
- **Przyczyna (sonda w `$.store`, dwa ręczne przeładowania):**
  - `$.settings.read()` czyta migawkę silnika, którą silnik odświeża sam kilka sekund po zmianie
    pliku. P-052 pkt 4 zmierzył tylko chwilę zaraz po zapisie: „stara wartość” nie znaczy
    „stan załadowany”.
  - Przy `/reload-plugins` przychodzi `plugin.register` dla **każdego innego** modułu hooków
    (`relai-panel`, `relai-progress`, `relai-cache-keeper` w obu przeładowaniach). `session.start`
    niezmienionego modu przyszedł tylko wtedy, gdy przeładowanie ładowało świeżo włączony mod
    (`filetree`). Zdanie z typów dotyczy rejestracji, nie `session.start`.
- **Obejście:** stan „załadowany” to migawka plików zrobiona w `session.start` i ponownie przy
  każdym `plugin.register` (obserwator z `.catch(($, e, next) => next(e))`, który nigdy nie odrzuca
  modułu). Ograniczenie: bez żadnego innego modu z modułem hooków przeładowanie nie da sygnału.
- **Inne zachowania zmierzone w tym etapie:**
  - `$.state.set` z hooka `ui.render` silnik odrzuca („drawing is pure”), także zapis z obietnicy
    puszczonej bez `await` w trakcie rysowania. Zapis wolno zrobić z `session.start`.
  - `$.process.run` po przekroczeniu `timeoutMs` **odrzuca** obietnicę, nie zwraca `exitCode`.
  - `$.command.run({ command: 'reload-plugins' })` z przycisku panelu czeka do końca tury modelu.
    Kliknięte w trakcie tury odpowiada odmową dopiero po niej.
  - Silnik testów (`plugin test`) nie ma `$.plugin.register`: ścieżkę sygnału przeładowania
    sprawdza się tylko na żywo.
  - Atrapa `command.run` w teście odpowiada `{ text }`, a nie `{ value: { text } }`.
- **Terminal (E4, 2026-10-24):**
  - Panel modu poniżej 110 kolumn stoi nad promptem, nie w doku.
  - Klawiaturę dostaje po **dwóch** `ctrl+x tab`: pierwsze daje fokus paskowi nad promptem (tu
    `relai-panel`), drugie panelowi. `tab` i `shift+tab` przesuwają pierścień (pole „Szukaj”,
    filtry, przełączniki), Enter naciska.
  - `$.ui.open({ focus: true })` z `command.run` silnik odrzuca, bo prompt nie jest wtedy pusty
    i bezczynny.
  - `/reload-plugins` z przycisku działa (P-052).
- **Zasięg:** Claude Code 2.1.308 (silnik aplikacji), aplikacja desktopowa i terminal (conhost),
  Windows 11.

### P-052 — Mod na desktopie: `claude plugin` z `$.process.run` działa, przeładowania z moda nie ma, a `enable` bierze każde id · 2026-10-23 · AKTYWNA

- **Objaw (spike E1 planu RELAI_MODS, mod `relai-mods` 0.0.1 na żywo):**
  1. Przycisk „Przeładuj” wołający `$.command.run({ command: 'reload-plugins' })` nie zgłasza błędu,
     a pluginy się nie przeładowują. W transkrypcie stoi „/reload-plugins isn't available over a
     remote connection in this session”.
  2. `$.prompt.submit({ text: '/reload-plugins', asUser: true })` odrzuca wywołanie: „a text
     beginning with / would run a command as the user; run one with $.command.run”.
  3. `claude plugin enable nie-ma-takiego@relai-spike --scope user` kończy się kodem 0
     i dopisuje `"nie-ma-takiego@relai-spike": true` do `enabledPlugins` w `~/.claude/settings.json`.
     Kolejne `disable` zostawia klucz z wartością `false`.
  4. `$.settings.read({ source: 'user' })` zaraz po zapisie CLI zwraca starą wartość, a po
     wyłączeniu nadal `true`. Plik na dysku zmienia się od razu.
- **Przyczyna:** (1) sesja aplikacji desktopowej to dla silnika „remote connection”: komenda
  `/reload-plugins` działa tylko wpisana przez człowieka. `$.command.run` **rozwiązuje się**
  tekstem odmowy, zamiast odrzucić obietnicę. (2) Host blokuje komendy przez prompt modu.
  (3) CLI sprawdza tylko format `plugin@marketplace`, nie instalację. Id bez `@` daje kod 1:
  „not found in settings. Use plugin@marketplace format.” (4) `$.settings.read` czyta migawkę
  silnika, a nie plik.
- **Co działa (pomiar 2026-10-23, 3 próby):**
  - `$.process.run(['claude', …])` i `['claude.exe', …]` uruchamiają `claude` z PATH (2.1.304),
    a `claude.cmd` daje ENOENT. Zmienna `CLAUDE_CODE_EXECPATH`, która w Bashu sesji wskazuje
    binarkę aplikacji 2.1.308 pod
    `%LOCALAPPDATA%\Claude-Data\claude_pzs8sxrjxfjjc\claude-code\<wersja>\<hash>\claude.exe`,
    jest dla moda pusta.
  - CLI wołane z moda jest zalogowane (`auth status` → `loggedIn: true`), inaczej niż w P-032.
    Wszystkie 6 wywołań `disable`/`enable` skończyło się kodem 0. Mediana: 661 ms dla włączenia
    i 680 ms dla wyłączenia.
  - Zapis CLI przetrwał minutę działającej aplikacji.
  - `cwd` w `$.process.run` działa: `cmd /c cd` zwraca podany folder.
  - `claude plugin list` pokazuje `security-guidance` (scope `local`, brak wpisu
    w `enabledPlugins`) jako „Scope: local · disabled” zarówno z folderu RelAI, jak i z Parkly.
  - Wpisane ręcznie `/reload-plugins` przeładowuje: 17 pluginów po wyłączeniu `filetree`, 18 po
    włączeniu, komenda `/filetree` znika i wraca, a otwarty panel modu zostaje na miejscu.
- **Obejście:**
  - Przełącznik woła CLI z `$.process.run` z id **wyłącznie z `installed_plugins.json`**: CLI nie
    odrzuci literówki, tylko zapisze śmieć.
  - Odpowiedź `$.command.run` czytasz po tekście, a nie po odrzuceniu.
  - Przeładowanie to plan B z briefu: panel prosi „wpisz /reload-plugins”.
  - Stan pluginu czytasz z pliku, nie z `$.settings.read`.
  - Binarkę `claude` bierzesz z PATH, bo mod nie widzi `CLAUDE_CODE_EXECPATH`.
  - Walidację i testy modu nadal robisz binarką aplikacji z Basha sesji (P-024). Na 2.1.308 jej
    ścieżka to `$CLAUDE_CODE_EXECPATH`, a nie `%APPDATA%\Claude\claude-code`.
- **Terminal (pomiar 2026-10-24, E4):** w sesji `claude --plugin-dir mods` (2.1.308, 80 kolumn,
  conhost) przycisk „Przeładuj” z `$.command.run({ command: 'reload-plugins' })` **przeładowuje**.
  W transkrypcie stoi `/reload-plugins` z odpowiedzią „Reloaded: 14 plugins…”, a po wyłączeniu
  `filetree` „Reloaded: 13 plugins…”. Pasek zmian znika, bo `plugin.register` robi nową migawkę
  (P-053). Plan B dotyczy więc tylko desktopu. Kod nie rozróżnia powierzchni: czyta odpowiedź po
  tekście.
- **Zasięg:** Claude Code 2.1.308 (silnik aplikacji), `claude` na PATH 2.1.304, aplikacja
  desktopowa 3.6556.2, Windows 11; terminal — jak wyżej.

### P-050 — Aplikacja desktopowa: kolumna `Box` nie rozciąga wierszy, a `Svg` w ściśniętym pudełku maleje do zera · 2026-10-23 · AKTYWNA

- **Objaw (odnoga AGENTS_KRABY, kalibracja karty agenta na żywo):** karta zajmuje pół panelu,
  a jej szerokość zmienia się z najdłuższą linią tekstu. Rola się ucina („Develope…”), stan
  najeżdża na rolę. Rysowane imię jednego agenta znika, drugiego jest mniejsze. Test układu jest
  zielony.
- **Przyczyna:** desktop układa `Box` jak CSS (P-043) i w tym miejscu kolumna nie rozciągała
  dzieci na swoją szerokość: każdy wiersz dostawał szerokość swojej treści. Pudełko o bazie zerowej
  (`width={0}` + `flexGrow`) w takim wierszu dostaje prawie nic, a `Svg` we własnym `Box`
  skaluje się do szerokości pudełka (P-043 pkt 3) — aż do zera. Drugie źródło tego samego objawu:
  `Svg` o szerokości zgadniętej z `bodyColumns` (×7 px; na żywo ~9,5 px na kolumnę) stoi
  wyśrodkowane albo zostawia pas pustego miejsca.
- **Obejście:**
  - karta w wierszu (`flexDirection="row"`) z `flexGrow={1} width={0}` — wiersz bierze szerokość
    panelu jak kafle;
  - kolumny karty z `alignItems="stretch"`;
  - rysunek, który ma trzymać rozmiar (imię), stawiaj wprost w wierszu z `overflow="hidden"`,
    nie we własnym pudełku;
  - pasek na całą szerokość jako `Svg` z `width="100%"` w źródle, `preserveAspectRatio="none"`
    i samym `height` w propsach;
  - tekstu do zawinięcia nie rysuj w `Svg`: mod nie zna szerokości panelu w pikselach.
- **Zasięg:** aplikacja desktopowa, zakładka Code, `relai-progress` 0.6.0; terminal bez zmian.

### P-051 — `Button variant="plain"` wywraca cały panel; przycisk bez obramowania to prop `plain` · 2026-10-23 · AKTYWNA

- **Objaw:** po zmianie jednego przycisku karty na `variant="plain"` każdy test montujący panel
  z agentem kończy się `$.ui.mount: no implementation for ui.render`, a na żywo panel by się nie
  narysował. DESIGN.md §7 pisze o „`plain` — przycisk-duch”, co prowadzi do `variant`.
- **Przyczyna:** typ `ButtonProps` ma `variant?: 'primary' | 'secondary'` i osobny prop
  `plain?: true` (jeden znak jako etykieta to wtedy cała kontrolka). Nieznany wariant silnik
  odrzuca, a błąd renderu wygląda jak brak implementacji.
- **Obejście:** `<Button plain label="▾" …/>`. Desktop i tak rysuje natywny przycisk, ale mały.
  Dzieci `Button` to tylko tekst i `Text` — `Svg` w przycisku jest odrzucany, więc chevron
  to znak, nie rysunek.

### P-048 — Strona z three.js: mobilny Chrome oddala widok, gdy element szerszy niż okno stoi w przepływie choć przez chwilę · 2026-10-18 · AKTYWNA (scena 3D zdjęta ze strony 2026-12-28, kod w historii gita)

- **Objaw:** Biurko na telefonie 390 × 844 rysowało płótno 1156 × 2502, cała scena była mała
  i przesunięta (STRONA_RELAI E6).
- **Przyczyna (zmierzona):** budowa sceny ustawiała ekran laptopa (CSS3D) na 1136 px, zanim strona
  dostała klasę `tryb-3d`, która wyjmuje go z przepływu. Mobilny Chrome (`mobile: true`) oddala
  widok do szerokości dokumentu; scena czyta wtedy `innerWidth` = 1156. Bez `mobile: true`
  w emulacji objawu nie ma.
- **Obejście:** `tryb-3d` przed `zbudujScene` (`site/biurko/swiat.js`); `bezSceny()` cofa klasę.
  Kontrola: `innerWidth` i `scrollWidth` = 390 w emulacji z `mobile: true`.

### P-049 — Chrome DevTools: nawigacja samym `#hash` zostawia stary dokument · 2026-10-18 · AKTYWNA

- **Objaw:** pomiar „po zmianie modułu” pokazywał stary kod i stary stan sceny (STRONA_RELAI E6).
- **Przyczyna:** `Page.navigate` na ten sam adres z innym `#hash` to nawigacja w dokumencie: brak
  przeładowania, moduły ES z pamięci.
- **Obejście:** zawsze świeży parametr zapytania (`?k=<czas>#hash`), a po zmianie modułu ES także
  asercja nowego kodu przed kadrem (L-0218). Headless Chrome po polsku przekierowuje EN na `/pl/`:
  język ustawiasz przez `localStorage['relai-jezyk']` w skrypcie startowym.

### P-047 — Zrzut z najechaniem: `SetCursorPos` + `PrintWindow` nie wywołuje `:hover` w `Svg` modu · 2026-10-15 · AKTYWNA

- **Objaw:** kursor przesunięty nad segment „Teraz” albo baterię (także krokami, z pauzami),
  potem zrzut okna `PrintWindow` — rysunek bez stanu najechania, ani własnej kapsuły, ani
  natywnego dymku. Kontrola pozytywna na dymku, który działa od 3.0: też go nie ma.
- **Przyczyna:** nieustalona; `PrintWindow` rysuje okno poza ekranem, a ruch kursora z API nie
  dociera do widoku aplikacji jako najechanie.
- **Obejście:** zrzut z najechaniem robi człowiek (Win+Shift+S) i wkleja do rozmowy; test
  `plugin test` sprawdza obecność `<title>` i brak reguł `:hover`, które zmieniają geometrię.

### P-046 — `autoCompactThreshold` z rozbicia kontekstu pomija `CLAUDE_AUTOCOMPACT_PCT_OVERRIDE` · 2026-10-15 · AKTYWNA

- **Objaw:** `$.session.usage({ breakdown: 'summary' })` podaje `autoCompactThreshold` 967 000
  przy oknie 1M, choć `~/.claude/settings.json` ustawia `CLAUDE_AUTOCOMPACT_PCT_OVERRIDE=65`
  i zmienna jest w środowisku sesji (Łukasz: „mam w systemie ustawione na 65%, wiec przy 650k
  powinno mi to sie compactowac”).
- **Przyczyna (binarka Claude Code 2.1.295, czytana 2026-10-15):** rozbicie liczy próg jako okno
  efektywne − 13 000 (`BAt`), bez nadpisania; kompaktowanie (`Dae` → `xY`) bierze
  `min(floor(okno_ef × pct / 100), okno_ef − 13 000)` dla pct w (0, 100]. Przy oknie efektywnym
  980k i 65 % kompakt rusza przy 637 000, nie 650 000 i nie 967 000.
- **Obejście:** `compactThreshold()` w `cache-keeper/hooks/rings.ts` — próg z rozbicia + 13 000
  daje okno efektywne, nadpisanie z `$.env.get` tym samym wzorem; test na 967k i 65 % → 637k.
  Przy zmianie wersji silnika sprawdzić wzór ponownie (`grep -a "function xY"` w binarce).

### P-045 — Mod: `h()` trzyma `hover` i `press` na węźle, nie w `props` · 2026-10-15 · AKTYWNA

- **Objaw:** w jasnym wyglądzie wiersze drzewa Dokumentów świeciły pod kursorem ciemnym paskiem
  `#302c26` (zrzut Łukasza 2026-10-15), choć `retone` zamieniał `hover.backgroundColor` na klucz
  `promptBorder`, a test `skin.test.ts` to potwierdzał.
- **Przyczyna (zmierzona):** drzewo zapisane z działającego panelu (`$.fs.write` w zainstalowanej
  kopii) ma węzły `{ type, props, children, press, hover }` — 40 węzłów z `hover`, 53 z `press`,
  żaden `hover` w `props`. Funkcja czytająca `props.hover` nie widzi niczego; test na węźle
  zbudowanym ręcznie z `hover` w `props` przechodzi i nic nie dowodzi. `ui.drawn()` i `ui.find()`
  w `claude plugin test` też nie pokazują `hover` — widać go tylko w drzewie, które wychodzi z hooka.
- **Obejście:** każde przejście po drzewie (przemalowanie, kopia ukryta) czyta i pisze `node.hover`
  (i `node.press`), nie `props.hover`; test buduje węzeł w kształcie silnika (`hover` na węźle).
  Kontrola na żywo: sonda `relai-hover-sonda` 0.1.0–0.2.0 — klucz `promptBorder` pod kursorem
  rysuje się w jasnym `#c4c3bf`–`#ceccc8`, także w kanapce nad `Svg`; surowe `#312c25` daje ciemny pasek.

### P-044 — Aplikacja desktopowa: kolor surowy w `Box`/`Text` nie idzie za wyglądem, funkcje CSS odpadają; tło w `Svg` pod tekstem — tak · 2026-10-15 · AKTYWNA

- **Objaw:** panel z kolorami Warsztatu (hex w `Box`/`Text`) zostaje ciemny po przełączeniu
  aplikacji na wygląd jasny; próba `light-dark(...)` albo `var(--…)` w `backgroundColor` daje
  pudełko bez tła i tekst w domyślnym kolorze motywu. Pierwsza wersja sondy rysowała pusty panel
  („has not drawn in this pane”).
- **Przyczyna (sonda `relai-szata-sonda` 0.1.0–0.3.0, plan WYGLAD_PANELU E3; aplikacja
  2.37337.1.0, Claude Code 2.1.295, Windows; zrzuty Łukasza w notatkach etapu):**
  1. **walidator silnika** przepuszcza w `color`/`backgroundColor` każdy napis poza
     `color-mix(...)` jako `Text color` — ten odrzuca **całe drzewo** (`Text prop "color" must be a
     color (a theme key, a name, or hex)`), a desktop pokazuje pusty panel; `claude plugin test`
     z `$.ui.mount` na `desktop` mówi to od razu;
  2. **desktop** rysuje `light-dark()`, `Canvas`/`CanvasText`, `color-mix()`, `var(--…)`
     i `hsl(var(--…))` jak klucz nieznany: tła brak, tekst w kolorze domyślnym; hex i `red` bez
     zmian w obu wyglądach;
  3. `Svg` z `width="100%"` w znacznikach rysuje się w ok. 375 px (domyślne 300 × 150 skalowane);
     `Svg` o stałym `width`/`height` w znacznikach skaluje się do szerokości miejsca z zachowaniem
     proporcji (2000 × 48 → 1262 × 30 px);
  4. `Box position="absolute"` ze `Svg` maluje się **nad** rodzeństwem w toku, także z
     `position="relative"` — tekst pod nim znika;
  5. **„kanapka” działa:** pudełko `position="relative" overflow="hidden"` → treść w toku (nadaje
     wysokość, ukryta pod tłem) → `Box` absolutny `top/left/right/bottom={0} overflow="hidden"` ze
     `Svg` 4000 × 4000 i paletami w `@media (prefers-color-scheme: light)` → ta sama treść w `Box`
     absolutnym `top/left/right={0}`. Tło przełącza się z wyglądem aplikacji, rośnie z zawiniętym
     tekstem (karta 40 kolumn, 3 linie), `Button` w górnej warstwie działa. **Tło musi być
     wyższe od treści przy każdej szerokości:** `Svg` 4000 × 4000 w wąskim panelu (~500 px)
     kończy się po ~500 px wysokości i spod niego prześwituje ukryta kopia (Łukasz: „jest problem
     przy pomniejszeniu zakladki”) — znaczniki 1000 × 100000 (1 : 100). Każde `Svg` z niepustym
     `alt` — z pustym desktop go nie rysuje i kopia wychodzi na wierzch. Ukryta kopia ma własne
     klucze (silnik odrzuca dwa `Button` o jednym kluczu; `children` elementu leżą na wierzchu,
     nie w `props`).
  6. Wiersz desktopu ma ok. 24 px (karta 3 wiersze = 71 px), nie 16.
- **Obejście:** powierzchnia z marką w obu wyglądach — kanapka z pkt 5; tekst nad nią w kluczach
  motywu (pkt 2 i P-042). Każde drzewo przed pokazem przez `plugin test` z montażem na desktopie.
- **Zasięg:** aplikacja desktopowa, zakładka Code, Windows; terminal nie ma `Svg` — tam karta bez
  warstw. Czytnik ekranu czyta treść kanapki dwa razy — niezmierzone.

### P-043 — Aplikacja desktopowa: układ modu liczy się jak CSS, nie jak Ink — tekst nie zwęża się poniżej najdłuższego słowa · 2026-10-14 · AKTYWNA

- **Objaw:** w wąskim panelu podziału okna przycisk „Otwórz” wypada za prawą krawędź kafla, choć
  dostał `flexShrink={0}`, a test układu (model Yoga: wszystko kurczy się do zera) jest zielony;
  „przekazania /relai-handover” stoi w jednej linii szerszej niż wiersz; nagłówek Kalam obok
  „Rozwiń” wypycha przycisk z karty, a w innym miejscu ten sam nagłówek rysuje się pomniejszony.
- **Przyczyna (odnoga PANEL_WASKI, aplikacja 2.37337.1.0, Claude Code 2.1.295, Windows; zrzuty
  `docs/zasoby/PANEL_RELAI/zrzuty/PANEL_WASKI_*`):** typy nazywają propsy `Box` „Ink's Box”, ale
  desktop układa je jak CSS flex:
  1. element flex nie zwęża się poniżej swojej treści minimalnej (`min-width: auto`): tekst —
     poniżej najdłuższego słowa (łamanie także po łączniku: „/relai-” „changelog”), przycisk —
     poniżej etykiety; wiersz bez `flexWrap`, który się nie mieści, wychodzi poza rodzica i jest
     przycinany na jego krawędzi;
  2. spacja na **początku** zagnieżdżonego `Text` (`' /relai-handover'`) nie jest miejscem
     łamania — skleja kawałek z poprzednim słowem, także przez łącznik;
  3. `Svg` o stałej szerokości postawione wprost w wierszu trzyma swoją szerokość; we własnym
     `Box` skaluje się do szerokości tego pudełka (przycięcie do 100% rodzica);
  4. tekst proporcjonalny: ~6,8 px CSS na znak przy komórce 7,5 px (8,2 px na 2.1.295; P-024 pkt 3) — znak to mniej
     niż komórka; natywny przycisk dokłada ~3 komórki do etykiety;
  5. zawinięte linie przycisków bez `rowGap` stykają się (natywny przycisk 28 px, P-021 pkt 6).
  6. (2026-10-15, plan WYGLAD_PANELU E2) `Text wrap="truncate"` w `Box` z `minWidth={0}` **nie**
     ucina długiej nazwy: kolumna środkowa `barCard` bierze szerokość całej nazwy (min-content
     wiersza = suma min-content dzieci) i wypycha segmenty i liczbę `a/b` za prawą krawędź karty.
     Ucina dopiero pudełko o bazie zerowej: `width={0}` + `flexGrow` (proporcje grow dzielą
     resztę, np. 3 : 2 dla „w toku” i „następny”). Na krótkich nazwach makiety błąd niewidoczny —
     zrzut `WYGLAD_PANELU_E2_r1_*` z danymi etapu go pokazał. Test: `now?.props.width === 0`.
- **Obejście:** przycisk i ikona w `Box flexShrink={0}`; tekst obok przycisku w wierszu, który
  przy wąskim panelu przenosi przycisk pod tekst (jedna decyzja dla całego panelu wg
  `bodyColumns`, nie wiersz po wierszu); kawałki tekstu w osobnych elementach zawijanego wiersza
  z `columnGap`, nigdy ze spacją na początku; rysunek obok przycisku we własnym `Box`;
  `rowGap` w zawijanym rzędzie przycisków. Instrument: `panel/hooks/narrow.test.ts` (model CSS
  skalibrowany na zrzutach, kontrola pozytywna na każdym objawie).
- **Zasięg:** aplikacja desktopowa 2.37337.1.0, zakładka Code; terminal (Ink) niezmierzony —
  testy terminalowe panelu zielone.

### P-042 — Aplikacja desktopowa: motyw jasny/ciemny widzą klucze motywu i ramka `Svg`, mod go nie widzi · 2026-10-14 · AKTYWNA

- **Objaw:** po przełączeniu aplikacji na wygląd jasny paski RelAI zostają ciemne (kolory
  szesnastkowe), a mod, który chciałby wybrać paletę, nie ma skąd wiedzieć, że wygląd się zmienił:
  wiersz `theme` z `$.config.list()` dalej mówi `dark`, `config.set` nie przychodzi.
- **Przyczyna (sonda `relai-motyw-sonda` 0.1.0–0.2.0, plan WYGLAD_PANELU E1; aplikacja
  2.37337.1.0, Claude Code 2.1.295, Windows):**

  | Co mierzone | Wygląd ciemny | Wygląd jasny | Wynik |
  |---|---|---|---|
  | 23 klucze `ThemeKey` jako `color`, `backgroundColor`, `borderColor` w `AbovePrompt` | kolory motywu ciemnego | kolory motywu jasnego, bez przeładowania | **działa** |
  | to samo w `Pane` | jak wyżej | jak wyżej | **działa** |
  | `inverseText` | prawie czarny | biały na białym tle — niewidoczny | **nie używać** |
  | klucz nieznany (`relaiNieMa`) | kolor tekstu domyślnego, tła brak | jak wyżej | cisza zamiast błędu |
  | surowy `#ff00ff` (kontrola pozytywna) | różowy | różowy | działa |
  | wiersz `theme` z `$.config.list()` po zmianie wyglądu aplikacji | `dark` | `dark` | **nie odzwierciedla** |
  | `config.set` przy zmianie wyglądu aplikacji | — | 0 zdarzeń | **nie przychodzi** |
  | `$.config.set({ key: 'theme', value: 'light' })` przy wyglądzie ciemnym | zapisuje (`value: light`) | — | kolory bez zmian: na desktopie wiersz `theme` nie rządzi kolorami |
  | odczyt `$.config.list()` tuż po własnym `$.config.set` | — | — | zwraca jeszcze wartość poprzednią |
  | `e.props.view` w `ui.render` | `{}` | `{}` | żadnej wskazówki |
  | `@media (prefers-color-scheme)` w `Svg` z `isInteractive` | „widzi CIEMNY” | „widzi JASNY” | **działa** |
  | to samo w `Svg` jako obrazie (z niepustym `alt`) | „widzi CIEMNY” | „widzi JASNY” | **działa** |
  | SMIL (`animateTransform`, `animate`) i animacja CSS w `Svg` z `isInteractive` w paśmie | ruch | ruch | działa |
  | `Button` w paśmie: zmiana stanu w `$.state` i przerysowanie | tak | tak | działa |
  | `Button` z dziećmi `Text` w kolorze / z podkreśleniem (także `plain`) — sonda `relai-przyciski-sonda` 0.1.0 | etykieta domyślna | etykieta domyślna | **ignorowane**: desktop rysuje natywną etykietę |
  | `Button` `variant` primary / secondary, `dimColor`, `plain` | rysowane | rysowane | `plain` na desktopie to przycisk-duch bez obudowy |
  | `primary` obok `secondary` w paśmie | ta sama wysokość (25 px na zrzucie, y 221–245) | — | `secondary` w ciemnym wyglądzie tonie w pasku i **wygląda** na niższy — w paskach RelAI wszystkie przyciski `primary` |
  | `Box` z ramką lub tłem w kluczu i `hover` (`borderColor`, `backgroundColor`) wokół `plain` — sonda 0.2.0 | działa | działa | ale pod kursorem i tak widać osobny natywny przycisk w środku; „przycisk, który jest tylko wrapowany jakimś borderem” (Łukasz) |

- **Obejście:** `Box`/`Text` pasków malujesz kluczami motywu (`text`, `subtle`, `inactive`,
  `success`, `warning`, `error`, `promptBorder`, `claude`, `suggestion`, `permission`) — desktop
  przemalowuje je sam. Znacznik w `Svg` niesie obie palety w CSS: wartość ciemna domyślnie,
  jasna w `@media (prefers-color-scheme: light)` — przełącza się z wyglądem aplikacji, bez kodu
  w modzie. Kolor surowy w `Box`/`Text` (np. paleta panelu RelAI) nie ma drogi do wyglądu
  aplikacji: wybór szaty wymaga przełącznika albo kluczy. Przycisk projektujesz wyłącznie
  natywnym `variant` i `plain` — kolor etykiety i ramka wokół nie dają innego przycisku.
- **Zasięg:** aplikacja desktopowa 2.37337.1.0, zakładka Code, Windows; terminal niezmierzony
  (tam klucze działają natywnie, `Svg` nie ma). Zrzuty:
  `docs/zasoby/PANEL_RELAI/zrzuty/WYGLAD_PANELU_E1_sonda_1…6_*.png`.

### P-041 — Aplikacja desktopowa: pole „następny krok” z przyciskami zasłania paski modów · 2026-10-14 · AKTYWNA

- **Objaw:** sesja kończy turę polem „następny krok” z pytaniem i przyciskami (narzędzie `wrap_up`
  z `ask`/`actions`), a człowiek ma właśnie zrobić zrzut pasków nad promptem — paski RelAI znikają
  z widoku, dopóki pole stoi (Łukasz, odnoga KOMUNIKAT_ZWROTU, 2026-10-14: „jak dajesz te swoje nowe
  okno z możliwością kliknięcia w przyciski … to znikają moje panele z podglądu”).
- **Przyczyna:** pole i paski modów (`AbovePrompt`) zajmują to samo miejsce nad polem wpisywania.
- **Obejście:** przy pomiarze na żywo pasków turę kończysz zwykłym tekstem, bez pola z pytaniem;
  pytanie zadajesz w treści odpowiedzi albo dopiero po zrzucie.
- **Zasięg:** aplikacja desktopowa 2.37337.1.0, zakładka Code.

### P-040 — Aplikacja desktopowa: w podziale okna paski modów rysuje tylko lewy panel · 2026-10-13 · ROZWIĄZANA 2026-10-14

- **Rozwiązanie (odnoga SPLIT_VIEW, pomiar Łukasza 2026-10-14):** aplikacja 2.37337.1.0, Claude
  Code 2.1.295 — te same wersje, przy których błąd jeszcze występował. Poprawka przyszła więc po stronie
  strony zakładki Code (claude.ai), po zamknięciu anthropics/claude-code#99265 (2026-10-14).
  Zmierzone: dwa panele obok siebie, dwa jeden nad drugim, trzy obok siebie — w każdym panelu
  paski (`relai-cache-keeper` także w sesjach spoza RelAI); sesja RelAI w **prawym** panelu ma
  plan, postęp i cache, a `/relai-panel` otwiera tam `Pane`. Zrzuty:
  `docs/zasoby/PANEL_RELAI/zrzuty/SPLIT_VIEW_1…4`. Linia w stopce wycofana (`relai-cache-keeper`
  0.9.0 czyści ją raz — pkt 6 sondy niżej; `relai-panel` 0.17.0). Pkt 3 sondy (`SessionMode`,
  `PromptHint`) niezmierzony ponownie — zostaje jako stan z 2026-10-13.

- **Objaw:** dwie sesje Code w podziale okna (split view). Paski RelAI (plan, postęp, cache) widać
  tylko w lewym panelu; w prawym nie ma żadnego, także paska cache, który działa w każdym folderze.
  Przeniesienie sesji na lewą stronę przenosi paski razem z nią; aktywny (focused) prawy panel też
  jest pusty.
- **Przyczyna:** mody działają w każdej sesji osobno — `relai-panel` pisał pomiar kosztów sesji
  z prawego panelu co turę (`.claude/relai/pomiary/<data>-<sesja>.jsonl`). Proces aplikacji
  (`app.asar` 2.31226.1.0) obsługuje każdą sesję (`servesUiSurface`, zdolność `ui_surface_v1`)
  i rysuje jej paski na prośbę strony: `EngineSurface.uiRender(sessionId, …)` przez IPC. Stronę
  zakładki Code aplikacja wczytuje z claude.ai i to ona prosi o paski tylko dla pierwszego panelu
  podziału. API modów nie mówi modowi, w którym panelu stoi jego sesja — mod nie ma czym tego
  obejść.
- **Obejście:** równoległe projekty trzymaj w **osobnych oknach** (pop-out z menu sesji
  w pasku bocznym) — każde okno rysuje paski swojej sesji (zmierzone: trzy paski w oknie
  pop-out). W podziale okna sesja z paskami RelAI stoi w lewym panelu. Poprawka należy do
  Anthropic: zgłoszenie anthropics/claude-code#99265 (otwarte od 2026-10-11; warunek strony
  `isPanelActive`, prawdziwy tylko dla lewego panelu; nasz pomiar 2.31226.1.0 dopisany w komentarzu
  2026-10-13). `Pane` z `$.ui.open` gaśnie tak samo.
- **Sonda Windows (odnoga `PASKI_W_STOPCE`, 2026-10-13, mod `relai-paski-sonda` z licznikami):**
  1. Paski rysuje tylko **pierwszy** panel podziału — przy trzech panelach środkowy jest pusty jak
     prawy.
  2. **`$.ui.status` rysuje się wszędzie:** w pierwszym i prawym panelu, w oknie pop-out; odświeża
     się w prawym panelu (licznik `#2` → `#3`). To jedyna powierzchnia RelAI w prawym panelu.
  3. `SessionMode`: hook wołany (2–5 razy na turę), dopisana etykieta **nie rysuje się nigdzie**;
     `PromptHint`: hook ani razu nie wołany. Wbrew zgłoszeniu #99265 obie odpadają na Windows.
  4. Prośby o `AbovePrompt` przychodzą w każdym położeniu (pierwszy panel 12, prawy 6, pop-out
     z prawym naraz 9 na turę) — mod **nie odróżni** panelu po prośbach o paski.
  5. Stopka pokazuje linie statusu kilku pluginów w kolejności wczytania, każdą z szarą nazwą
     pluginu przed tekstem (silnik, nie do zmiany); nadmiar ponad szerokość panelu ucina albo
     chowa pod „+N” (okienko „Plugin status lines” po najechaniu).
  6. Linia statusu przeżywa przeładowanie moda: mod, który ją ustawił i przestał, zostawia starą
     — trzeba ją wyczyścić `$.ui.status(undefined)`. `session.start` nie odpalił przy hot reload.
- **Rozwiązanie RelAI (`relai-cache-keeper` 0.7.0 / `relai-panel` 0.15.0):** jedna linia
  statusu w stopce każdej sesji — `<praca sesji a/b etapów> · cache … · 5 h … % · tydz. … % ·
  kontekst …`. Składa ją `relai-cache-keeper` (jeden plugin, bo widać jedną linię), plan bierze
  z pliku `.claude/relai/stopka/<sesja>.txt`, który pisze `relai-panel`; tekst w `core/panel/footer.mjs`.
  W pierwszym panelu i w pop-oucie linia powtarza część pasków — świadoma decyzja Łukasza.
- **Zasięg:** aplikacja desktopowa 2.31226.1.0, Claude Code 2.1.295, Windows 11; pomiar Łukasza
  2026-10-13 (zamiana paneli, okno pop-out, trzy panele). Terminal i VS Code niezmierzone.

### P-039 — `String.replace(wzorzec, napis)` czyta `$`` i `$'` w napisie zastępczym · 2026-10-12 · AKTYWNA

- **Objaw:** skrypt wklejał „Zasady aktywne” z `docs/LEKCJE.md` w miejsce znacznika promptu etapu
  przez `prompt.replace(MARKER, blok)`. Znacznik zniknął, ale nagłówki promptu wystąpiły po trzy
  razy, a wklejonego bloku nie dało się znaleźć w pliku.
- **Przyczyna:** w napisie zastępczym `replace` traktuje `` $` `` jako „tekst przed dopasowaniem”,
  `$'` jako „tekst po”, `$&` jako „dopasowanie”. Zasada 13 rejestru lekcji zawiera `` `$` `` —
  w miejscu każdego wystąpienia wkleił się cały początek pliku.
- **Obejście:** wklejaj cudzy tekst sklejaniem (`pre + blok + post`) albo funkcją
  (`replace(MARKER, () => blok)`), nigdy napisem. Dowód wyniku: każdy nagłówek dokładnie raz
  i blok obecny dokładnie raz, porównany ze źródłem (zasada 5, L-0164).
- **Zasięg:** JavaScript (`String.prototype.replace` i `replaceAll`); ten sam mechanizm ma `sed`
  (`&`, `\1`) i `re.sub` w Pythonie (`\g<0>`). Źródło: FILM_PREZENTACYJNY E5, generacja
  `PROMPT_ETAP_6.md`.

### P-038 — SVG: `pathLength` z `vector-effect="non-scaling-stroke"` tnie kreskę na kawałki · 2026-10-12 · AKTYWNA

- **Objaw:** podkreślenie rysowane animacją `strokeDasharray="1 1"` i `strokeDashoffset` na ścieżce
  z `pathLength={1}` i `vectorEffect="non-scaling-stroke"` w SVG rozciągniętym `preserveAspectRatio="none"`
  wychodzi jako rząd kresek pod słowami, nie jedna linia rysowana od lewej.
- **Przyczyna:** `non-scaling-stroke` liczy kreskę w przestrzeni ekranu, a `pathLength` normalizuje
  długość w przestrzeni użytkownika; po rozciągnięciu SVG wzór kreskowania przestaje odpowiadać
  długości ścieżki.
- **Obejście:** linię w rozciąganym SVG odsłaniasz przycięciem (`clipPath: inset(-50% <reszta>% -50% 0)`),
  jak pytania sceny 2 (`Pytania.tsx`); `pathLength` z kreskowaniem zostawiasz dla SVG bez
  `non-scaling-stroke` (pętle, strzałki).
- **Źródło:** FILM_PREZENTACYJNY E3, 2026-10-12 (scena 1 i nagłówek panelu w scenie 3).

### P-037 — `node --test` uruchomiony z wnętrza `node --test` nie drukuje podsumowania · 2026-10-12 · AKTYWNA

- **Objaw:** test filmu, który odpala zestaw testów rdzenia przez `spawnSync`, czytał z wyjścia
  liczby `ℹ pass` i `ℹ fail` i dostawał `NaN`. Proces potomny kończył się kodem 0.
- **Przyczyna:** proces potomny dziedziczy zmienną `NODE_TEST_CONTEXT` rodzica i raportuje do jego
  runnera protokołem wewnętrznym, zamiast drukować własne podsumowanie.
- **Obejście:** potomka uruchamiasz ze środowiskiem bez `NODE_TEST_CONTEXT` i z jawnym
  `--test-reporter=spec` (`skrypty/manifest.mjs` filmu, `runCoreTests`). Liczby czytasz
  z podsumowania i zatrzymujesz się na `NaN`, nie na samym kodzie wyjścia.
- **Źródło:** FILM_PREZENTACYJNY E2, 2026-10-12.

### P-036 — `node --test <katalog>/` w Node 24 i `python -` w Git Bash · 2026-10-12 · AKTYWNA

- **Objaw:** `node --test testy/` kończy się `MODULE_NOT_FOUND` i raportem „tests 1, fail 1” bez
  żadnego testu z pliku; `python - <<'EOF'` w Bashu sesji wisi do limitu czasu narzędzia.
- **Przyczyna:** Node 24.13.1 bierze katalog podany wprost jako moduł do uruchomienia, nie jako
  miejsce wyszukiwania testów. `python` na tej maszynie to alias sklepu Windows, który czeka na
  wejście zamiast uruchomić interpreter.
- **Obejście:** testy wskazuj wzorcem pliku (`node --test testy/*.test.mjs`) i patrz na liczbę
  testów w raporcie, nie na sam kod wyjścia. Skrypty piszesz w Node narzędziem Write; Pythona nie
  wołasz z heredoku.
- **Źródło:** FILM_PREZENTACYJNY E1, 2026-10-12.

### P-035 — Remotion / Chromium: tekst rozmyty przy najeździe kamery · 2026-10-12 · AKTYWNA

- **Objaw:** w klatce zbliżenia (`scale` 2–3 na warstwie sceny) tekst pasków jest miękki jak
  powiększone zdjęcie, choć klatka bez zbliżenia jest ostra.
- **Przyczyna:** element w środku powiększanej warstwy z transformacją 3D (`perspective`,
  `rotateX`) albo z `backdrop-filter` dostaje własną warstwę kompozycji, rasteryzowaną w skali 1;
  kamera powiększa jej bitmapę, a nie przelicza tekstu. Zwykła transformacja 2D na warstwie
  kamery (`translate` + `scale`, bez `will-change`) jest rasteryzowana w skali docelowej.
- **Obejście:** po zakończeniu ruchu element nie niesie żadnej transformacji (`transform: 'none'`,
  także po sprężynie z przeregulowaniem — warunek na `|1 − k| < 0,001`, nie na `k < 1`); szkło bez
  `backdrop-filter`. Ostrość sprawdzasz na klatce największego zbliżenia (`remotion still --frame`).
- **Źródło:** FILM_PREZENTACYJNY E1, 2026-10-12 (klatka 165, zoom 2,8); lekcja L-0171.

### P-034 — Skill się nie wyzwolił albo wyzwala się za często · 2026-10-12 · AKTYWNA

- **Objaw:** sesja nie zrobiła rytuału, nie otworzyła planu albo nie zaproponowała procedury, choć
  fraza pasuje do opisu skilla; albo odwrotnie — skill planów rusza przy „zaplanuj mi spotkanie”.
  Wniosek „opis jest zły” pada zwykle za wcześnie, bo wyzwolenie zależy od kilku warstw naraz.
- **Przyczyna:** wyzwolenie skilla jest decyzją modelu na podstawie opisu (do 1 024 znaków, trzecia
  osoba, L-0114) — warstwą zawodną; to, co ma działać zawsze, niesie hook albo `CLAUDE.md` (L-0030).
  Pomiar sam bywa źródłem fałszu: zła wersja pluginu (P-005), prompt obcięty powłoką (P-002), limit
  tur kończący sesję przed mierzonym krokiem (L-0113), brak logowania CLI w procesie potomnym
  aplikacji (P-032), siatka hooka odpowiadająca na tożsamość gita mierzącego zamiast na prompt
  (L-0170 — narzędzie zakłada w kopii fixtury repozytorium z `user.name = tester`).
- **Obejście — w tej kolejności:**
  1. **Wersja:** którą treść skilla sesja wykonała — ścieżka pluginu w zdarzeniu `init`
     (`--output-format stream-json --verbose`), nie komunikat CLI (P-005, L-0085).
  2. **Logowanie:** `claude -p` z Basha sesji aplikacji kończy się „Failed to authenticate” —
     przebieg wymaga `claude auth login` w zwykłym terminalu (P-032). Kod wyjścia każdej sesji
     czytasz, zanim policzysz wynik.
  3. **Warstwa:** zachowanie, które ma działać zawsze, sprawdzasz w hooku i `CLAUDE.md`, nie w opisie
     skilla (L-0030); cisza hooka bez kontroli pozytywnej w tym samym przebiegu nic nie dowodzi.
  4. **Pomiar:** `node plugin/core/tools/eval-triggers.js --model <alias>` na zestawie
     `plugin/core/evals/triggers.json` (prompt przez stdin — P-002; ustawienia i pluginy użytkownika
     wyłączone; limit tur na cały łańcuch — L-0113); `--baseline` daje zachowanie bez pluginu,
     `--plugin-dir <worktree>` — starą wersję opisu do porównania w jednym przebiegu.
  5. **Poprawka opisu:** fraza pozytywna, której brakuje, albo zawężenie frazy ogólnej do projektu
     RelAI; opis ≤ 800 znaków, bez `<` `>` (walidator); po zmianie — ten sam zestaw na modelach
     `strong` i `balanced` z listy (D-90), wynik do `docs/archiwum/pomiary/`.
- **Zasięg:** Claude Code (skille `relai-core`, `relai-planning`); Codex czyta te same opisy przez
  generator. Źródło: odnoga AUDYT_SKILLI (S5), lekcje L-0030, L-0085, L-0113, L-0114.

### P-033 — Deep link `claude://code/new` wpisuje prompt, a `/` na jego początku zamienia na `／` · 2026-10-12 · AKTYWNA

- **Objaw:** karta panelu otwiera nową sesję linkiem `claude://code/new?folder=…&q=/relai:relai-stage
  TEMAT EN`; w polu stoi komenda, Enter ją wysyła, ale hook `command.run` jej nie widzi, znacznik
  zgody nie powstaje, a model sam woła skill `relai-stage` i procedura pyta „Zaczynamy?”.
- **Przyczyna (aplikacja 2.31226.1.0, Claude Code 2.1.295, Windows 11; pomiar odnogi NOWA_SESJA
  2026-10-11 i 2026-10-12):**
  1. Link tworzy nową sesję **w tym samym oknie** (pozycja w sidebarze) z promptem **wpisanym, nie
     wysłanym**; aplikacja przejmuje fokus. Stara rozmowa zostaje nietknięta.
  2. **Początkowe `/` w `q` aplikacja zamienia na ukośnik pełnej szerokości U+FF0F (`／`).** Na ekranie
     wygląda tak samo; pierwsza wiadomość nowej sesji w transkrypcie zaczyna się od U+FF0F. Enter
     wysyła więc tekst (hook `prompt.submit`, `origin` `composer`), nie komendę. Pomiar B2
     z 2026-10-11 („`/relai-stage` wpisane”) tego nie wychwycił — patrzył na ekran, nie na kod znaku.
  3. Przy każdym otwarciu linku aplikacja pyta o zaufanie do folderu (dwa pomiary 2026-10-12,
     folder dawno zaufany).
  4. Sesja nie istnieje do pierwszego Entera: nie ma jej w `list_sessions` ani pliku transkryptu,
     a `session.start` moda w nowej sesji przychodzi dopiero z Enterem.
  5. Nowa sesja startuje na modelu wybranym w aplikacji, nie na modelu sesji, z której kliknięto.
- **Obejście:** hook `prompt.submit` panelu rozpoznaje tekst `／relai-stage TEMAT EN` (albo z `/`
  i z `relai:`) wpisany z klawiatury i — przy ważnym pliku zgody karty — uruchamia komendę własną
  wysyłką `$.command.run` ze znacznikiem, a prompt odrzuca (`drop`); bez pliku tekst idzie dalej
  i procedura pyta. Pytanie o zaufanie i Enter to jedyne ruchy człowieka. Niezmierzone: czy
  `rundll32 url.dll,FileProtocolHandler` zwraca błąd, gdy schemat `claude://` nie ma obsługi
  (przegląd kodu sugeruje kod 0 — wtedy panel mówi „Otwarto…”, a zgoda wygasa po 10 min).
- **Zasięg:** aplikacja desktopowa 2.31226.1.0, Claude Code 2.1.295, Windows 11; macOS i Linux
  (`open`, `xdg-open`) tylko w testach. `claude.exe` w katalogu aplikacji to aplikacja — P-025.

### P-032 — `claude -p` uruchomione z sesji aplikacji desktopowej nie jest zalogowane · 2026-10-12 · AKTYWNA

- **Objaw:** `claude -p --session-id U "/relai-stage NIEMA E1"` binarką 2.1.295 z Basha sesji
  w aplikacji kończy się kodem 1 po 7 s z odpowiedzią „Failed to authenticate: OAuth session expired
  and could not be refreshed”; plik sesji U powstaje (prompt i ta odpowiedź), tura modelu nie rusza.
  Łańcuch `-p` → `claude --desktop --resume U` / `claude://resume?session=U` nie ma więc czego
  przenieść do aplikacji.
- **Przyczyna:** sesję aplikacji uwierzytelnia host (`CLAUDE_CODE_SDK_HAS_HOST_AUTH_REFRESH=1`,
  `CLAUDE_CODE_ENTRYPOINT=claude-desktop`), a proces potomny tego logowania nie dziedziczy:
  `claude auth status` daje `"loggedIn": false` zarówno dla `claude` na PATH (2.1.280), jak i dla
  binarki aplikacji 2.1.295 (`%APPDATA%\Claude\claude-code\2.1.295\<hash>\claude.exe`).
- **Obejście:** nowej sesji z gotową rozmową bez Entera ten łańcuch nie daje — **nie działa, bo
  CLI wołane z wnętrza aplikacji (Bash sesji, `$.process.run` moda) nie ma logowania aplikacji**,
  a osobne `claude auth login` musiałby zrobić każdy użytkownik. Panel startuje etap w nowej sesji
  deep linkiem `claude://code/new` (jeden Enter człowieka), a bez Entera — dopiero narzędziem
  `start_session`, gdy aplikacja je odda (odnoga NOWA_SESJA, N1 i N3). Import samej sesji
  (`--desktop --resume`) nie był mierzony: decyzja Łukasza 2026-10-12 — liczy się desktop.
- **Zasięg:** Claude Code 2.1.295 i 2.1.280, aplikacja desktopowa 2.31226.1.0, Windows 11; pomiar
  N0 odnogi NOWA_SESJA, 2026-10-12. Numer P-032, bo gałąź `codex/panel-codex` zajęła P-024…P-031.

### P-026 — Silnik modów Claude Code 2.1.295: nagłówek karty 12 znaków, brak kasowania plików, id sesji po `/clear` · 2026-10-11 · AKTYWNA

- **Objaw:** karta `$.ui.ask` z nagłówkiem „Próg limitu tygodnia” odpowiada pod nagłówkiem
  „Próg limitu ” i atrapa testu nie rozpoznaje karty; przycisk „Odrzuć” nie ma czym skasować
  pliku wznowienia; odpowiedź na kartę po `/clear` zapisuje plik sesji poprzedniej rozmowy.
- **Przyczyna (2.1.295, LIMIT_CHECKPOINT E4, `claude plugin test` i typy silnika):**
  1. **Nagłówek karty (`header`) jest ucinany do 12 znaków** — ten sam limit co w AskUserQuestion.
     Dłuższy nagłówek nie daje błędu, tylko cicho traci koniec.
  2. **`$.fs` ma `read`, `write`, `list`, `exists`, `stat` — nie ma `delete` ani `rename`.** Mod nie
     skasuje pliku sam.
  3. **Stan sesji w module (`S.id`) zmienia się dopiero w hooku**, który ją zauważy
     (`session.end`, `followSession`); `$.session.id()` zwraca nowe id od razu po `/clear`.
- **Obejście:** (1) nagłówki kart ≤ 12 znaków (`Próg 5 h`, `Próg tydzień`), w kodzie stała
  z komentarzem; (2) kasowanie robi model na prośbę z karty („Odrzuć”) albo z linią zgody we
  frazie („Wznów pracę”) — decyzja Łukasza 2026-10-11; (3) funkcja czekająca na kartę bierze id
  z `$.session.id()` przed pytaniem i pyta o nie ponownie po każdej odpowiedzi (L-0166), a miejsce
  zapisu (plik sesji) liczy z id sprzed pytania.
- **Zasięg:** Claude Code 2.1.295, mody „early access”; punkt 1 zmierzony w `plugin test`,
  punkt 2 z typów silnika (`cache-keeper/.claude-plugin/types/claude-code/index.d.ts`).

### P-025 — Git Bash zamienia argument od `/` na ścieżkę, a `claude.exe` w katalogu aplikacji to aplikacja · 2026-10-11 · AKTYWNA

- **Objaw:** (1) `node skrypt.mjs "/relai-stage"` w Git Bashu dostaje argument
  `C:/Program Files/Git/relai-stage` — deep link `claude://code/new?q=…` poszedł z komendą zamienioną
  na ścieżkę. (2) `"C:\Program Files\WindowsApps\Claude_…\app\claude.exe" -p …` kończy się kodem 0,
  wypisuje tylko błędy GPU i nie tworzy sesji; `--version` zwraca `2.31226.1`, czyli wersję aplikacji.
- **Przyczyna:** (1) MSYS konwertuje argumenty wyglądające na ścieżki POSIX na ścieżki Windows,
  zanim trafią do programu. (2) Plik `claude.exe` obok `Claude.exe` w pakiecie MSIX to alias
  aplikacji desktopowej, nie CLI Claude Code; CLI na PATH (`~/.local/bin/claude.exe`) ma własną
  wersję (2.1.280 w dniu pomiaru), a binarkę 2.1.295 trzeba wskazać pełną ścieżką (P-024).
- **Obejście:** (1) `MSYS_NO_PATHCONV=1` przed poleceniem albo argumenty podstawiane w skrypcie
  zapisanym narzędziem Write (jak w L-0116 dla backslasha). (2) Przed pomiarem CLI sprawdź
  `claude --version` tej binarki, której używasz — wersja aplikacji zamiast `2.1.x` znaczy, że to
  nie CLI.
- **Zasięg:** Git Bash na Windows; aplikacja desktopowa Claude 2.31226.1.0. Źródło: research
  NOWA_SESJA 2026-10-11 (`docs/fixy/NOWA_SESJA/RESEARCH.html`).

### P-024 — Silnik modów Claude Code 2.1.295: Svg w paśmie nad promptem, komórka 9,8 px, binarka na PATH · 2026-10-10 · AKTYWNA

- **Objaw:** pierścienie paska cache rysują się ~200 px na prawo od treści pozostałych pasków;
  mały obraz `Svg` (ikona baterii) przed tekstem nie pojawia się wcale; `claude plugin validate`
  odrzuca moduł, który aplikacja ładuje i uruchamia bez zarzutu.
- **Przyczyna (2.1.295, sonda `cache-probe` w Z11 wątku AUDYT_MODOW, aplikacja desktopowa):**
  1. **Interaktywny `Svg` o stałej szerokości markupu jest centrowany w swojej ramce.** Ramka
     bierze całą szerokość slotu (P-021 pkt 3), rysunek o `width="872"` staje w środku:
     (1271 − 872) / 2 = 200 px przesunięcia. Markup `width="100%"` (bez `viewBox`, elementy od
     `x = 0`) układa się od lewej — tak rysuje segmenty pasek postępu.
  2. **Obraz `Svg` (bez `isInteractive`) z pustym `alt=""` nie rysuje się w paśmie** — bez linii
     `refused`, tekst obok rysuje się normalnie. Ten sam element z niepustym `alt` rysuje się.
     W panelu bocznym (`tree-probe`, Z10) pusty `alt` uchodził; w paśmie nie.
  3. **Komórka siatki na desktopie to ~8,2 px CSS** — tyle, w ilu rysuje `Svg`. Na zrzucie ekranu
     16 komórek etykiety i odstępu ma 157 px (~9,8 px na komórkę), ale piksel zrzutu to ~1,2 px
     CSS: bateria kontekstu narysowana na x = 766 stoi na zrzucie 919 px od początku kolumny.
     **Sprostowanie 2026-10-11:** pierwsza wersja tego punktu (2026-10-10) podawała 9,8 px jako
     komórkę i wdrożenie Z11 przyjęło `CELL_PX = 9.8` — wiersz baterii łamał się za późno,
     piąta bateria i jej dymek ucinały się przy prawej krawędzi. Pomiar z obrazu przeliczaj na
     piksele CSS znanym punktem rysunku, zanim wpiszesz go do kodu.
     **Sprostowanie 2026-12-23 (2.1.355):** kolumna ma 7,5 px CSS, w paśmie nad polem (P-088) i w panelu
     (438 px przy 58 kolumnach, prostokąty z UI Automation). Wartość 8,2 px dotyczy 2.1.295.
  4. **`claude` na PATH (`~/.local/bin/claude`) to 2.1.280**, a aplikacja wykonuje 2.1.295.
     Walidator 2.1.280 odrzuca `read($, atom)` / `update($, atom, …)` („$ is passed to "read",
     imported from "claude-code"") — także w wydanym `relai-progress`. Walidacja i testy modów:
     binarką aplikacji `%APPDATA%\Claude\claude-code\2.1.295\<hash>\claude.exe` (z Bash sesji;
     poza aplikacją ścieżka fizyczna z P-019).
  5. **Dymek bez dymka:** karta w tym samym interaktywnym `Svg`, rysowana po wszystkich miarach
     (maluje się nad sąsiadami), odsłaniana `.iN:hover ~ .tN { display: inline }`, stawiana obok
     celu najechania, nigdy na nim — kursor zostaje na celu, karta nie miga. `filter: drop-shadow`
     w CSS ramki działa.
  6. **Zaokrąglona ramka paska (`borderStyle: 'round'`) kosztuje ~26 px wysokości** na pasek
     (wiersz tekstu ~22 px, pasek ~48 px); `Box` nie ma promienia bez ramki, więc trzy paski
     w spokoju mają ≈ 172 px — kryterium 160 px z Z1 było nieosiągalne z ramką (Aneks Z11: 175).
- **Obejście:** wiersz pierścieni/baterii jako `Svg` z `width="100%"`; każdy obraz `Svg` z opisowym
  `alt`; `CELL_PX = 7.5` w `cache-keeper` i `PX_PER_COLUMN = 7.5` w `relai-panel` (sprostowanie w pkt 3); walidacja i `plugin test`
  binarką 2.1.295; podpowiedzi jako karta w tym samym `Svg`.
- **Zasięg:** Claude Code 2.1.295 (mody „early access”), aplikacja desktopowa, Windows; terminal
  niezmierzony. Zrzuty i decyzje: Aneks Z11 briefu `docs/zasoby/PANEL_RELAI/STYL_PASKOW_CLAUDE.md`.

### P-023 — Silnik modów i strona cennika Anthropic: `$.http.fetch`, `toolUses`, znaki ikon · 2026-10-09 · AKTYWNA

- **Objaw:** parser strony cennika odrzucał 4 z 20 wierszy modeli, choć nazwy wyglądały poprawnie;
  znacznik „zmieniony w tej turze” oparty na `tool.call` nie widział ścieżki pliku.
- **Przyczyna (2.1.293, sonda `relai-probe-e6` w E6 planu PANEL_CLAUDE, desktop):**
  1. `$.http.fetch('https://platform.claude.com/docs/en/about-claude/pricing')` z modu działa:
     status 200, `text/html`, ~940 KB, bez przekierowania; tabela „Model pricing” jest w HTML
     serwowanym (bez skryptu), 13 tabel na stronie.
  2. Strona rysuje ikony (model wycofany, wymaga weryfikacji, zwijanie sekcji) znakami z obszaru
     prywatnego Unicode (U+E02A, U+E0F0); `\s` ich nie łapie, więc „Claude Opus 4.1” kończy się
     niewidocznym znakiem. Cena stoi jako `$4<!-- --> <span>/ MTok</span>`.
  3. Stawki cache zależą od modelu: odczyt 0,1× wejścia, 0,05× na Opus i Sonnet 5.5, 0,025× na
     Fable i Mythos 5.1; Haiku 5.5 ma drugi próg ceny powyżej 100 000 tokenów promptu (`rowSpan=2`).
  4. `turn.step` zwraca `toolUses: [{ name, input }]` — wywołania, o które model **poprosił**
     (przed wykonaniem); `input.file_path` niesie pełną ścieżkę Windows. W `tool.call` pole wejścia
     nie nazywa się `input` (sonda: `file_path` pusty).
  5. `$.fs.write` sam zakłada brakujący katalog (`.claude/relai/panel/`, na żywo).
  6. Przeładowanie modu po edycji jego pliku zeruje zmienne modułu — stan „w tej turze” trzymany
     w module przepada w turze, która modyfikuje mod.
  7. **Za duże drzewo panelu znika bez słowa:** drzewo 726 węzłów / 121 Svg / 256 tys. znaków
     (zakładka „Dokumenty” z rozwiniętym archiwum) — hook skończył się poprawnie, `/relai-panel`
     odpowiada „otwarty”, a desktop nie pokazuje nic i nie ma szarej linii `refused`; `plugin test`
     takie drzewo przyjmuje. 209 / 27 / 53 tys. — widoczne. Stan zwinięcia
     w `$.state` przeżywa przeładowanie, więc każde otwarcie rysuje znowu to samo.
     **Próg zmierzony 2026-10-15** (sonda `relai-szata-sonda` 0.9.1–0.9.2, panel ~1 180 px, Claude
     Code 2.1.295): liczą się **elementy, nie znaki** — 250 tys. znaków w ~210 elementach rysuje się,
     1 260 elementów (152 tys.) tak, 1 344 (162 tys.) już nie, pusty panel „has not drawn in this
     pane”; `Svg` z treścią waży więcej (~800 elementów ze 150 `Svg` — pusto). Miara w panelu:
     `treeWeight` (element 1, `Svg` z treścią 5, pusty obrys 1) ≤ `DRAW_LIMIT` 1 200
     (`panel/hooks/pane-parts.tsx`); test budżetu liczy tę samą wagę.
     **Uzupełnienie 2026-10-15 (WYGLAD_PANELU E4, na żywo):** sama waga nie wystarcza — Mapa z każdym
     planem rozwiniętym miała wagę 1 045 (64 rysunki z hoverem, 250 tys. znaków źródła, 338 tys.
     znaków drzewa) i desktop nie narysował nic, a zapamiętane rozwinięcie wracało po każdym
     `/reload-plugins`. Obejście: drugi budżet w znakach drzewa (`isDrawable`, ≤ 280 tys., SZACUNEK
     między punktami 152 tys. / 250 tys. — rysuje, 338 tys. — nie) i widok zastępczy z „Zwiń
     wszystko”, gdy zakładka nie mieści się nawet w samej ramce.
  7a. **Link w `Markdown` w panelu desktopu łapie co drugi klik (2.1.295, sonda `tree-probe`
     2026-10-10):** drugi klik w link (`onLinkPress` + `pressableLinks`) nie dociera do pluginu —
     dociera tylko `ui.focus` — dopóki człowiek nie kliknie w tło; póki taki link jest narysowany,
     gubią się też kliki w przyciski tego panelu (zakładki). `Button` (także `plain`) dostaje każdy
     klik, przerysowanie ~3 ms. Nowy klucz elementu po kliknięciu ani `$.ui.focus` gdzie indziej
     nie pomagają. Klikalne wiersze rysuj `Button`, nie linkiem; `Markdown` tylko do czytania.
  8. Na desktopie `Code` z `format: 'diff'` traci format (rysuje surowy tekst), a `Link` do `file:`
     rysuje się jak zwykły tekst; to samo pokazuje drzewo z `plugin test`.
  9. Klikać da się wyłącznie `Button`, `Link` i link w `Markdown` (`onLinkPress` + `pressableLinks`,
     adres `https:`); `Box` nie ma `onPress`, `Svg` (także `isInteractive`) nie przyjmuje kliknięcia.
  10. Walidator modułu odrzuca przekazanie `$` do funkcji, która nie jest zadeklarowana na górze
      pliku — moduł się wtedy **w ogóle nie ładuje** (wszystkie hooki znikają).
  11. Hot reload raz zostawił starszą wersję modułu mimo nowej kopii w folderze modów (log rysowania
      pokazał stary limit) — dopiero kolejna tura wczytała nową.
- **Obejście (7–11):** limit drzewa w kodzie (60 wierszy, 40 plików na folder, linia „… jeszcze N”),
  foldery domyślnie zwinięte; diff rysowany wierszami z tłem, HTML pokazany jako źródło; nazwa
  i chevron w drzewie jako link Markdown pod adresem `https://relai.invalid/…`; funkcje z `$` tylko na
  górze pliku albo kod wprost w hooku; przy diagnozie na żywo — znacznik wersji w logu rysowania.
  Moduł za duży na jeden plik (E7, `relai-panel` 0.9.0): widoki w osobnych plikach `.tsx` jako czyste
  funkcje, które dostają tabelę elementów (`$.ui.resolve(e)`) i gotowe wywołania zwrotne
  zamknięte nad `$` w module hooków. Silnik taki moduł ładuje, a raport `plugin validate` (hooki,
  wywołania, klucze stanu) zostaje identyczny z wersją jednoplikową.
- **Obejście (1–6):** nazwy z tekstu komórki po wycięciu `[\uE000-\uF8FF]`; parser ścisły (wiersz
  nierozpoznany → nic nie jest zapisane); stawki bezwzględne per model z tabeli; znacznik zmian
  z `turn.step` `toolUses`; pomiar znacznika na żywo w turze, która nie edytuje plików modu.
- **Zasięg:** Claude Code 2.1.293 (mody „early access”), aplikacja desktopowa, Windows; strona
  cennika w stanie z 2026-10-09 (kopia tabel: `core/panel/tests/fixtures/cennik-anthropic-2026-10-09.html`).

### P-022 — Silnik modów Claude Code: wysyłka komend z panelu i `/clear` · 2026-10-09 · AKTYWNA

- **Objaw:** hook `command.run` wtyczki, który ma rozpoznać „to wysłał mój panel" po
  `origin.kind === 'plugin'`, nigdy nie widzi tej gałęzi; przycisk „wyczyść" w panelu kasuje
  rozmowę, w której trwała praca, razem z całym kontekstem modelu.
- **Przyczyna (2.1.293, sonda `relai-probe-e5` w E5 planu PANEL_CLAUDE, desktop):**
  1. `$.command.run` wysłane przez wtyczkę **nie przechodzi przez jej własny hook `command.run`**.
     Komenda markdown innego pluginu (`/relai:relai-help`) uruchamia się w czacie z argumentami
     nietkniętymi; komenda zarejestrowana przez tę samą wtyczkę dostaje odpowiedź silnika „no
     command.run hook answered it". Tekst wpisany z klawiatury przechodzi przez hook
     z `origin = { kind: 'composer' }` i hook może zmienić argumenty, zanim komenda ruszy.
  2. `$.command.run({ command: 'clear' })` uruchamia wbudowane `/clear` (wynik `{ text: '' }`).
     `$.session.id()` od razu zwraca nowe id, moduł się nie przeładowuje (pamięć modułu ciągła,
     brak `session.start` — zgodnie z P-020 pkt 4), otwarty panel boczny zostaje i rysuje się
     z nową sesją. Kontekst modelu z poprzedniej rozmowy przepada w całości.
  3. `$.ui.copy({ text, surface })` z naciśnięcia przycisku → `{ isCopied: true }`.
  4. `$.process.run([...argv], { cwd, timeoutMs })` uruchamia `node` z katalogu projektu
     (`clean-work.js raport --json`: kod 0, pełny JSON na stdout).
  5. `$.prompt.submit` z tekstem zaczynającym się od `/` jest odrzucane („a text beginning with /
     would run a command as the user; run one with $.command.run"). Decyzja dla komendy idzie jej
     argumentem przez `$.command.run`.
  6. W `claude plugin test` testowy `$` nie ma `$.state`; stan wtyczki podkłada się hookiem
     `state.get` pod wtyczką, z odpowiedzią `{ value: { value, version } }`.
- **Obejście:** znacznik zgody z panelu wycinaj w hooku **zawsze, gdy go widzisz** — hook widzi
  wyłącznie wpisy z klawiatury i wysyłki innych wtyczek, więc wysyłka własnego panelu przechodzi
  sama; drugą blokadą jest jednorazowe id karty w `$.state`. `/clear` wyłącznie po „tak" na karcie,
  a stan potrzebny po nim trzymaj w `$.state` albo w pliku, nie w kontekście modelu. Sondy nie
  wyposażaj w przycisk `/clear` bez osobnego potwierdzenia — wynik sondy musi żyć w pliku logu.
- **Zasięg:** Claude Code 2.1.293 (mody „early access"), aplikacja desktopowa, Windows; terminal
  niezmierzony.

### P-021 — Silnik modów Claude Code: katalog sesji, klucze i interaktywne Svg · 2026-10-09 · AKTYWNA

- **Objaw:** trzy mody RelAI nad promptem zamilkły w trakcie sesji, choć `plugin test` był zielony;
  `ui.find({ key })` nie znajduje `Svg` ani `Text`, którym nadano klucz; pasek segmentów jako
  interaktywne `Svg` rysuje się na ~380 px zamiast na całą szerokość karty.
- **Przyczyna (2.1.293, E9 planu PANEL_CLAUDE, desktop i terminal):**
  1. `$.session.cwd()` idzie za każdym `cd` narzędzia Bash: po `cd .claude/relai/work/...` mod pytający
     o `docs/USTAWIENIA.md` w katalogu sesji uznał, że to nie jest projekt RelAI.
  2. `key` przeżywa wyłącznie na `Box`; na `Text` i `Svg` znika z drzewa rysowanego, więc test
     szuka go w owijającym `Box` albo chodzi po `ui.drawn()`.
  3. `Svg` z `isInteractive` w wierszu (`flexDirection="row"`) obok tekstu dostaje domyślną
     szerokość ramki (~380 px); we własnym wierszu kolumny bierze pełną szerokość.
  4. Silnik nie ma tooltipa; działa karta w samym `Svg`: segment i jego karta jako rodzeństwo,
     `.b:hover ~ .t { display: inline }`, tekst przycięty do liczby znaków liczonej z kolumn.
  5. `Box position="absolute"` z `right`/`bottom` liczy w komórkach względem rodzica — tak przycisk
     siedzi w rogu karty bez własnego wiersza.
  6. Natywny `Button` na desktopie jest wyższy niż wiersz tekstu: przycisk w wierszu nad paskiem
     dotyka paska bez `marginBottom`.
- **Obejście:** korzeń projektu szukany **w górę** od `$.session.cwd()` (`ancestors` w
  `core/panel/plan-state.mjs`), komendy szukają go ponownie, gdy `session.start` jeszcze nie skończył;
  test na sesji stojącej w podfolderze. Klucze testowe na `Box`. Interaktywne `Svg` w osobnym wierszu.
  Karty podpowiedzi w Svg (`hoverSegments` w `core/panel/charts.mjs`) mierzone w Chromium.
- **Zasięg:** Claude Code 2.1.293 (mody „early access"), aplikacja desktopowa i terminal, Windows.

### P-020 — Silnik modów Claude Code: pomiar tokenów i wykresy w panelu · 2026-10-08 · AKTYWNA

- **Objaw:** kolektor kosztów liczy „wszystko z `turn.step`", a suma i tak nie zgadza się z `/cost`;
  sonda z jednym plikiem logu gubi wiersze drugiej sesji; wykres `Svg` przechodzi testy montażu,
  a na desktopie jest pusty; wykres ze skalą wychodzi poza kartę mimo `calc()` w CSS.
- **Przyczyna (2.1.293, sonda `relai-probe-e3` i pomiar na żywo w E3 planu PANEL_CLAUDE):**
  1. `$.fs` nie ma `append` — tylko `write` całego pliku; dwa procesy piszące do jednego pliku
     nadpisują sobie wiersze (sonda zgubiła całą sesję terminalową).
  2. `$.session.usage()` nie zna kategorii tokenów: daje `cost.usd` (licznik jak `/cost`), kontekst
     i limity. Kategorie niesie `usage` wyniku `turn.step` (każde wywołanie, też subagenta, z
     `agentId`) i `turn.complete` (suma tury).
  3. Kompakcja nie przechodzi przez `turn.step`: jej usage jest wyłącznie w wyniku `session.compact`.
  4. `/clear` zmienia `$.session.id()` w tym samym procesie i **nie** odpala `session.start`; hook
     `classic.SessionStart` z matcherem `source` nie odpalił w żadnym wariancie (start, `/clear`,
     wznowienie). Wznowienie (`--continue`) zachowuje identyfikator i odpala `session.start`.
  5. Zapis cache: krok wątku głównego ×2 (cache 1 h), **subagent i kompakcja ×1,25 (cache 5 min)** —
     `usage` tego nie mówi; ustalone z licznika silnika co do $0,0003.
  6. Licznik silnika obejmuje wywołania spoza `turn.step` i kompakcji (tytuł sesji, możliwe inne
     pluginy i klasyfikator trybu auto): w sesji E3 9,16% przyrostu, $1,57 na $17,10.
  7. `Svg` bez `width` bierze szerokość **markupu**; markup bez `width` (sam `viewBox`) rysuje się
     pusto, choć `plugin test` widzi element.
  8. `isInteractive` rysuje Svg w osobnej ramce: działają `:hover` i selektor `~`, style ramek są od
     siebie izolowane. Chromium liczy CSS `width: calc(…)` na zagnieżdżonym `<svg>`, ale go **nie
     stosuje** — viewport zostaje 100%.
- **Obejście:** plik pomiarów na sesję, jeden pisarz z kolejką, odczyt pliku po przeładowaniu;
  kompakcja z `session.compact`; identyfikator sesji pytany przy każdym zapisie; kategorie
  porównywane z `turn.complete`, dolary z licznikiem silnika z resztą opisaną słowami; zapis cache
  wyceniany pętlą (`core/panel/pricing.mjs`, `writeTtl`). Wykresy: `width` w markupie; pas osi
  w pikselach i pozycja słupka jako `p%` plus przesunięcie w pikselach w zagnieżdżonym `<svg>`
  (`core/panel/charts.mjs`); obraz sprawdzany w Chromium pomiarem prostokątów, każdy wykres
  w osobnym `iframe`.
- **Zasięg:** Claude Code 2.1.293 (mody „early access"), aplikacja desktopowa i terminal, Windows.

### P-019 — Binarka Claude Code z aplikacji desktopowej niewidoczna w zwykłym PowerShellu · 2026-10-08 · AKTYWNA

- **Objaw:** `& "$env:APPDATA\Claude\claude-code\2.1.293\<hash>\claude.exe"` w oknie PowerShell
  Windows kończy się „is not recognized as the name of a cmdlet…", choć Bash sesji w aplikacji
  widzi i uruchamia ten sam plik pod `$APPDATA`.
- **Przyczyna:** aplikacja Claude jest pakietem MSIX (`Claude_pzs8sxrjxfjjc`); Windows wirtualizuje
  jej `AppData\Roaming`. Procesy uruchomione przez aplikację (sesja, jej Bash) widzą widok
  wirtualny, zwykła powłoka — folder fizyczny pakietu.
- **Obejście:** poza aplikacją ścieżka fizyczna:
  `$env:LOCALAPPDATA\Packages\Claude_pzs8sxrjxfjjc\LocalCache\Roaming\Claude\claude-code\<wersja>\<hash>\claude.exe`.
  Instrukcję dla człowieka sprawdzasz w tej samej powłoce, którą zobaczy (zasada 2).
- **Zasięg:** aplikacja desktopowa Claude (MSIX), Windows 11; zmierzone przy pomiarze terminalowym
  E8 planu PANEL_CLAUDE.

### P-018 — Silnik modów Claude Code: co rysuje desktop, a czego nie da się zrobić · 2026-10-08 · AKTYWNA

- **Objaw:** projekt panelu zakłada typografię, rozmiary fontu, przyciski w kolorach marki i ruch;
  na żywo część elementów znika, przyciski odwracają kolory pod kursorem, a mod przechodzący
  `validate` pada albo zostaje zastąpiony przez silnik („the engine drew its own").
- **Przyczyna (2.1.293, sonda E8 planu PANEL_CLAUDE, aplikacja desktopowa, Windows):**
  1. `Text` ma tylko kolor, tło, pogrubienie, kursywę i podkreślenie, bez rozmiaru i kroju;
     odstępy liczone w komórkach. Jedyny klikalny element to `Button`.
  2. `Svg` rysuje dowolne SVG razem z fontem osadzonym w `@font-face` (`data:` woff2) — Kalam
     działa; bez `width` Svg rozciąga się do szerokości slotu. `foreignObject` jest wycinany
     (pusto). `isInteractive` daje ramkę z **białym tłem** i rozciąga się na całą szerokość.
  3. `Button` z `plain` w malowanym `Box` **odwraca kolory pod kursorem i nie da się tego
     wyłączyć**; natywny `Button` (`variant`) nie odwraca. Brak `transform`, `transition`, `onPress`
     na `Box`.
  4. Wartość właściwości obecna, ale `undefined` (`backgroundColor={undefined}`, także w `hover`)
     — drzewo odrzucone w całości.
  5. Tabela elementów terminala ma w czasie wykonania klucz `Svg` (typy go nie mają); narysowane nim
     elementy znikają po cichu — powierzchnię rozpoznaje się po `e.surface`.
  6. Zmienna `h` albo `Fragment` w module przesłania fabrykę JSX: „h is not a function" dopiero na
     żywo. `Code` przyjmuje `source`, nie `code`. `Client` działa (region modułu powierzchni), ale
     `surface.width` w pierwszym wywołaniu jest `undefined`.
  7. Na ciemnym motywie aplikacji `Text` bez koloru jest jasny: karta z własnym tłem musi podawać
     kolor każdego tekstu, inaczej na jasnym motywie tekst znika.
- **Obejście:** typografia marki w Svg z fontem przyciętym do liter napisu i szerokością z metryk
  fontu (dawny generator `build-panel-headings.js`, usunięty 2026-12-24, patrz P-086); przyciski natywne, marka w kartach, a odpowiedź na
  kliknięcie przez stan (błysk ramki, etykieta „✓ Wysłano" na 0,9 s); właściwości opcjonalne
  rozkładane warunkowo; `tsc` i `plugin test` z montażem przed pokazaniem na żywo.
- **Zasięg:** Claude Code 2.1.293 (mody „early access"), aplikacja desktopowa, Windows. Terminal:
  testy montażu; pomiar na żywo w dzienniku E8.

### P-017 — Silnik modów Claude Code: pięć zachowań, których nie widać w czytaniu typów · 2026-10-08 · AKTYWNA

- **Objaw:** pasek `AbovePrompt` przechodzi `plugin validate`, `tsc` i `plugin test`, a na żywo
  znika — razem z paskiem innego moda. Wcześniej: import rdzenia odrzucony, testy `find({ key })`
  zwracają `undefined`, atrapy `$.fs` w teście nie trafiają.
- **Przyczyna (2.1.293, zmierzone w E1 planu PANEL_CLAUDE):**
  1. moduł importuje wyłącznie pliki **z folderu pluginu** („cannot import … outside the plugin's
     folder") i każdy plik jest ESM — CommonJS ładuje się bez eksportów;
  2. `next(e)` w `ui.render` zwraca węzeł silnika `{ type: 'engine', ref }`; pod `Box` z `width`
     silnik go odrzuca („engine node under a Box with prop "width"; the engine drew its own") i rysuje
     swoje, czyli nic — `plugin test` tego nie widzi, bo pod wtyczką w teście leży zwykły `Box`;
  3. `AbovePrompt` ma **jedną** instancję: hook, który rysuje bez `next`, zasłania paski wszystkich
     wtyczek pod nim;
  4. `key` przeżywa na `Box`, z `Text` znika; `$.fs` dostaje ścieżki w postaci systemu (`C:\…`);
  5. (E2) `$` i `on` nie przechodzą przez import: walidator odrzuca moduł, który przekazuje `$` do
     funkcji z innego pliku pluginu („$ is followed only into a function declared in this same
     file, never across an import"), choć `tsc` przechodzi. W teście atrapa `ui.open` odpowiada
     `{ value: { isPlaced: true } }`; hook modu pominięty przez błąd zostawia komendę atrapie testu,
     więc test sprawdza tekst odpowiedzi modu, a nie sam brak błędu.
- **Obejście:** rdzeń jako `.mjs` z kopią w folderze pluginu (`core/tools/sync-panel-core.js`);
  owijacz pasków bez `width`, zawsze z `next`; cały kod z `$` w pliku modułu hooków; klucze testowe na `Box`; atrapy `$.fs` normalizują
  `\` → `/`. Zasłonięcie mierzysz sondą w hot reload (licznik wywołań `ui.render`), a szarą linię
  `refused` w transkrypcie czytasz jako pierwszą — dla zainstalowanych pluginów trafia tylko do logu
  debug.
- **Zasięg:** Claude Code 2.1.293 (mody „early access"), aplikacja desktopowa, Windows.

### P-016 — `claude -p` kończy się, zanim przyjdzie powiadomienie o zadaniu w tle · 2026-09-24 · AKTYWNA

- **Objaw:** sesja `claude -p` uruchamia komendę w tle i kończy turę; hook `UserPromptSubmit`
  odpala się raz (prompt człowieka), a strumień kończy zdarzenie `task_notification` ze statusem
  `stopped`. Powiadomienia jako promptu nie da się tak przechwycić — cisza wygląda jak „nie ma
  takiego zdarzenia".
- **Przyczyna:** tryb `-p` zamyka sesję po ostatniej turze i zatrzymuje zadania w tle. Powiadomienie
  wchodzi jako nowa tura (`UserPromptSubmit` z polem `prompt` = `<task-notification>…`) tylko w sesji,
  która czeka bezczynnie — tak jak w aplikacji.
- **Obejście:** `claude -p --input-format stream-json --output-format stream-json --verbose`
  z **otwartym stdin** (pierwsza wiadomość jako JSON, `stdin.end()` dopiero po czasie dłuższym niż
  zadanie w tle); hook diagnostyczny dopisuje payload do pliku.
- **Zasięg:** Claude Code 2.1.280, Windows, Git Bash. Źródło: E6 planu PROWADZENIE_END_TO_END (Aneks H).

### P-015 — plugin jest widoczny w każdym folderze, hook nie · 2026-09-15 · AKTYWNA

- **Objaw:** tester zainstalował plugin, zaadoptował swój projekt, a potem otworzył **zupełnie inny**
  projekt — i sesja zaczęła tam dopytywać o adopcję do RelAI. Wygląda jak wyciek instalacji do
  globalnego `CLAUDE.md` albo `AGENTS.md`; nie jest nim.
- **Przyczyna:** `claude plugin install` i `codex plugin add` instalują plugin w zakresie
  **użytkownika** — inaczej nie dałoby się go wywołać w nowym folderze. Razem z nim globalne stają
  się skille, komendy, agenci i hooki. Hooki mają twardą bramkę markera (`relaiMarkerFile`, pierwszy
  warunek każdego z nich), więc poza projektem RelAI milczą. **Skill `relai-core` bramki nie ma i
  mieć nie może**: jego `description` każe wprost sprawdzić folder „in any folder" i zaproponować
  strukturę, gdy jej nie ma. To jest źródło pytania, nie żaden plik w katalogu domowym.
- **Czego NIE szukać:** zapisu poza projektem. Instalatory Cursora i Codeksa piszą wyłącznie do
  wskazanego katalogu, a katalog domowy jest **tylko czytany** (ustawienia globalne D-23, `.gitconfig`).
- **Obejście:** odmowa zakłada marker trybu gościa i zamyka temat w tym jednym folderze (D-21).
  Od 2.3.0 pytanie towarzyszące zamyka go na całej maszynie — wiersz `Propozycja RelAI poza projektem`
  w `~/.claude/relai/USTAWIENIA.md`. Adapter Cursora tej pułapki nie ma: instaluje się per projekt.
- **Do zapamiętania przy pisaniu dokumentów:** zdanie „w folderze bez struktury RelAI plugin jest
  całkowicie niewidoczny" było prawdziwe o **hookach** i nieprawdziwe o skillu. Zdanie o niewidoczności
  pisz zawsze z nazwą warstwy, której dotyczy.

### P-014 — zagnieżdżona sesja nie zapisze niczego pod `.claude/` · 2026-09-12 · AKTYWNA

- **Objaw:** pomiar wymagający **projektu kontrolnego** (świeża sesja, własna struktura, własne
  dokumenty) odbija się od ochrony plików: sesja uruchomiona z katalogu pod `.claude/` melduje
  „sensitive file" i odrzuca **każdy** zapis, także utworzenie nowego pliku. W sesji
  nieinteraktywnej nie ma czym tego zatwierdzić, więc pomiar staje w miejscu.
- **Przyczyna:** Claude Code traktuje wszystko pod `.claude/` jako pliki chronione wymagające zgody
  człowieka. Reguła RelAI mówi jednocześnie, że artefakty robocze etapu mieszkają
  w `.claude/relai/work/<TEMAT>/E<N>/` — i te dwie rzeczy zderzają się dokładnie wtedy, gdy
  artefaktem roboczym jest **cały projekt**, w którym ma pracować druga sesja.
- **Obejście:** projekt kontrolny zakładaj **poza** projektem — w `%TEMP%`, z nazwą zaczynającą się
  od slugu projektu (`relai-<temat>-<co>`), i wpisz go do wpisu dziennika **z nazwy**. Prompt etapowy
  przewiduje ten przypadek w linii o katalogu roboczym. Skrypty pomiarowe, zapisy przebiegu i stos
  renderu zostają w katalogu roboczym — blokada dotyczy zapisów **z zagnieżdżonej sesji**, nie
  zapisów sesji prowadzącej.
- **Zasięg:** każdy pomiar z drugą sesją Claude Code w roli badanego: inicjalizacja, adopcja,
  instalacja pluginu, przebieg dowodowy. Zmierzone 2026-09-12: osiem plików odrzuconych przy próbie
  inicjalizacji pod `.claude/relai/work/...`, ten sam prompt bez zmian przeszedł w `%TEMP%`.
- **Dopisek 2026-10-26 (ZGLOSZENIA E2):** to samo dotyczy `.claude/` **projektu kontrolnego
  w `%TEMP%`** — badana sesja `claude -p` (2.1.304, `--permission-mode acceptEdits`) nie skasuje
  pliku `.claude/relai/wznowienie/<slug>.md` ani z `--allowedTools Bash`, ani z dosłownym
  `Bash(rm:*)`: `rm` trafia do `permission_denials`. Zachowanie reguły kasującej plik pod `.claude/`
  mierzysz więc w `-p` do polecenia `rm` w transkrypcie (stan pliku się nie zmieni), a samo
  zniknięcie pliku — w sesji interaktywnej, gdzie człowiek zatwierdza uprawnienie.

### P-013 — korzeniowy `hooks/` ładuje się obok hooków zadeklarowanych w manifeście · 2026-09-12 · AKTYWNA

- **Objaw:** dwa bloki kontekstu startu sesji zamiast jednego — drugi w języku i brzmieniu **innego
  adaptera** — oraz komunikat przy zamknięciu sesji: `SessionEnd hook [...] failed: Hook JSON output
  validation failed — (root): Invalid input`. Manifest jest poprawny, `claude plugin validate`
  mówi `✔ Validation passed`, komendy działają, więc nic nie wskazuje na wadę pakowania.
- **Przyczyna:** `hooks/` w korzeniu repozytorium jest dla Claude Code **katalogiem konwencyjnym**,
  tak samo jak `commands/`, `skills/` i `agents/`. Pole `hooks` w `plugin.json` nie zastępuje tej
  konwencji, tylko ją **uzupełnia** — więc hooki innego adaptera, trzymane w korzeniu dla jego
  własnej konwencji (Codex szuka ich właśnie tam), uruchamiają się dodatkowo. Stąd duplikat
  `SessionStart` i błąd `SessionEnd`: schemat `SessionEnd` w Claude Code **nie przyjmuje**
  `additionalContext`, który dla Codeksa jest poprawny.
- **Obejście:** skrypt wołany z korzeniowego `hooks/hooks.json` dostaje **bramkę hosta** — pod
  Claude Code kończy się cicho kodem 0 (`if (process.env.CLAUDECODE) process.exit(0);`, w `.sh`
  i `.cmd` odpowiednik na tej samej zmiennej). Sygnał `CLAUDECODE` jest obecny w sesji Claude Code
  (zmierzone 2026-09-12) i zgodny z konwencją rozpoznania narzędzi w `core/process/crew.js`.
  Guardrail nie traci ochrony: skan sekretów w Claude Code robi hook adaptera Claude Code,
  zarejestrowany na `PreToolUse`. W RelAI pilnuje tego `core/tools/validate-adapters.js` —
  każdy skrypt z korzeniowego `hooks.json` musi nieść bramkę, inaczej walidator kończy kodem 1.
- **Zasięg:** trzeci przypadek tej samej klasy po P-010 (korzeniowy `skills/`) — **katalog
  konwencyjny hosta wygrywa z manifestem i robi to po cichu**. Zanim uznasz, że plugin
  wieloadapterowy jest poprawnie spakowany, wypisz katalogi konwencyjne narzędzia i sprawdź, czy
  któryś z nich nie należy w Twoim repozytorium do kogoś innego. Zmierzone na świeżej instalacji
  publicznej 2.1.3 w izolowanym `CLAUDE_CONFIG_DIR`. Naprawione w 2.1.4.

### P-012 — dwukropek w opisie komendy sprawia, że komenda znika bez słowa · 2026-09-06 · AKTYWNA

- **Objaw:** plugin ładuje się poprawnie, komendy działają — **poza jedną**. Nie ma jej w
  podpowiadaczu ani na liście widzianej przez model, a plik leży na miejscu i wygląda jak reszta.
  Ani sesja, ani log aplikacji, ani `claude plugin validate` nie mówią o niej ani słowa: walidator
  sprawdza **manifest**, nie nagłówki plików komend.
- **Przyczyna:** `description:` w nagłówku to **niecytowany skalar YAML**. Dwukropek ze spacją
  w środku (`…orkiestratorem celu: wywiad o role…`) czyni z niego mapę, nagłówek przestaje się
  parsować i komenda wypada. Reszta pluginu działa dalej, więc nic nie sugeruje awarii.
- **Obejście:** bierz wartość w cudzysłów, gdy zawiera `: ` — to samo dotyczy `argument-hint`.
  W RelAI pilnuje tego `core/tools/validate-adapters.js` (kontrola nagłówków wszystkich komend).
- **Zasięg:** nagłówki YAML komend i skilli. Zmierzone 2026-09-06 na wszystkich zainstalowanych
  pluginach: spośród komend **tylko** `relai-crew.md` miała `: ` w opisie i **tylko** ona się nie
  ładowała. Codex tego samego opisu nie odrzucał — parsery różnią się tolerancją, więc działanie
  w jednym narzędziu niczego nie dowodzi o drugim. Naprawione w 2.1.3.

### P-011 — katalog w polu `agents` unieważnia CAŁY manifest pluginu · 2026-09-06 · AKTYWNA

- **Objaw:** plugin nie ma ani jednej komendy, mimo że pliki komend leżą na miejscu i mają poprawny
  frontmatter. Sesja nie mówi nic. `claude plugin list` pokazuje `Status: ✘ failed to load`,
  a okno `/plugin` — `Validation errors: agents: Invalid input`.
- **Przyczyna:** pola `commands` i `skills` przyjmują **katalogi**, pole `agents` — **wyłącznie
  pliki `.md`**. Ta niesymetryczność nie rzuca się w oczy i kusi, żeby napisać
  `"agents": ["./adapters/claude-code/agents/"]` przez analogię. Manifest odpada wtedy **w całości**,
  więc przestają działać także `commands`, `skills` i `hooks` — nie tylko agenci.
- **Obejście:** wymieniaj pliki po jednym
  (`"./adapters/claude-code/agents/relai-coder.md"`, …). **Przed każdym wydaniem uruchamiaj
  `claude plugin validate <ścieżka>`** — to narzędzie mówi wprost, które pole odpadło, a bez niego
  jedynym śladem jest okno `/plugin`, do którego nikt nie zagląda. W RelAI pilnuje tego dodatkowo
  `core/tools/validate-adapters.js`.
- **Zasięg:** manifest pluginu Claude Code. W RelAI weszło z 2.1.0 (commit `6bec097`, razem
  z trzema agentami `/relai-crew`) i przez dwa wydania maskowało się nawzajem z P-010: dopóki
  korzeń miał `skills/`, plugin wyglądał na działający, bo skille odnajduje **domyślny skan**,
  bez manifestu. Naprawione w 2.1.2.

### P-010 — katalog `skills/` w korzeniu kasuje komendy pluginu Claude Code · 2026-09-06 · AKTYWNA

- **Objaw:** komendy pluginu przestają istnieć — `/relai` nie podpowiada niczego, a plugin poza tym
  działa (hooki, skille). Żaden komunikat nie trafia do sesji; ślad jest wyłącznie w logu aplikacji
  `%LOCALAPPDATA%\Claude\logs\main.log`, po jednej linii na komendę:
  `[warn] [PluginScan] Skipping legacy command "relai:relai-crew" — name collides with skills/ entry`.
- **Przyczyna:** aplikacja skanuje katalog `skills/` **w korzeniu pluginu** niezależnie od tego, co
  deklaruje `.claude-plugin/plugin.json`, i przy kolizji nazw wygrywa skill, a komenda jest
  pomijana jako „legacy". W RelAI korzeń zawiera skille wygenerowane dla **Codeksa**
  (`.codex-plugin/plugin.json` → `"skills": "./skills/"`), o nazwach identycznych z komendami — bo
  jedne i drugie powstają z tego samego źródła. Oba marketplace'y mają `"source": "./"`, więc
  artefakt jednego adaptera leży fizycznie wewnątrz pluginu drugiego.
- **Obejście:** trzymaj powierzchnie adapterów w rozłącznych katalogach; korzeń repozytorium
  wspólnego dla wielu narzędzi nie jest niczyją prywatną przestrzenią nazw. Przy sprawdzaniu, czy
  komendy się załadowały, patrz w log aplikacji — brak komendy nie zgłasza się nigdzie indziej.
- **Zasięg:** repozytorium obsługujące więcej niż jedno narzędzie z jednego korzenia. W RelAI weszło
  wydaniem **2.0.0** (commit `e36cb6e`, katalog `skills/`), pierwszy skip w logu 2026-09-05 23:26:28;
  wersje 1.8.1–1.9.2 nie miały korzeniowego `skills/` i komendy w nich działały.

### P-009 — długi opis w jednej komórce zmniejsza obrazek w sąsiedniej kolumnie · 2026-09-06 · AKTYWNA

- **Objaw:** ikony w tabeli README, wstawione jako `<img … width="24">`, renderują się mniejsze
  niż 24 px — i to bez żadnej zmiany w plikach graficznych. Zmierzone: pliki SVG nietknięte od
  1.8.0, a ikony skurczyły się po commicie, który dodał **wiersz tekstu**.
- **Przyczyna:** GitHub renderuje tabele z `table-layout: auto`, więc szerokości kolumn wynikają
  z zawartości. Jedna komórka dłuższa od reszty (u nas opis `/relai-crew`: **204** znaki wobec
  67–100 w pozostałych wierszach) zabiera szerokość dla swojej kolumny, a kolumna z samym
  obrazkiem dostaje resztki. Wtedy `.markdown-body img { max-width: 100% }` skaluje obrazek
  **poniżej** deklarowanej szerokości. Atrybut `width` jest życzeniem, nie gwarancją.
- **Obejście:** nie stawiaj obrazka w osobnej, wąskiej kolumnie. Scal go z kolumną, której
  szerokość wymusza tekst (`<img … width="24" align="absmiddle">` w jednej komórce z nazwą),
  i pilnuj, żeby żaden opis nie był dwa razy dłuższy od reszty. Grubsza kreska w SVG jest
  leczeniem objawu — obrazek nadal będzie mniejszy.
- **Zasięg:** każdy Markdown renderowany przez GitHub i przez podglądy używające jego CSS; im
  węższy widok, tym wcześniej to uderza. Źródło: naprawa README 2026-09-06.

### P-008 — sandbox Codeksa nie ma działającego Git Basha · 2026-09-05 · AKTYWNA

- **Objaw:** test uruchamiający `git commit` przez powłokę kończy się w sesji Codeksa błędem
  `CreateFileMapping … Win32 error 5`, a nie asercją. Ten sam test uruchomiony w zwykłej sesji
  przechodzi. Sprawdzone: `install-precommit.test.js`, pełny cykl B — 932 ms i zielono poza
  sandboxem, twardy błąd wewnątrz.
- **Przyczyna:** sandbox Windows Codeksa (`[windows] sandbox = "unelevated"` w `~/.codex/config.toml`)
  blokuje mapowanie pamięci, którego MSYS2 używa przy starcie. Dotyczy całej rodziny `sh`/`bash`
  z Git for Windows, nie samego gita.
- **Obejście:** nie każ Codeksowi mierzyć niczego, co przechodzi przez powłokę POSIX-ową.
  Zlecenia formułuj tak, żeby weryfikacja szła przez `node` i API, a testy powłokowe **powtórz
  sam** po jego zakończeniu. Codex sam ten błąd rozpoznaje i raportuje — jego „test nie przeszedł"
  nie znaczy „kod jest zły", dopóki nie powtórzysz przebiegu na zewnątrz.
- **Zasięg:** każde zlecenie `codex-companion.mjs task --write` na Windows. Objaw pokrewny w tej
  samej sesji: `spawnSync` z potokami nie zwracał wyjścia, więc Codex sam obszedł to pomiarem
  przez pliki (`file-stdio.cjs`).

### P-007 — o systemie modułów pliku w `.git/hooks/` rozstrzyga `package.json` projektu · 2026-09-04 · AKTYWNA

- **Objaw:** `ReferenceError: require is not defined in ES module scope` przy **każdym** commicie
  w projekcie, którego `package.json` ma `"type": "module"` — mimo że hook jest poprawnym
  CommonJS-em. Hook fails-closed, więc projekt traci możliwość commitowania czegokolwiek, a człowiek
  widzi stack trace Node'a zamiast komunikatu RelAI.
- **Przyczyna:** Node wybiera system modułów po **najbliższym `package.json` w górę drzewa**.
  Dla `.git/hooks/` tym najbliższym jest `package.json` projektu — katalog `.git/` nie jest
  granicą. Plik bezrozszerzeniowy i plik `.js` podlegają tej samej regule.
- **Obejście:** rozszerzenie `.cjs` wygrywa z każdą wartością `"type"`. Od 1.9.2 instalator
  RelAI kładzie logikę jako `relai-pre-commit.cjs` i `relai-secret-scan.cjs`, a sam
  `.git/hooks/pre-commit` jest shimem `#!/bin/sh` z `exec node`. Drugie obejście, gdyby trzeba
  było ratować cudzy hook: `.git/hooks/package.json` z `{ "type": "commonjs" }`.
- **Drugie wystąpienie (2026-09-28, 2.7.1):** ta sama reguła dotyczy kopii narzędzi w
  `.claude/relai/` — `tools/clean-work.js`, `tools/crew.js` i `templates/HTML_PLAN/zbuduj.js`.
  W projekcie Vite + React z `"type": "module"` padał raport `clean-work.js` z punktu weryfikacji
  promptu etapowego i builder planu HTML. Hook startu nie był dotknięty: ładuje rdzeń z katalogu
  pluginu, nie kopię. Tu wybrano drugie obejście, nie `.cjs`: hook startu kładzie
  `package.json` z `{ "type": "commonjs" }` w `tools/` i `templates/HTML_PLAN/`, bo ścieżka `.js`
  stoi w komendach trzech adapterów, specyfikacjach i promptach etapowych już wygenerowanych
  w cudzych projektach. Nie w całym `.claude/relai/` — `work/` trzyma skrypty robocze projektu,
  które mają zachować jego typ. Test: `core/process/tests/esm-project.test.js`.
- **Zasięg:** każdy hook gita napisany w Node w projekcie ESM — nie tylko RelAI. Sprawdzenie
  instalacji: hook uruchomiony przy pustym indeksie ma kończyć się kodem 0; od 1.9.2 robi to sam
  instalator (test dymny z cofnięciem). Źródło: zgłoszenie zewnętrzne 2026-09-04, Node 24.13.1.
- **Sprawdzenie samego skanu** — kanoniczna wartość przykładowa z dokumentacji AWS
  (`AKIAIOSFODNN7EXAMPLE`) ma **przechodzić**, a ten sam wzorzec bez markera przykładu ma być
  zatrzymany. Do 1.9.1 blokowane było jedno i drugie, więc tego zdania nie dało się zapisać:

  ```
  node <RelAI>/plugin/core/guardrails/secret-scan.js docs/PULAPKI.md
  ```

  Oczekiwany wynik dla tego pliku: `BRAK` i kod 0.

### P-006 — `git archive | tar` na Windows nie robi kopii drzewa · 2026-08-12 · AKTYWNA

- **Objaw:** `tar: Cannot connect to C: resolve failed` przy próbie zmaterializowania drzewa
  dowolnego commita.
- **Przyczyna:** GNU tar czyta ścieżkę `C:\...` jako `host:ścieżka`, czyli adres archiwum zdalnego.
  Litera dysku wygląda dla niego jak nazwa hosta.
- **Obejście:** `git worktree add --detach <katalog> <ref>`, sprzątanie
  `git worktree remove --force <katalog>`. Działa niezależnie od systemu, nie wymaga pośredniego
  archiwum i zostawia czysty stan. Rurociąg `git archive | tar` zostaw dla Uniksa.
- **Zasięg:** Git Bash na Windows, GNU tar; nie dotyczy Linuksa ani WSL. Źródło: L-0039.

### P-005 — `claude plugin update` nie działa do restartu aplikacji · 2026-08-10 · AKTYWNA

- **Objaw:** `installed_plugins.json` pokazuje nową wersję i `gitCommitSha`, CLI melduje „updated
  from X to Y", a sesje ładują starą treść skilla. Objawem jest **brak objawu**: nic nie protestuje,
  a mierzysz starą wersję.
- **Przyczyna:** `plugin update` podmienia wpis instalacji i pobiera nowy katalog cache, ale
  działająca aplikacja nadal ładuje stary — komunikat „Restart to apply changes" jest dosłowny.
  Gorzej: mechanizm kontrolny wbudowany w plugin **sam pochodzi ze starej wersji**, więc porównuje
  X z X, widzi zgodność i milczy. Kontrola wbudowana w wersję X nie wykryje, że działa X zamiast Y.
- **Obejście:** po `claude plugin update` **zrestartuj aplikację**, zanim cokolwiek zmierzysz.
  Którą wersję sesja naprawdę wykonuje, sprawdzasz po **ścieżce cache w transkrypcie** albo po
  treści pliku, który się zmienił — nie po `installed_plugins.json` i nie po komunikacie CLI.
  Warstw jest cztery: `plugin details` pokazuje wersję z marketplace, `plugin install` na
  zainstalowanym jest no-opem, `plugin update` porównuje numer wersji, a cache w pamięci aplikacji
  przeżywa je wszystkie do restartu.
- **Kolejność działa w obie strony** (2026-09-04, 1.9.1 → 1.9.2): sam restart nie ładuje niczego
  nowego, bo katalog nowej wersji pojawia się w cache'u dopiero przy `claude plugin update`.
  Po restarcie bez update `~/.claude/plugins/cache/<marketplace>/<plugin>/` kończył się na starej
  wersji, a hook startu meldował rozjazd „projekt 1.9.2 / plugin 1.9.1". Sekwencja to
  **update → restart → sprawdzenie treścią plików z cache'u**; żaden z tych kroków nie zastępuje
  pozostałych.
- **Krok obowiązkowy PRZED tagiem: `claude plugin validate <ścieżka>`** (od 2026-09-15, ryzyko W1).
  Narzędzie dostawcy zna schemat manifestu, którego własny walidator nie zna, i wskazuje pole oraz
  powód w jednym wywołaniu — trzy wydania 2.1.x wyszły z pluginem, który nie ładował ani jednej
  komendy, a wykrył to użytkownik oknem `/plugin`, nie żaden pomiar. Wynik inny niż
  `✔ Validation passed` zatrzymuje wydanie; `claude plugin update <plugin>@<marketplace>` wymaga
  **pełnej nazwy z marketplace'em** — sama nazwa pluginu kończy się `Plugin "…" not found`.
- **Krok „strona” po podbiciu wersji** (od 2026-10-18, STRONA_RELAI E8): strona
  `nowilus.github.io/relai/` ma wersje wpieczone w HTML, więc po zmianie
  `.claude-plugin/marketplace.json` z korzenia repo: `node site/narzedzia/fakty.mjs`,
  `node site/narzedzia/makiety.mjs`, `node site/narzedzia/zbuduj.mjs`,
  `node --test "site/**/*.test.mjs"` (test `zbuduj.test.mjs` wywraca się, gdy strona niesie inną
  wersję niż marketplace), potem commit stron razem z wydaniem. Push na `main` ze zmianą w `site/**`
  albo w `marketplace.json` oraz opublikowanie wydania uruchamia workflow
  `.github/workflows/strona.yml`, który buduje, testuje i publikuje; wynik:
  `gh run list --workflow strona.yml --limit 1`. Pierwszy przebieg 2026-10-18 padł na
  `configure-pages` („Not Found”), bo Pages nie było włączone; włączenie:
  `gh api -X POST repos/nowilus/relai/pages -f build_type=workflow` (ustawienie repo — za zgodą
  właściciela), potem `gh run rerun <id>`.
- **Zasięg:** Claude Code, aplikacja desktopowa; potwierdzone na 0.9.0 → 1.0.0 oraz 1.9.1 → 1.9.2.
  Źródło: L-0031, L-0020.

### P-004 — `acceptEdits` nie obejmuje poleceń Bash · 2026-08-09 · AKTYWNA

- **Objaw:** sesja `claude -p` z `--permission-mode acceptEdits` zatrzymuje się w połowie
  scenariusza i raportuje brak dostępu do narzędzia. Wygląda to na zadziałanie bramki logicznej,
  a jest brakiem uprawnień.
- **Przyczyna:** `acceptEdits` auto-akceptuje **wyłącznie edycje plików**. Każde polecenie systemowe
  (Bash, PowerShell) wymaga osobnej zgody, której w trybie `-p` nie ma kto wyrazić.
- **Obejście:** scenariusz wymagający narzędzia systemowego (pakowanie, git, node) uruchamiaj
  z jawnym `--allowedTools "Bash"` obok `--permission-mode acceptEdits`. Przed interpretacją wyniku
  rozstrzygnij, czy zatrzymanie wynikło z logiki komendy, czy z braku uprawnień.
- **Zasięg:** Claude Code CLI, tryb `-p`. Źródło: L-0028.

### P-003 — PowerShell 5.1 zjada polskie znaki przy **odczycie** · 2026-08-08 · AKTYWNA

- **Objaw:** treść dopisana do dokumentu ląduje w pliku jako „### 2026-08-08 Ă˘â‚¬â€ť E8: profile
  projektÄ‚Ĺ‚w…" — mimo poprawnego kodowania zapisu.
- **Przyczyna:** przekłamanie następuje przy **odczycie**, nie przy zapisie: `Get-Content -Raw` bez
  jawnego `-Encoding UTF8` interpretuje plik jako ANSI (strona kodowa systemu). `Add-Content
  -Encoding utf8` zapisuje potem poprawnie już zepsute znaki.
- **Obejście:** dokumentów z polskimi znakami **nie przepuszczaj przez PowerShell 5.1**. Dopisuj
  narzędziem Write/Edit albo Nodem (`fs.readFileSync(p, 'utf8')`). Efekt sprawdzaj odczytem pliku
  po zapisie, nie kodem wyjścia polecenia.
- **Zasięg:** Windows PowerShell 5.1 (nie PowerShell 7+). Ta sama rodzina co komunikaty hooków
  (L-0016) i payloady budowane echem (L-0017). Źródło: L-0027.

### P-002 — Sesja pomiarowa `claude -p` mierzy co innego, niż myślisz · 2026-08-08 · AKTYWNA

- **Objaw:** przebieg wygląda na udany. Sesja odpowiada sensownie — na prompt **urwany** na
  pierwszym polskim znaku; albo wiarygodnie wyjaśnia, dlaczego nie zapisała pliku, zamiast go
  zapisać.
- **Przyczyna:** dwie niezależne bariery i żadna nie zgłasza się jako błąd. Prompt przekazany
  **argumentem** zostaje przekłamany i obcięty przez powłokę Windows; tryb `-p` domyślnie nie ma
  prawa pisać po dysku.
- **Obejście:** prompt podawaj przez **stdin** (`spawn('claude', ['-p'])` + `stdin.write(prompt)`),
  zapis włączaj `--permission-mode acceptEdits`, a przed uznaniem pomiaru za ważny sprawdź
  w wyjściu, czy sesja zobaczyła **cały** prompt. Narzędzia systemowe — patrz P-004.
- **Zasięg:** Claude Code CLI na Windows, prompty z polskimi znakami. Źródło: L-0024.

### P-001 — `tar` na `PATH` nie jest tym `tar`, o którym myślisz · 2026-08-08 · AKTYWNA

- **Objaw:** `tar -a -c -f test.zip …` w Git Bashu kończy się kodem 0 bez ostrzeżenia, plik
  powstaje, `tar -tf` wypisuje zawartość — a Eksplorator Windows i `Expand-Archive` go nie otworzą.
  Pierwsze bajty to `ustar`, nie `PK`.
- **Przyczyna:** `tar` na `PATH` w Git Bash to GNU tar (1.35), który ZIP-a nie umie i po cichu
  ignoruje intencję `-a`. Systemowy `C:\Windows\System32\tar.exe` to bsdtar (libarchive) i ten sam
  zapis daje prawdziwy ZIP. Nazwa polecenia nie mówi nic o implementacji.
- **Obejście:** narzędzie systemowe rozstrzygające o **formacie** artefaktu wywołuj **pełną
  ścieżką** i weryfikuj **wynik**, nie kod wyjścia: nagłówek pliku, lista wpisów, otwarcie natywnym
  narzędziem platformy docelowej.
- **Zasięg:** Git Bash na Windows z GNU tar w `PATH`. Źródło: L-0021.

## Nieaktualne

### P-077 — Raport `release-check.js --json` z dziesięcioma komponentami nie mieści się w wyniku narzędzia Bash · 2026-11-17 · NIEAKTUALNA 2026-12-02 — krok 1 `/relai-release` czyta tryb `--json --skrot` (POPRAWKI_MODOW E4): pełne `bledy`, bez list plików i powodów, mierzony w jednym wyniku Bash

- **Objaw:** pierwszy przebieg `/relai-release` przy 3.9.0 (rdzeń + dziewięć modów) zwrócił JSON
  obcięty w środku („[20010 characters truncated]”) — bez reszty `propozycje`, `zmiany`
  i połowy `kontrole`; komenda każe czytać raport z tego jednego wyniku i nie uruchamiać drugi raz.
- **Przyczyna:** wynik Bash ma limit ~30 000 znaków; raport z dziesięcioma bazami, propozycjami
  z pełną listą `powody` i `zmiany.typy` z ~280 plikami go przekracza (przy 3.4.0 miał 10–15 KB).
- **Obejście:** przepuść raport przez filtr skrótu zapisany narzędziem Write w scratchpadzie
  (`node core/tools/release-check.js --json | node <scratchpad>/summarize-release.js`) — bez pliku
  raportu w `.claude/` i `/tmp`. Trwała poprawka (tryb skrótu w skrypcie albo krok 1 komendy)
  czeka na decyzję człowieka. To samo zjawisko opisała L-0308 (2026-10-28); powtórka: L-0341.
- **Zasięg:** `/relai-release` od wydania z dziewięcioma modami (3.9.0).
