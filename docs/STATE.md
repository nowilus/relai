# STATE — RelAI

Stan na: 2026-12-28 (RelAI 4.2.1; plan SLOWNIK_RZEMIOSLA zamknięty, następny LEKKA_INSTALACJA)

## Gdzie jesteśmy

RelAI **4.2.1** z 2026-12-28 niesie słownik rzemiosła, opcjonalny skill `craft-anchors` włączany jednym pytaniem, zdaniem albo przyciskiem, widoczny też w nowym worktree z aplikacji (SLOWNIK_RZEMIOSLA).
Nowy wygląd całości, stronę i film przyniosły 4.0.0 i 4.1.0 (NOWY_WYGLAD, USPRAWNIENIA_PANELU E4–E7). Wcześniejsze wydania i ich zakres: tagi i [wydania na GitHubie](https://github.com/nowilus/relai/releases).
Plugin `relai` działa w trzech narzędziach — Claude Code, Cursorze i Codeksie — na jednym rdzeniu
procesu, z szesnastoma komendami i piętnastoma hookami w Claude Code. Marketplace tego repozytorium
niesie też dziewięć modów: `relai-panel` 0.28.1, `relai-progress` 0.11.0, `relai-cache-keeper` 0.18.0
(te trzy „early access”), kokpit `relai-mods` 0.6.0 oraz pięć modów
oszczędzania: `relai-input-router` 0.5.0, `relai-model-router` 0.4.0, `relai-browser` 0.2.0,
`relai-effort` 0.5.0, `relai-research` 0.2.0. Wydanie: fraza „gotowi do wydania?” (`/relai-release`).
Na maszynie Łukasza `relai` 4.2.1 stoi w zakresie `user` i lokalnie w tym repo (P-062), słownik rzemiosła jest włączony globalnie, a Claude Code
w PATH to 2.1.355, w aplikacji 2.1.358 (od 2.1.354 aliasy `opus` i `sonnet` uruchamiają modele 5.6). Tryb „RelAI tylko
w projektach” jest dostępny (`relai-scope.js apply`), ale nie jest włączony.

Aktywny plan: LEKKA_INSTALACJA (E1 i E2 zamknięte; E3, przenosiny do `plugin/`, gotowy do startu). Plany NOWY_WYGLAD i SLOWNIK_RZEMIOSLA zrealizowane 2026-12-28; plan USPRAWNIENIA_PANELU ma wszystkie etapy zamknięte i wydane, czeka na odbiór i zamknięcie. Główny model pracy to Opus 5.6, subagentów Sonnet 5.6 (D-95); na 5.6 skille wyzwalają się
14 na 14 ([pomiar](archiwum/pomiary/EVAL_TRIGGERS_2026-12-21.md)), a 12 z 13 zachowań przeszło bez poprawek.
PANEL_CODEX wstrzymany 2026-10-27 decyzją Łukasza.
Push do `main` uruchamia testy rdzenia i adapterów (`testy.yml`), chyba że zmienia tylko `docs/` albo `site/`. Opinii spoza projektu nadal nie ma.

## Co działa

- Nowy projekt dostaje komplet dokumentów po trzech pytaniach; istniejący przechodzi adopcję
  z kopią zapasową i przetestowaną drogą powrotu.
- Ustalenia, decyzje i korekty zapisują się w trakcie pracy, a nowa sesja zaczyna od stanu.
- Testy w zakresie zmiany (Claude Code, od 3.11.0): przed uruchomieniem testów `test-scope.js plan`
  liczy z mapy [docs/TESTY.md](TESTY.md) (specyfikacja `SPEC_TESTY.md`; tu 22 sekcje) sekcje dotknięte
  i zależne, sesja mówi „Zakres testów: …”, uruchamia tylko wskazane komendy i zapisuje przebieg
  (`record`); od dwóch sekcji ocenę wpływu robi subagent; pełny zestaw tylko przy pliku wspólnym,
  pliku poza mapą, zamknięciu etapu albo na prośbę. Procedura: `relai-core/test-scope.md`. Druga
  siatka: `bash-guard` ostrzega (nie blokuje), gdy pełny zestaw rusza bez decyzji `plan`, także przez
  alias `npm test` i z przekierowaniem. Projekt z testami bez mapy dostaje jedno pytanie o szkic.
  Zmierzone na 5.5: Sonnet 3 na 3 w pięciu scenariuszach, Haiku zawodny w zdaniu decyzji i delegacji
  ([POMIAR_E4](archiwum/plany/TESTY_I_SPOJNOSC/POMIAR_E4.md)); na 5.6 Sonnet 3 na 3, Opus pomija zdanie
  decyzji w 2 z 3 ([POMIAR_E14](archiwum/plany/TESTY_I_SPOJNOSC/POMIAR_E14.md)).
- Pierwszeństwo RelAI (od 3.11.0, D-94): planowanie, testy, przegląd zmian i definicję ukończenia
  prowadzi RelAI, reguły spoza tych czterech spraw działają dalej; mówi to hook startu, a projekty
  dostają linię w `CLAUDE.md` przez `/relai-update` (mierzy to `core/tools/eval-behavior.js`: [POMIAR_E3](archiwum/plany/TESTY_I_SPOJNOSC/POMIAR_E3.md)). `/relai-audit` pokazuje cudze reguły,
  które temu przeczą, i lukę mapy testów (`env-collisions.js`, od 3.12.0; [ZGODNOSC](ZGODNOSC.md)).
- Prompty etapów i odnóg (od 3.11.0): bramka modelu porównuje klasę z listy modeli — słabsza klasa
  zatrzymuje pracę przed zapisem, ta sama albo wyższa pracuje i mówi o różnicy, model spoza listy nie
  jest blokowany; lektura startowa nie zabrania doczytywania; Weryfikacja nazywa rodzaj i sekcje
  testów, a pełny zestaw idzie raz, przed commitem
  ([POMIAR_E6](archiwum/plany/TESTY_I_SPOJNOSC/POMIAR_E6.md)).
- Plany powstają jako osobny dokument z wariantami i ryzykami (dla odbiorcy nietechnicznego jako
  HTML bez internetu); boczny wątek dostaje własną kartę bez ruszania zamrożonego planu.
- Szesnaście komend: etap, odnoga, kopia zapasowa, przegląd, lista zmian, przekazanie, wycieczka,
  ściąga, adopcja, aktualizacja, sprzątanie, lista modeli, załoga, optymalizator promptu,
  humanizacja tekstu (`/relai-humanize`, plan [HUMANIZACJA](archiwum/plany/HUMANIZACJA/STATUS.md))
  i skan zależności `/relai-security` z pełnym audytem `--full` (plan
  [BEZPIECZENSTWO](archiwum/plany/BEZPIECZENSTWO/STATUS.md)). Zmiana pliku blokady sama uruchamia
  szybki skan Trivy (hook `lockfile-scan`), notka tylko przy nowym CRITICAL/HIGH; Trivy jest
  pierwszym audytem zależności w punktach procesu (D-91). Codex i Cursor mają oba skille
  bezpieczeństwa; Cursor bez hooka (pomiar odłożony).
- **Pipeline wydań** (plan [PIPELINE_WYDAN](archiwum/plany/PIPELINE_WYDAN/STATUS.md), zamknięty
  2026-10-26, 5 etapów, Aneksy A–B): `node core/tools/release-check.js` — diff od ostatniego tagu
  przez mapę wpływu (`release-map.json`, plik bez wiersza = czerwień), 27 kontroli (README,
  `ARTEFAKTY.md`, historia, strona i odtwarzacz filmu, film, lista modeli, nazwy w nakładkach, wiek
  list i nakładek ponad 30 dni jako ostrzeżenie, stary numer z wyjątkiem zapisu przeszłości, podbicie, `pre-push`, testy), propozycje numerów z conventional commits,
  tryb `--wydanie`. Komenda projektowa `/relai-release` (fraza „gotowi do wydania?”, tylko w tym
  repo). Hook `pre-push` odmawia tagu `v*` / `relai-<mod>-v*` przy czerwieni w drzewie tagu
  (worktree z LF); obejście tylko z powodem i wpisem w dzienniku. Po publikacji
  `release-verify.js` (cache = drzewo tagu, świeża sesja); `release-hint.js` mówi na starcie sesji,
  że jest co wydać. Pierwsze wydanie przez pipeline: 3.4.0 — pytania tylko o zgody i decyzje plus
  dwie fałszywe czerwienie instrumentu, obie naprawione z testem.
- **Film prezentacyjny** „Jeden dzień w projekcie”: 1 min 33 s, PL i cały EN, okno przykładowej księgarni rysowane kodem panelu
  z commitu-kotwicy (`docs/zasoby/film/zrodla/src/dane/kotwica.json`); MP4 w zasobach wydania `v4.1.0`, gra je odtwarzacz `/wideo/`
  i `/pl/wideo/` (kontrola `strona-film`). Źródła, budowanie i kontrole: [README filmu](zasoby/film/README.md).
- Podyktowane zdanie może wrócić poprawione, zanim ruszy w robotę — na żądanie albo w trybie
  ciągłym, o który sesja pyta raz; oryginał stoi obok propozycji.
- Załoga deleguje zadania do trzech narzędzi; recenzent bez prawa zapisu, dwa zadania nie piszą
  naraz do jednego pliku. Tekst ról ma jedno źródło w `crew.js`, a walidator pilnuje plików agentów.
  Członek załogi przepracowuje zwykłą przeszkodę, a celową blokadę zgłasza; tester uruchamia komendy
  z `test-scope.js plan`; allowlista Bash to zamknięta lista, `npx` nie pobiera brakującej paczki
  ([POMIAR_E7](archiwum/plany/TESTY_I_SPOJNOSC/POMIAR_E7.md)).
- Zadanie z kodem kończy się testami w zakresie i przeglądem diffu w czterech liniach; „coś nie
  działa” i pierwsze wdrożenie mają własne procedury.
- Start sesji zgłasza, co zostało niedomknięte: brakujący prompt etapu, etap bez wpisu, artefakt
  bez podbitej wersji, rozjechana kopia `CLAUDE.md`, rozjazd stanu, przekroczony budżet.
- Dokumenty nie puchną bez końca: historia idzie do archiwum bajt w bajt z sumą kontrolną; sprawy
  czekające na człowieka mają jeden adres i wracają jako pytanie, gdy czekają zbyt długo.
- Klucz API nie wejdzie do repozytorium (pre-commit w każdym narzędziu, także w projektach ESM);
  pliki robocze sprząta się raportem w grupach, jednym „tak” na grupę.
- Pytanie o model pokazuje nazwy z listy narzędzia, w Claude Code z poziomem `/effort`. Listy w wydaniu
  3.12.0 są z 2026-12-22 (Codex: `gpt-6.3-astra`, `gpt-6.2-sol`, `gpt-6-luna`; Cursor: Grok 4.7 i 4.6). Nowszą
  listę pluginu hook startu kładzie obok kopii projektu, a różnicę pokazują `/relai-update`
  i `/relai-models`. Prompt z `/relai-prompt` jest skrojony pod model, który go wykona (nakładki z 2026-12-22).
- `relai-effort` ocenia tylko wiadomości od 600 znaków i start etapu; karta ma cztery odpowiedzi, własny
  tekst i limit 3 minut.
- **Panel w Claude Code** (plany [PANEL_CLAUDE](archiwum/plany/PANEL_CLAUDE/STATUS.md),
  [WYGLAD_PANELU](archiwum/plany/WYGLAD_PANELU/STATUS.md),
  [LIMIT_CHECKPOINT](archiwum/plany/LIMIT_CHECKPOINT/STATUS.md)): nad promptem trzy rysowane
  paski — plan ze szlakiem etapów i następnym krokiem, agenci sesji, cache z limitami i kosztem;
  `/relai-panel` z formularzami komend, Mapą, Dokumentami, ściągą i Kosztami z cennikiem;
  `/relai-agents` z postaciami ról. Każda zmiana stanu przez kartę „Tak / Nie”; start etapu
  w nowej sesji aplikacji z karty; zapis pracy przed limitem 5 h i tygodniowym z kartą progu.
  Paski i panel za jasnym i ciemnym wyglądem, w każdym panelu podziału okna. Poza projektem RelAI
  paski milczą.
- **Kokpit pluginów i hooków** `/relai-mods` (plan [RELAI_MODS](archiwum/plany/RELAI_MODS/STATUS.md)):
  mody, pluginy i hooki z dysku, przełącznik przez `claude plugin` z PATH, Przeładuj w terminalu,
  na desktopie `/reload-plugins` (P-052, P-053). Od 0.3.0 wiersz „RelAI w tym projekcie”:
  Włącz/Wyłącz RelAI w folderze sesji (`--scope local`) z kartą „Tak / Nie”.
- **RelAI tylko w projektach** (plan [ZASIEG_PLUGINU](archiwum/plany/ZASIEG_PLUGINU/STATUS.md),
  zamknięty 2026-10-28, wydanie 3.6.0, D-92): w Claude Code tryb do wyboru — `relai`
  i trzy dodatki `false` w ustawieniach użytkownika, `true` w `.claude/settings.local.json`
  każdego projektu z RelAI; poza projektami RelAI nie ładuje się wcale (zmierzone: folder bez
  RelAI — tylko `relai-mods`, 0 komend, 0 kontekstu). Narzędzie `core/tools/relai-scope.js`
  (`status` / `apply` / `undo` / `on` / `off`, dziennik `~/.claude/relai/zasieg-pluginu.json`)
  uruchamiane z PowerShella (README), adopcja, inicjalizacja i `/relai-update` włączają RelAI
  w projekcie same; sesja w worktree dostaje plik lokalny (CLI 2.1.304 i aplikacja 2.1.308,
  P-058). Maszyna Łukasza przełączona 2026-10-28 (15 projektów).
- **Lżejszy start sesji** (plan [KONTEKST_STARTU](archiwum/plany/KONTEKST_STARTU/STATUS.md),
  zamknięty 2026-10-28, wydanie 3.7.0, D-15 Aneks A, D-93): rytuał startu to
  `node .claude/relai/tools/start-digest.js` — skrót STATE, ryzyk, ostatniego wpisu, ustawień
  i planu z drogowskazami, zawsze w limicie wyjścia; „Zasady aktywne” jako indeks z wyzwalaczami,
  pełne brzmienie przy wyzwalaczu; budżet startu liczy skrót. Instrument `core/tools/start-context.js`.
- **Naprawy po audycie** (plan [OPTYMALIZACJA_PO_AUDYCIE](archiwum/plany/OPTYMALIZACJA_PO_AUDYCIE/STATUS.md),
  zamknięty 2026-11-10, wydanie 3.8.0, aneksy D-14, D-40, D-85, D-88, D-93; źródło
  [raport audytu](AUDYT_RELAI_2026-11-09.md)): szerszy skaner sekretów (JSON, YAML, URL, `Bash`,
  pliki przemianowane i UTF-16), ślad po awarii hooka, piętnasty hook `bash-guard`, hook Stop
  o commitach bez wpisu, progi dokumentów osiągalne rotacją, prompty etapów z numerami zasad,
  workflow `testy.yml` (Windows, Node 24, `autocrlf false`).
- **Strona** https://nowilus.github.io/relai/ (NOWY_WYGLAD E6, opis: [site/README.md](../site/README.md)): jedna ciemna strona
  po angielsku (`/`) i po polsku (`/pl/`) z oknem produktu rysowanym kodem panelu, planem, dziewięcioma modami i konfiguratorem
  instalacji. Scena 3D, dawny Film w korzeniu i ankieta zdjęte; `/biurko/` przekierowuje, `/wideo/` działa bez linku ze strony.
  Wdrożenie `.github/workflows/strona.yml` po pushu na `main`; nowa strona publiczna od 2026-12-28.
- **Zgłoszenia z GitHuba #1–#3** (plan [ZGLOSZENIA](archiwum/plany/ZGLOSZENIA/STATUS.md),
  zamknięty 2026-10-27, wydanie 3.5.0): nowa sesja etapu dostaje tytuł z hooka `session-title`
  (P-055); „kończymy na dziś” pyta o istniejący plik wznowienia; pasek cache w terminalu to siatka.
- **Słownik rzemiosła** (plan [SLOWNIK_RZEMIOSLA](archiwum/plany/SLOWNIK_RZEMIOSLA/STATUS.md), zamknięty 2026-12-28, wydania 4.2.0 i 4.2.1):
  wiersz `Słownik rzemiosła` w ustawieniach kładzie w projekcie kopię skilla `craft-anchors` poza gitem, a „wyłączony” ją usuwa; cudzy skill
  o tej nazwie zostaje. Włącza go jedno pytanie, fraza albo przycisk w „Pomocy”. W Claude Code włącza się sam w 36 z 36 próśb i ani razu
  w 24 kontrolnych, w Codeksie w 15 z 18 ([POMIAR_E4](archiwum/plany/SLOWNIK_RZEMIOSLA/POMIAR_E4.md)). Linia w `.worktreeinclude`
  daje go też nowemu worktree z aplikacji.
- Skille według praktyk Agent Skills (odnoga [AUDYT_SKILLI](fixy/AUDYT_SKILLI/ODNOGA.md)):
  walidator metadanych, pliki doczytywane, ewaluacje wyzwalania, pięć komend tylko na jawne
  wywołanie.
- W folderze bez struktury RelAI hooki milczą; skill proponuje strukturę, a propozycję da się
  wyciszyć raz na maszynę.

## Nad czym pracujemy teraz

- **Aktywny plan: [LEKKA_INSTALACJA](plany/LEKKA_INSTALACJA/STATUS.md)** (kolejność: decyzja Łukasza 2026-12-28) — ZAAKCEPTOWANY 2026-12-03,
  5 etapów, Opus 5.6: plugin `relai` instaluje się z podkatalogu `plugin/` (ok. 6 MB zamiast 118 MB na wersję, dystrybucja G1, wariant B), a wpisy instalacji
  trzymające stare wersje porządkuje grupa w `/relai-clean` i przycisk w kokpicie `relai-mods`. E1 zamknięty 2026-12-28 werdyktem PRZECHODZI:
  po `plugin update` RelAI ładuje się z `plugin/` w komplecie, 5,7 MB zamiast 118,5 MB ([pomiar](plany/LEKKA_INSTALACJA/POMIAR_E1.md)).
  E2 zamknięty 2026-12-28, niewydany: `install-entries.js` pokazuje, kto trzyma stare wersje, i usuwa wpisy nieistniejących folderów przez CLI. Na maszynie Łukasza zostało 91 wpisów `@relai`, żaden martwy;
  siedem wpisów powtarza istniejące foldery inną wielkością liter i zostaje (P-108). Przycisk w kokpicie da się obejrzeć po wydaniu. Następny jest E3.
  Aneks B z 2026-12-28: baza `v4.2.1`, nowy zakres E2; porzucone wersje z cache kasuje sam Claude Code.
- **Czeka na odbiór i zamknięcie: [USPRAWNIENIA_PANELU](plany/USPRAWNIENIA_PANELU/STATUS.md)** — ZAAKCEPTOWANY 2026-12-22, 8 etapów:
  wszystkie zamknięte i wydane w 4.0.0, otwarty do odbioru. W panelu 0.27.0: E4 (jeden pas na pytanie, pracę i wynik, „Panel” na pasku planu),
  E5 („Teraz” na wejściu, komendy w kaflach) i E6 (Koszty z Oszczędnościami i „Kontekstem”, Dokumenty, Mapa ze startem etapu, Pomoc).
  E7 (panel i paski po angielsku w projekcie angielskim) przyjęty 2026-12-24. Panel 0.27.0 poprawia też trzy usterki z 0.26.1: „Zamknij” w formularzu komendy nie działało, „Zaczynamy”
  zostawało na pasku po odmowie, a „Otwórz E… obok” gubiło model, gdy plan wymieniał dwa (P-096).
- Ostatni zamknięty: [SLOWNIK_RZEMIOSLA](archiwum/plany/SLOWNIK_RZEMIOSLA/STATUS.md) (2026-12-28, 5 etapów, wydany w 4.2.0 i 4.2.1), opis w „Co działa”.
- Przed nim: [NOWY_WYGLAD](archiwum/plany/NOWY_WYGLAD/STATUS.md) (2026-12-28, 7 etapów, wydany w 4.0.0 i 4.1.0): panel, paski,
  siedem modów, plany HTML, logo, strona i film w jednym stylu „Szlak”. Uwagi testera filmu do słów samego panelu: „Co dalej”.
- Wcześniej: [TESTY_I_SPOJNOSC](archiwum/plany/TESTY_I_SPOJNOSC/STATUS.md) (2026-12-22, 15 etapów,
  wydany w 3.11.0, 3.11.1 i 3.12.0). Codex ma regułę zakresu i pierwszeństwa z `core/process/rules-en.js`
  w trzech miejscach oraz hook `test-guard`; `test-scope.js plan` w jego sandboxie daje kod 4
  ([PROBA_E8](archiwum/plany/TESTY_I_SPOJNOSC/PROBA_E8.md)). Poprzednio
  [POPRAWKI_MODOW](archiwum/plany/POPRAWKI_MODOW/STATUS.md) (2026-12-03, 3.10.0).
- **PANEL_CODEX — nieaktywny, WSTRZYMANY 2026-10-27** decyzją Łukasza (plan
  [PANEL_CODEX](plany/PANEL_CODEX/STATUS.md), ZAAKCEPTOWANY 2026-10-10, 8 etapów, Codex
  `gpt-6.1-sol`). Stan zatrzymania E1: sonda 0.0.7 potwierdziła widok i wiadomość do czatu;
  pakiet `adapters/codex/panel/` 0.1.0 (13 testów) leży na gałęzi `codex/panel-codex`, nie na
  `main`; sonda 0.0.9 (fonty) czeka na pomiar. Wznowienie tylko decyzją Łukasza; warunek startu
  (2026-11-10): `plany/PANEL_CODEX/PROMPT_ETAP_1.md` przepisany na numery zasad zamiast odpisu.

## Co dalej

- **Słownik rzemiosła, niesprawdzone na żywo** (bramka zostawiona otwarta przez Łukasza 2026-12-28): Cursor — które katalogi skilli czyta i czy
  pokazuje dwie pozycje (CLI `agent` wymaga zalogowania); pierwsza sesja aplikacji w zwykłym folderze; pytanie po udanej adopcji.
  Projekt w podfolderze repozytorium nie dostaje linii w `.worktreeinclude`.
- **Źródła designu (prośba Łukasza 2026-12-22, odłożona do końca TESTY_I_SPOJNOSC):** React Bits i Canvas UI
  przez MCP shadcn, fonty Fontshare, wzorce designmd.app — skill dla niego i odnoga przy kroku `DESIGN.md`.
- **Wpisy lokalne pluginów** w innych projektach (ExpensesManager, TargiKielce, PekaoWektor, PolyFlow, PolyFlow-rust, dwa
  worktree) stoją na wersjach 3.6.0–3.9.0 — `plugin update` z folderu projektu, gdy do niego wrócisz (P-062).
- **Ikony wierszy modów w panelu** (uwaga Łukasza z odbioru 3.10.0): do sprawdzenia przy odbiorze kafli z E5.
- **`npm ci` i `npm run przygotuj` w `docs/zasoby/film/zrodla/`** przed testami filmu i pełnym zestawem: `node_modules` skasowane
  2026-12-28 dla miejsca na dysku.
- **Słowa panelu, które myliły testera filmu** (bez zmian w E7, panel był poza zakresem): w Kosztach limit pokazuje, ile zostało, a pasek, ile zużyto,
  bez słowa „zostało”; „2 z 6” na pasku nie mówi, że to etapy zamknięte; „E4 z E6” na karcie startu; „limit planu” obok planu prac; „week limit” na pasku
  i „weekly limit” w Kosztach; ucięty tytuł na grzbiecie książki „DECYZJE”.
- **Mody oszczędzania — świadomie poza planami:** uwagi ścisłego
  TypeScriptu z `plugin validate` (ostrzeżenia, nie błędy); opisane zamiast zmiany kodu: budżet
  10 s opisu Browsera, auto Research przy streszczaniu `WebSearch` przez silnik (P-073).
- **Kandydaci na plan:** migracja projektów sprzed KONTEKST_STARTU przez `/relai-update`; tryb ciągły
  optymalizatora dla Cursora i Codeksa z licznikiem kosztu (2026-10-15).
- **`/relai-release` i wydania:** `--scope user` w kroku 6.8 przy wpisie `user` (L-0351, P-062);
  `strona-film` nie pilnuje rozmiaru
  filmu w odtwarzaczu; commit „feat” samej strony albo filmu podnosi propozycję numeru pluginu, gdy dotknie też README; bramka bez testów filmu (`--rev` bez `node_modules`); raport wydania bez
  nazw porażek `plugin test` (trzy ostatnie linie); `relai-panel` chwieje się pod obciążeniem
  (~5 s przy równoległych przebiegach); brak ikony pluginu; parzystość Codeksa przy `core.autocrlf=true` i sumy bez CRLF → LF.
- **Świadomie otwarte:** pomiar w Cursorze, czy koder bez `-f` uruchomi testy (K-D7), i zdarzenia
  po narzędziu (`postToolUse` / `afterFileEdit` / `afterShellExecution` → `lockfile-scan`
  w instalatorze); bramki: start etapu z karty panelu bez drugiego pytania (E5 PANEL_CLAUDE), brak pytania po zadaniu w tle
  (Aneks H), bramka trybu ciągłego na odpowiedzi z karty startu (L-0189); filtr potwierdzeń
  bez „Tak, zaczynamy”.
- **PANEL_CODEX (po wznowieniu decyzją Łukasza):** E1 — przeładować klienta MCP, zmierzyć sondę
  0.0.9 (fonty, przyciski, świeży szkic), prompt E2 po odbiorze E1; potem aneks z zapisem pracy
  przed limitem (2026-10-12). Z nim: los `cache-timer.mjs` (K-F4, K-F5),
  przepięcie `prompt-mode.js` na `threshold.js`.
- **Strona:** teksty EN u native speakera; sprawdzenie na prawdziwym telefonie, w Safari i Firefoksie.
- **Kokpit i zasięg (ZASIEG_PLUGINU):** `undo` zostawia pusty `"enabledPlugins": {}` (P-058);
  „Włącz” przy stanie „● włączony z ustawień globalnych” myli — lepiej „Przypnij w tym projekcie”;
  `.worktreeinclude` w 9 pozostałych projektach zostaje lokalny (decyzja Łukasza).
- **Bezpieczeństwo:** override `zod` 4.6.6 w narzędziach filmu zdjąć, gdy Remotion przypnie
  bezpieczny `zod`; `apply_patch` w Codeksie nie wyzwala skanu pliku blokady; zaufanie hooka
  `lockfile-scan` w przeglądzie hooków Codeksa (P-054).
- **Modele i nakładki:** nakładka `openai` z 2026-12-22 niezmierzona w żywym Codeksie; `relai-models.md` podaje
  adresy cursor.com, które przekierowują na docs.grok.com, i stare nazwy tabel; ścieżka `PROBA_E8.md`
  w `adapters/codex/README.md` sprzed archiwizacji planu.
- **Cudze projekty:** ExpensesManager na 3.11.0 od pilota E9, mapa testów odrzucona; PolyFlow i JiraManager — pre-commit
  od nowa, w PolyFlow 60 martwych linków i rotacja; migracja JiraManagera czeka na właściciela (R5).
- **Drobne:** znaleziska niskiej wagi audytu 2026-11-09; katalog `adapters/claude-code/hooks/.claude/`
  z 2026-10-27 (ignorowany, 0,9 MB); skrót startu ponad celem kart (23,5 KB wobec 19,2 KB);
  sekcja ryzyk ok. 32 KB / 12 KB, same otwarte — schodzi tylko przez zamykanie ryzyk;
  `work-artifacts.js` (`kasuj` melduje sukces na nieistniejącej ścieżce, `zachowaj` na cudzej
  pisze marker w projekcie sesji); `PRZENOSNOSC.md` 2.3; metadane sesji `ProbaCursorE6`;
  typografia modów na Claude Code ≥ 2.1.299; zrzut paska plan po `/clear`; ewaluacje komend;
  `relai-prompt.md` ponad 20 KB; `crew.js review` z `--color` w Codeksie; sprzątanie
  `.claude/relai/pomiary/` przy 10 MB (C11); wątek `OPIS_REPO`.

## Co blokuje

- Sandbox Codeksa daje `spawnSync node/git EPERM`, więc pełne zestawy i `release-check` robi
  bramka Claude poza nim (cztery czerwienie wyglądu z 2.1.323 naprawione w 3.9.0, Aneks E.10).
- Ochrona konfiguracji jest doradcza (`ask`): w sesji z automatyczną akceptacją przepuszcza zapis.
- Sesja Cursora w tym folderze nie ma kontekstu RelAI ani blokady sekretu (D-89).
- Świeża sesja CLI bywa niedostępna — etap oparty na niej sprawdza ją przed startem.
- Decyzje czekające na człowieka: sekcja „Czeka na człowieka” w dzienniku.

---

## Szczegóły techniczne

### Wersja i instalacja

Repo **4.2.1** (tag `v4.2.1`); marketplace w tym repozytorium (scope `user`)
niesie dziesięć pluginów: `relai` i dziewięć modów, każdy z własną wersją, tagiem i wydaniem GitHub
(wersje: „Gdzie jesteśmy”). CI: `.github/workflows/testy.yml` — zestawy `node --test`
i `validate-adapters.js` przy pushu do `main` i w PR (bez testów modów, które wymagają binarki Claude
Code). Na maszynie Łukasza pluginy są włączone na poziomie użytkownika i lokalnie w projektach
z markerem RelAI (`relai-scope.js status`). Wydanie: fraza „gotowi do wydania?” →
`/relai-release` (`.claude/commands/`): raport `release-check.js --json --skrot`, podział braków
na naprawy bezpieczne (jedna zgoda) i listę dla człowieka, ponowny raport, `claude plugin validate`
binarką aplikacji, commit, tag przez hook `pre-push` (`core/tools/release-pre-push.js`,
instalator `install-prepush.js`, w `.git/hooks/` tego klonu), push, wydanie GitHub z notatkami EN,
`marketplace update`, `plugin update` (na tej maszynie także `--scope user`, P-062),
`release-verify.js --plugin <p> --wersja <n> --sesja` (3.12.1: 1859/1859, 0 rozjazdów; mod
wyłączony w ustawieniach daje czerwień sesji mimo zgodnych plików). Raport ma kody 0 / 1 / 2; `--rev <rewizja>` liczy drzewo
rewizji w worktree z `core.autocrlf=false` (Aneks B); `--komponent relai-<mod>` dla tagu modu;
baza modu przy `--rev` pomija tag stojący na samej rewizji (Aneks B ZASIEG_PLUGINU).
Walidator `core/tools/validate-adapters.js` sprawdza 7 źródeł wersji i wpis marketplace każdego
pluginu panelu. Pre-commit repo: układ 1.9.2.

### Zawartość pluginu

**Rdzeń** (`core/`): specyfikacje dokumentów, szablon planu HTML, guardraile, rozpoznania startu
sesji, artefakty robocze, załoga, tryb ciągły, baza reguł optymalizatora z nakładkami `claude`
i `openai`, walidator, narzędzia wydań (`core/tools/release-*.js`, `release-map.json`), rdzeń
panelu `core/panel/*.mjs`. **Adapter Claude Code**: dwa skille z plikami doczytywanymi,
`trivy-scan` i kopia `security-audit` Cloudflare, 16 komend, 4 agenci, 15 hooków, lista modeli
z 2026-12-22. **Adapter Cursor**: trzy reguły `.mdc`, dwa hooki, instalator, cztery skille.
**Adapter Codex**: manifest, 16 skilli komend i 4 dołączone, router `AGENTS.md`, pięć hooków
(z `lockfile-scan` i `test-guard`); pakiet panelu `adapters/codex/panel/` w budowie wstrzymanej.

### Pluginy panelu (Claude Code Mods, „early access”, zmierzone na 2.1.295)

`panel/` (`relai-panel`), `progress/` (`relai-progress`, fork `savvy-progress` MIT),
`cache-keeper/` (`relai-cache-keeper`), `mods/` (`relai-mods`); każdy z kopią rdzenia
z `sync-panel-core.js`, pilnowaną testem. Pomiary kosztów w `.claude/relai/pomiary/` (poza gitem),
cennik w `.claude/relai/panel/cennik.json`. Wygląd: [STYL_PASKOW_CLAUDE.md](zasoby/PANEL_RELAI/STYL_PASKOW_CLAUDE.md)
(v5.2) i [DESIGN.md](zasoby/PANEL_RELAI/DESIGN.md) (1.8); ograniczenia silnika: P-017–P-024
w [PULAPKI.md](PULAPKI.md); [karta AUDYT_MODOW](fixy/AUDYT_MODOW/ODNOGA.md). Mody oszczędzania
(`browser/`, `input-router/`, `model-router/`, `effort/`, `research/`, zmierzone na 2.1.325)
mają status pełny, nie „early access” (decyzja Łukasza 2026-11-17), wspólny rejestr
`~/.claude/relai/oszczednosci/rejestr/` i zgodę raz na projekt. Testy:
`claude plugin test` binarką aplikacji (`claude` na PATH to starsza wersja, P-024).

### Wymagania i linki

Claude Code, Cursor albo Codex • Node.js 14+ w `PATH` • git (opcjonalnie) • Repo: github.com/nowilus/relai • Wydanie: github.com/nowilus/relai/releases/tag/v4.2.1 • Plany
zamknięte: [docs/archiwum/plany/](archiwum/plany/) • Backupy: `C:\Users\Lukasz\Backupy\RelAI` •
[PRZENOSNOSC.md](PRZENOSNOSC.md) • [PULAPKI.md](PULAPKI.md) • [KOMENDY.md](KOMENDY.md)

### Liczby

Kontekst pierwszej tury po KONTEKST_STARTU (E5, `claude -p`, Opus 5.5): „kontynuujemy pracę” 32 377
tokenów, zadanie z wyzwalaczem 24 732 — wobec ok. 72 tys. przed planem
([archiwum planu](archiwum/plany/KONTEKST_STARTU/STATUS.md)) •
Plany zamknięte: 27 (ostatni SLOWNIK_RZEMIOSLA, 2026-12-28) • Aktywny: LEKKA_INSTALACJA • W toku obok: USPRAWNIENIA_PANELU • Wstrzymany:
PANEL_CODEX • Ostatnia rotacja 2026-12-24 (dziennik i lekcje) •
Adaptery: 3 • Komendy: 16 • Hooki Claude Code: 15 • Testy (2026-12-24, po poprawce pasków): 4139 bez
strony i filmu, 0 porażek • Projekty z markerem RelAI na tej maszynie: 15 (status
`relai-scope` 2026-10-28) • Modele, na których zmierzono proces: Fable, Opus, Sonnet, Haiku,
Composer/auto, Grok 4.6.
