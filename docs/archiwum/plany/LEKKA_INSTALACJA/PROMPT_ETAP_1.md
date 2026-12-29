# PROMPT_ETAP_1 — Pomiar przejścia instalacji z korzenia na podkatalog `plugin/` (bramka)

Plan: LEKKA_INSTALACJA • Etap: **E1 z E5** • Wygenerowano: 2026-12-03, przepisany 2026-12-28 na bazę 4.2.1 (Aneks B; autor: Opus 5.6) • Wykonawca: **Opus 5.6 w Claude Code** (D-85, świeże sesje) — `/effort high`

> **Kontrola modelu:** ten etap wymaga modelu klasy **strong**; w tym narzędziu: **Opus 5.6** (lista
> modeli z dnia `2026-12-21`). Zanim cokolwiek zapiszesz, sprawdź klasę modelu tej sesji na liście
> `.claude/relai/MODELE-claude-code.md` (kolejność klas: `cheap` < `balanced` < `strong`). Model
> słabszej klasy → zatrzymaj się przed pierwszym zapisem i poproś użytkownika o przełączenie; ta sama
> albo wyższa klasa → pracuj i powiedz o różnicy jednym zdaniem; modelu nie ma na liście → napisz
> jego nazwę, wymaganą klasę i datę listy, bez blokady — decyzja należy do użytkownika. Zalecany
> poziom `/effort`: `high` (etap jest pomiarem cudzego mechanizmu — instrument łatwo zbudować tak,
> że przejdzie bez względu na wynik).

## Co przeczytać na start (w tej kolejności, nic więcej)

| Plik | Po co |
|---|---|
| wyjście `node .claude/relai/tools/start-digest.js` | rytuał startu: stan, ryzyka, indeks „Zasad aktywnych” |
| `docs/plany/LEKKA_INSTALACJA/STATUS.md` | tabela etapów; E1 jest bramką planu |
| `docs/plany/LEKKA_INSTALACJA/PLAN.html` | sekcje 2 (cel 2 i jego kryterium), 5 (co się przenosi, co zostaje), 6 (wiersz E1), 7 (R1, R5, R8), 8 (przypadki brzegowe) oraz **Aneksy A i B** w sekcji 10; gdzie się różnią, obowiązuje B: baza 4.2.1, jej waga i liczba plików. Plik ma osadzone fonty w liniach 8–13 — czytasz zakresami od linii 250 |
| `docs/archiwum/plany/OPTYMALIZACJA_PO_AUDYCIE/POMIARY.md` | sekcja „G1 — warianty dystrybucji”: co już zmierzono (431 plików, 4,8 MiB) i czego nie |
| `docs/archiwum/plany/OPTYMALIZACJA_PO_AUDYCIE/PROMPT_ETAP_2.md` | linie 30–45 i 130–195: jak wtedy zbudowano marketplace `relai-pomiar` w `os.tmpdir()` i jak go posprzątano |
| `docs/LEKCJE.md` | wyłącznie pełne brzmienie zasad 3, 4, 5, 10 i 13 |
| `docs/PULAPKI.md` | P-005, P-010, P-011, P-024, P-058, P-062 — restart, `skills/` w korzeniu, pole `agents`, binarka aplikacji, `enabledPlugins` lokalnie, `update` bez `--scope` |
| `.claude-plugin/marketplace.json`, `.claude-plugin/plugin.json`, `adapters/claude-code/hooks/hooks.json` | źródło `"./"`, ścieżki skilli, komend, hooków i agentów, które w układzie B muszą działać z `plugin/` |
| `adapters/claude-code/hooks/session-context.js` | linie 35–75, 95–140 i 220–232 (numery z tagu `v4.2.1`): korzeń pluginu liczony trzy poziomy w górę, odczyty `core/`, `.claude-plugin/plugin.json`, `core/process/test-scope.js`, `core/process/craft-vocabulary.js` i `SKILL.md` |

Pliki duże czytasz zakresami poniżej 100 linii. Polecenia Bash bez gołego `cd` (podpowłoka albo
ścieżka w argumencie); skrypt z wyrażeniem regularnym albo ścieżką Windows — wyłącznie Write
(L-0116, L-0198); `/tmp` nie istnieje dla Node na Windows — `os.tmpdir()` albo katalog roboczy
(L-0309). Binarka CLI: `$CLAUDE_CODE_EXECPATH`, nie `claude` z PATH (P-024).

## Decyzje już podjęte — nie otwierasz ich ponownie

- Wariant **B**: warstwa wykonawcza w podkatalogu `plugin/`, `marketplace.json` zostaje
  w korzeniu repo (plan, sekcja 4; D-03); wybór Łukasza 2026-12-03.
- **Baza pomiaru: tag `v4.2.1`, commit `eef1f42`** (Aneks B). Późniejsze wydanie nie zmienia bazy bez
  nowego aneksu.
- Do `plugin/` idą: `adapters/`, `core/`, `hooks/`, `.codex-plugin/`, `.claude-plugin/plugin.json`,
  kopia `LICENSE` i krótki `README.md` (plan, sekcja 5). Mody i `docs/`, `site/` zostają.
- E1 jest **bramką**: wynik „nie przechodzi” zatrzymuje plan — nie obchodzisz go i nie zaczynasz
  przenosin; decyzję (aneks albo powrót do wariantu C) podejmuje Łukasz.
- Prawdziwa instalacja Łukasza (`relai@relai` w zakresie `user` i lokalnych) zostaje
  **nietknięta**; pomiar idzie na marketplace o innej nazwie (`relai-pomiar`) i w projekcie
  próbnym w `os.tmpdir()`.
- Każda zmiana w `~/.claude/…` (dodanie i usunięcie marketplace `relai-pomiar`, instalacja,
  aktualizacja, odinstalowanie) — krok ⚑ po osobnym „tak” Łukasza.
- **Granica:** repozytorium RelAI w tym etapie się **nie zmienia** poza `POMIAR_E1.md`, `STATUS.md`
  i dokumentami rytuału. Przenosiny to E3, porządek we wpisach instalacji E2, Codex i Cursor E4 — nie zaczynasz
  ich i nie przygotowujesz „na zapas”.

## Stan wyjściowy (co realnie zastajesz)

RelAI 4.2.1 wydany 2026-12-28 (tag `v4.2.1`, commit `eef1f42`); na `main` po nim niewydane zmiany: szybszy
hook startu i szybsze testy. Pomiar idzie na drzewie tagu, nie na `main`. Claude Code aplikacji: 2.1.358,
w PATH 2.1.355 (odczyt 2026-12-28). `relai@relai` 4.2.1 jest zainstalowany w zakresie `user` i lokalnie
w tym repo (P-062). Wpisów `relai@relai` jest 25, z tego 11 prowadzi do nieistniejących folderów: E1 ich
nie rusza, to zakres E2.

```
.claude-plugin/marketplace.json   # plugin "relai": "source": "./" — mody: "./panel", "./browser"…
.claude-plugin/plugin.json        # skills/commands/hooks/agents: ścieżki ./adapters/claude-code/…
.codex-plugin/plugin.json         # Codex: skills ./adapters/codex/skills/
.agents/plugins/marketplace.json  # Codex: {"source":"local","path":"./"}
adapters/claude-code/hooks/       # hooks.json: ${CLAUDE_PLUGIN_ROOT}/adapters/claude-code/hooks/*.js
adapters/claude-code/hooks/session-context.js  # PLUGIN_ROOT = trzy poziomy w górę; czyta core/ i .claude-plugin/plugin.json
core/                             # rdzeń procesu, szablony, narzędzia (3,8 MB, 355 plików)
hooks/hooks.json                  # hooki Codeksa
~/.claude/plugins/cache/relai/relai/4.2.1/    # 118,5 MB, 2207 plików (FAKT 2026-12-28)
```

Warstwa wykonawcza do przeniesienia ma na tym drzewie 587 plików i 5,6 MB (FAKT 2026-12-28,
`git ls-tree -r -l v4.2.1`).

**Czego jeszcze nie ma (zakres tego etapu):** pomiaru, czy istniejąca instalacja ze źródła `"./"`
przechodzi `plugin update` na źródło `"./plugin"` i czy świeża sesja ładuje wtedy hooki, skille,
komendy i agentów z nowego katalogu; pomiaru wagi instalacji w układzie B na drzewie 4.2.1.

**Zasady do doczytania z `docs/LEKCJE.md` (pełne brzmienie):** 3, 4, 5, 10, 13.
**Ryzyka etapu:** R1 (przejście aktualizacji), R5 (plik spoza `plugin/` czytany w czasie
działania), R8 (dogfooding) — sekcja 7 planu.

## Zakres etapu

> **Katalog roboczy tego etapu: `.claude/relai/work/LEKKA_INSTALACJA/E1/`.** Wszystko tymczasowe —
> skrypty budujące układ B, wyjścia `claude -p`, listy plików cache — powstaje tam. Artefakt, który
> z natury musi leżeć **poza** projektem (marketplace próbny i projekt próbny w `os.tmpdir()`,
> cache `relai-pomiar` w `~/.claude/plugins/`), wpisujesz do wpisu dziennika **z nazwy**, a nazwy
> katalogów w `os.tmpdir()` zaczynasz od `relai-pomiar-g1-`.

1. **`.claude/relai/work/LEKKA_INSTALACJA/E1/zbuduj-pomiar.cjs`** (Write) — buduje w `os.tmpdir()`
   repozytorium git marketplace `relai-pomiar` w dwóch commitach:
   - **commit A** — drzewo tagu `v4.2.1` bez zmian (źródło `"./"`), nazwa marketplace
     `relai-pomiar`, plugin `relai` w wersji `4.2.1`;
   - **commit B** — to samo drzewo w układzie wariantu B: `git mv` warstwy wykonawczej do
     `plugin/` (lista z decyzji wyżej), `plugin.json` w `plugin/.claude-plugin/`, w
     `marketplace.json` źródło `"./plugin"`, wersja `4.2.99` (sztuczna, tylko do wykrycia
     aktualizacji) w obu manifestach; mody usunięte z marketplace próbnego (nie są mierzone).
   Skrypt niczego nie zmienia w repozytorium RelAI i drukuje ścieżki oraz hash obu commitów.
2. **Projekt próbny** `relai-pomiar-g1-projekt` w `os.tmpdir()` — `git init`, minimalny
   `docs/USTAWIENIA.md` z linią `Wersja RelAI: 4.2.1`, `.claude/settings.local.json` z
   `"relai@relai": false` i `"relai@relai-pomiar": true` (P-058), żeby sesja nie ładowała dwóch
   pluginów `relai` naraz.
3. **Przebieg pomiaru** (każdy krok w `~/.claude` jako ⚑ po „tak”): marketplace na commicie A →
   `plugin marketplace add` → `plugin install relai@relai-pomiar --scope local` z projektu
   próbnego → odczyt A → przestawienie marketplace na commit B → `plugin marketplace update
   relai-pomiar` → `plugin update relai@relai-pomiar --scope local` → odczyt B. Dodatkowo: świeża
   instalacja wprost z commitu B (bez przejścia) w drugim projekcie próbnym — odczyt C.
4. **Odczyt w każdym punkcie A/B/C** — świeża sesja `claude -p` binarką aplikacji
   (`--output-format stream-json --verbose`, w projekcie próbnym): ścieżka pluginu i model z `init`,
   liczba komend `relai-*` (16), agentów RelAI (4), skilli `relai:*` (4 katalogi w
   `adapters/claude-code/skills/`); skill `craft-anchors` w projekcie próbnym (globalny wiersz „Słownik
   rzemiosła: włączony” każe hookowi startu skopiować go z `core/optional-skills/`): nie wliczasz go do
   czterech, a jego pojawienie się w świeżym projekcie z odczytu C dowodzi, że katalog działa z `plugin/`;
   wynik hooka `SessionStart` (`[RelAI session-context]`
   w kontekście — dowód, że hook doczytał `core/` i `plugin.json`); hook
   `UserPromptSubmit`/`PreToolUse` przynajmniej jeden (np. `bash-guard` na poleceniu z gołym
   `cd`); waga i liczba plików katalogu cache (`du`, liczba plików) oraz brak `docs/` i `site/`
   w cache B/C. Kontrola negatywna: odczyt „wersja z cache 4.2.1” w punkcie B oznacza, że
   przejście **nie** zadziałało — instrument musi umieć to pokazać (zasada 5).
5. **`docs/plany/LEKKA_INSTALACJA/POMIAR_E1.md`** — macierz: punkt (A, B, C) × odczyt (ścieżka
   z `init`, komendy, agenci, skille, hook startu, hook drugi, waga, pliki, `docs/` w cache);
   każdy wiersz z wynikiem, dowodem (fragment wyjścia, liczba) i werdyktem; **werdykt etapu**:
   PRZECHODZI / NIE PRZECHODZI z jednym zdaniem dlaczego; tabela przywrócenia (co dodano
   w `~/.claude`, co usunięto, stan po sprzątaniu).
6. **Sprzątanie** (⚑ po „tak”): `plugin uninstall relai@relai-pomiar` w obu projektach próbnych,
   `plugin marketplace remove relai-pomiar`, katalogi `relai-pomiar-g1-*` w `os.tmpdir()`;
   dowód, że `relai@relai` u Łukasza jest w tym samym stanie co przed pomiarem (wpisy
   `installed_plugins.json` dla `relai@relai` przed i po identyczne).

## Weryfikacja (wszystkie punkty muszą przejść)

Każdy punkt Weryfikacji, który przeszedł, odhaczasz w `PROMPT_ETAP_1.md` (`- [ ]` → `- [x]`)
zaraz po jego sprawdzeniu, nie na końcu etapu; punkt, który nie przeszedł, zostaje pusty.

- [x] Model sesji ma klasę `strong` albo wyższą (bramka z nagłówka); `git status --short` przed pracą
      pokazuje tylko `.claude/launch.json` (inaczej — zatrzymaj się i zapytaj).
- [x] Wpisy `relai@relai` w `~/.claude/plugins/installed_plugins.json` zapisane do katalogu
      roboczego **przed** pierwszym krokiem ⚑ (materiał do dowodu negatywnego na końcu).
- [x] `zbuduj-pomiar.cjs` tworzy marketplace z dwoma commitami; `git -C <marketplace> show
      --stat` commitu B pokazuje przeniesienia do `plugin/` i zmianę źródła na `"./plugin"`;
      `$CLAUDE_CODE_EXECPATH plugin validate <marketplace>/plugin` → „Validation passed”.
- [x] Odczyt A: ścieżka z `init` wskazuje `…/cache/relai-pomiar/relai/4.2.1`, hook startu
      zadziałał, 16 komend, 4 agentów.
- [x] Odczyt B (po `plugin update`): ścieżka z `init` wskazuje `…/relai-pomiar/relai/4.2.99`,
      hook startu i drugi hook zadziałały, 16 komend, 4 agentów, skille obecne; cache bez `docs/`
      i `site/`, waga poniżej 10 MB (w pomiarze z 2026-11-10 było 4,8 MB; na 4.2.1 spodziewane ok. 6 MB).
- [x] Odczyt C (świeża instalacja z B): te same liczby co w B; w projekcie próbnym jest skill `craft-anchors`.
- [x] `POMIAR_E1.md` ma każdy wiersz z wynikiem, dowodem i werdyktem oraz werdykt etapu.
      **NIE PRZECHODZI → zatrzymanie: wpis w dzienniku, pytanie do Łukasza (aneks albo
      wariant C), E2 nie dostaje statusu GOTOWY DO STARTU.**
- [x] Dowód negatywny: repozytorium RelAI zmienione wyłącznie w `docs/plany/LEKKA_INSTALACJA/`
      i dokumentach rytuału (`git status --short`); wpisy `relai@relai` w
      `installed_plugins.json` po sprzątaniu identyczne z zapisem sprzed pomiaru; `relai-pomiar`
      nie występuje w `plugin marketplace list` ani w `~/.claude/plugins/cache/`.
- [x] Wpis w `docs/DZIENNIK.md` na końcu sekcji „Wpisy”, z podpisem i cytatami każdego „tak”
      do kroków ⚑.
- [x] Katalog roboczy `.claude/relai/work/LEKKA_INSTALACJA/E1/` przejrzany raportem
      (`node .claude/relai/tools/clean-work.js raport`; katalog otwartego etapu raport pomija —
      wtedy `find`/`du`) i skasowany po „tak”; liczby przed i po we wpisie. Artefakty spoza
      katalogu: `relai-pomiar-g1-*` w `os.tmpdir()`, cache `~/.claude/plugins/cache/relai-pomiar/`
      i klon marketplace `relai-pomiar` — wypisane z nazwy z tym, co się z nimi stało.

Najtwardszy jest odczyt B: to on rozstrzyga ryzyko R1. Wynik niejednoznaczny (np. sesja ładuje
nową wersję, ale bez hooków) to NIE PRZECHODZI, nie „prawie”.

## Na koniec (rytuał obowiązkowy — bez niego etap nie jest ukończony)

1. `docs/plany/LEKKA_INSTALACJA/STATUS.md`: E1 → `ZREALIZOWANY <data>` (tylko przy werdykcie
   PRZECHODZI), E2 → `GOTOWY DO STARTU`, linia w dzienniku wdrożenia; link do `PROMPT_ETAP_2.md`
   w kolumnie `Prompt` po kroku 5. Werdykt NIE PRZECHODZI → E1 zostaje `W TOKU` z linią, co
   zmierzono, i pytaniem do Łukasza.
1a. Katalog roboczy `.claude/relai/work/LEKKA_INSTALACJA/E1/` — raport, „tak”, kasowanie; liczby
   przed i po do wpisu z kroku 2, artefakty `relai-pomiar-*` z nazwy.
2. `docs/DZIENNIK.md`: wpis wg szablonu (Zrobione / Zweryfikowane — jak dokładnie / Świadomie
   odłożone / Do zrobienia przez człowieka), podpis `Autor: RelAI (Opus 5.6) + Lukasz`; przegląd
   ryzyk (R1 to ryzyko I1 w tabeli ryzyk dziennika — poziom po pomiarze); lekcje z etapu do
   `docs/LEKCJE.md`, nowa pułapka mechanizmu pluginów do `docs/PULAPKI.md` wg `SPEC_PULAPKI.md`.
3. Bramki manualne: pozycje „Do zrobienia przez człowieka” z wpisu → sekcja „Bramki manualne”
   `STATUS.md`, status `OTWARTA`.
4. `docs/STATE.md` — stan planu LEKKA_INSTALACJA po E1 (werdykt pomiaru).
5. **Wygeneruj `PROMPT_ETAP_2.md`** (porządek we wpisach instalacji) w tym folderze, ze specyfikacji
   `.claude/relai/templates/SPEC_PROMPT_ETAPU.md`: na bazie `PLAN.html` sekcje 5 (pkt 5), 6
   (wiersz E2), 7 (R4), 8 i Aneks B (zakres E2, nowe kryterium i R4 stamtąd mają pierwszeństwo), realnego stanu po E1 i lekcji z E1.
6. Commit — propozycja, conventional po angielsku.
