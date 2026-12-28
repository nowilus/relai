# TESTY — RelAI

Stan na: 2026-12-28

Repozytorium ma cztery stosy testów: `node:test` dla rdzenia, adapterów, strony, filmu i skilla
security-audit (komendy z korzenia repozytorium, Node 24), `claude plugin test` dla dziewięciu
modów (binarką aplikacji `"$CLAUDE_CODE_EXECPATH"` — `claude` z PATH bywa starszy i nie ładuje
części plików, P-024) oraz testy filmu wymagające `node_modules` w `docs/zasoby/film/zrodla/` i katalogu roboczego
filmu (`npm --prefix`; z korzenia pada test ścieżki `npx remotion ffmpeg`). Mody z testami
`node:test` obok `.ts` (`cache-keeper`, `research`) mają drugą sekcję, bo `plugin test`
uruchamia tylko pliki `.ts`/`.tsx`.
Źródła sekcji to **wszystkie pliki, które jej testy czytają** (także spoza własnego katalogu —
odczyt zależności testów z 2026-12-18); dlatego jeden plik bywa w kilku sekcjach. Test, który
kopiuje całe drzewo robocze, ma własną sekcję zależną od wszystkich pozostałych. Specyfikacja:
`core/templates/SPEC_TESTY.md`; narzędzie: `node .claude/relai/tools/test-scope.js plan`.

**Praca nad modem:** `plugin test` nie ma filtra plików, więc w trakcie zmiany uruchamiasz wybrane pliki:
`node core/tools/mod-test.js panel clicks documents` (kopia modu bez pozostałych testów, ok. 17 s zamiast ok. 90 s).
Zakres z `test-scope.js plan` i zamknięcie etapu nadal wymagają pełnej komendy z tabeli; wyniku `mod-test.js` nie zapisujesz przez `record`.

**Długi plik testów wyznacza czas całego zestawu**, bo pliki idą równolegle, a testy w pliku po kolei. Plik, który trwa
tyle co reszta zestawu, dzielisz; ekrany panelu po angielsku i podłożone defekty wydania dzielą się same po numerze pozycji.

## Komendy

| Rodzaj | Komenda pełna | Komenda zakresowa | Dotyczy |
|---|---|---|---|
| jednostkowe | `node --test "core/process/tests/*.test.*"` | `node --test {pliki}` | Rdzeń procesu |
| jednostkowe | `node --test "core/guardrails/tests/*.test.js"` | `node --test {pliki}` | Guardrails |
| jednostkowe | `node --test "core/panel/tests/*.test.*"` | `node --test {pliki}` | Panel rdzenia |
| jednostkowe | `node --test "adapters/codex/tests/*.test.js"` | `node --test {pliki}` | Adapter Codex |
| jednostkowe | `node --test adapters/codex/tests/validate-adapters.test.js` | `node --test {pliki}` | Spójność adapterów |
| jednostkowe | `node --test "adapters/cursor/tests/*.test.js"` | `node --test {pliki}` | Adapter Cursor |
| jednostkowe | `node --test --test-skip-pattern="through the CLI" --test-skip-pattern="^CLI rejects input above" --test-skip-pattern="^CLI rejects invalid UTF-8" --test-skip-pattern="^CLI rejects lone-surrogate" --test-skip-pattern="^CLI rejects Unicode format" --test-skip-pattern="^CLI rejects an oversized array" "adapters/*/skills/security-audit/*.test.cjs"` — pomija 7 testów CLI upstreamu na kopię: CLI wymaga `O_NOFOLLOW`, którego Node na Windows nie ma, a upstream pomija tylko część takich testów flagą `HAS_SAFE_INPUT_OPEN`; RelAI na Windows używa `RELAI-validate.cjs` (TESTY_I_SPOJNOSC E9, zmierzone 2026-12-20: 92 zaliczone, 0 niezaliczonych) | `node --test {pliki}` | Skill security-audit |
| jednostkowe | `node --test "site/**/*.test.mjs"` | `node --test {pliki}` | Strona |
| jednostkowe | `node --test cache-keeper/hooks/config-contract.test.mjs` | `node --test {pliki}` | Mod cache-keeper — kontrakt |
| jednostkowe | `"$CLAUDE_CODE_EXECPATH" plugin test panel` | — | Mod panel |
| jednostkowe | `"$CLAUDE_CODE_EXECPATH" plugin test progress` | — | Mod progress |
| jednostkowe | `"$CLAUDE_CODE_EXECPATH" plugin test cache-keeper` | — | Mod cache-keeper |
| jednostkowe | `"$CLAUDE_CODE_EXECPATH" plugin test mods` | — | Mod mods |
| jednostkowe | `"$CLAUDE_CODE_EXECPATH" plugin test browser` | — | Mod browser |
| jednostkowe | `"$CLAUDE_CODE_EXECPATH" plugin test input-router` | — | Mod input-router |
| jednostkowe | `"$CLAUDE_CODE_EXECPATH" plugin test model-router` | — | Mod model-router |
| jednostkowe | `"$CLAUDE_CODE_EXECPATH" plugin test effort` | — | Mod effort |
| jednostkowe | `"$CLAUDE_CODE_EXECPATH" plugin test research` | — | Mod research |
| jednostkowe | `node --test "research/hooks/*.test.mjs"` | `node --test {pliki}` | Mod research — node:test |
| jednostkowe | `node --test "core/evals/fixtures/zakres/test/*.test.js"` | `node --test {pliki}` | Fixtura stanowiska pomiaru |
| jednostkowe | `npm --prefix docs/zasoby/film/zrodla test` — okno filmu i fakty liczone od nowa w commicie kotwicy; wymaga `node_modules` filmu oraz rysunków, obrazów i muzyki spoza gita (`npm --prefix docs/zasoby/film/zrodla run przygotuj`) | — | Film |

**Wstrzymanie strony i filmu (D-97) jest zakończone:** strona wróciła do zwykłych testów 2026-12-28
(NOWY_WYGLAD E6), film tego samego dnia (E7). Zmiana panelu nie woła testów filmu, bo okno filmu
liczy się w commicie kotwicy; zgodność filmu z bieżącym produktem sprawdza raport wydania
(kontrole `film-*` i `strona-film`). Z bieżącego drzewa film czyta próbkę okna, słowa strony i próg
limitu; te pliki stoją w jego źródłach.

## Mapa sekcji

| Sekcja | Źródła | Testy jednostkowe | Testy e2e | Skrypty pomiaru | Zależy od |
|---|---|---|---|---|---|
| Rdzeń procesu | `core/process/**`, `docs/KOMENDY.md`, `core/optional-skills/**`, `core/tools/**`, `core/templates/**`, `core/prompt/**`, `core/humanize/**`, `core/evals/**`, `core/panel/session-title.mjs`, `core/guardrails/secret-scan.js`, `adapters/claude-code/hooks/**`, `adapters/claude-code/MODELE.md`, `adapters/claude-code/skills/**`, `adapters/claude-code/commands/**`, `adapters/claude-code/agents/**`, `adapters/codex/hooks/**`, `adapters/codex/skills/**`, `adapters/cursor/hooks/**`, `adapters/cursor/rules/**`, `CLAUDE.md`, `AGENTS.md`, `.claude-plugin/marketplace.json`, `cache-keeper/hooks/limit.ts`, `mods/hooks/entries.ts` | `core/process/tests/*.test.*` | — | — | — |
| Guardrails | `core/guardrails/**` | `core/guardrails/tests/*.test.js` | — | — | — |
| Panel rdzenia | `core/panel/**`, `core/process/craft-vocabulary.js`, `core/process/session-signals.js`, `core/process/humanize-mode.js`, `core/optional-skills/**`, `core/process/crew.js`, `core/guardrails/secret-scan.js`, `core/tools/secret-scan-esm.js`, `core/tools/sync-panel-core.js`, `core/templates/SPEC_KOMENDY.md`, `core/templates/HTML_PLAN/szablon.html`, `adapters/claude-code/commands/**`, `adapters/claude-code/MODELE.md`, `docs/**`, `CLAUDE.md`, `AGENTS.md`, `README.md`, `.claude-plugin/marketplace.json`, `*/README.md`, `panel/hooks/**`, `progress/hooks/**`, `cache-keeper/hooks/**`, `mods/hooks/**`, `browser/hooks/**`, `input-router/hooks/**`, `model-router/hooks/**`, `effort/hooks/**`, `research/hooks/**` | `core/panel/tests/*.test.*` | — | — | — |
| Adapter Codex | `adapters/codex/**`, `core/process/craft-vocabulary.js`, `core/process/humanize-mode.js`, `adapters/claude-code/skills/**`, `adapters/claude-code/commands/**`, `adapters/claude-code/agents/**`, `adapters/claude-code/hooks/lockfile-scan.js`, `adapters/cursor/**`, `core/process/bundled-skills.js`, `core/process/session-signals.js`, `core/process/rules-en.js`, `core/process/test-guard.js`, `core/guardrails/secret-scan.js`, `core/MANIFEST.json`, `core/templates/**`, `hooks/**`, `.codex-plugin/**`, `.agents/**` | `adapters/codex/tests/always-on-rules.test.js`, `adapters/codex/tests/generate-skills.test.js`, `adapters/codex/tests/install.test.js`, `adapters/codex/tests/lockfile-hook.test.js`, `adapters/codex/tests/secret-scanner.test.js`, `adapters/codex/tests/skill-parity.test.js` | — | — | — |
| Spójność adapterów | `core/tools/validate-adapters.js`, `core/tools/skill-metadata.js` | `adapters/codex/tests/validate-adapters.test.js` | — | — | Rdzeń procesu, Guardrails, Panel rdzenia, Adapter Codex, Adapter Cursor, Skill security-audit, Strona, Film, Mod panel, Mod progress, Mod cache-keeper, Mod cache-keeper — kontrakt, Mod mods, Mod browser, Mod input-router, Mod model-router, Mod effort, Mod research, Mod research — node:test, Metadane repozytorium |
| Adapter Cursor | `adapters/cursor/**`, `core/process/craft-vocabulary.js`, `core/process/humanize-mode.js`, `core/optional-skills/**`, `adapters/claude-code/commands/**`, `adapters/claude-code/agents/**`, `adapters/claude-code/skills/**`, `core/MANIFEST.json`, `core/templates/**`, `core/process/bundled-skills.js`, `core/process/session-signals.js` | `adapters/cursor/tests/*.test.js` | — | — | — |
| Skill security-audit | `adapters/claude-code/skills/security-audit/**`, `adapters/codex/skills/security-audit/**` | `adapters/*/skills/security-audit/*.test.cjs` | — | — | — |
| Strona | `site/**`, `core/panel/*.mjs`, `panel/hooks/plan-road.ts`, `docs/zasoby/branding/**`, `adapters/**`, `.claude-plugin/**`, `*/.claude-plugin/plugin.json`, `.github/workflows/strona.yml` | `site/**/*.test.mjs` | — | — | — |
| Film | `docs/zasoby/film/**`, `site/narzedzia/okno-dane.mjs`, `site/tresc/*.json`, `core/panel/limit-threshold.mjs` | `docs/zasoby/film/zrodla/testy/*.test.mjs` | — | — | — |
| Mod panel | `panel/**` | `panel/**/*.test.ts*` | — | — | — |
| Mod progress | `progress/**` | `progress/**/*.test.ts*` | — | — | — |
| Mod cache-keeper | `cache-keeper/**` | `cache-keeper/**/*.test.ts*` | — | — | — |
| Mod cache-keeper — kontrakt | `cache-keeper/.claude-plugin/**`, `cache-keeper/hooks/config*` | `cache-keeper/hooks/config-contract.test.mjs` | — | — | — |
| Mod mods | `mods/**` | `mods/**/*.test.ts*` | — | — | — |
| Mod browser | `browser/**` | `browser/**/*.test.ts*` | — | — | — |
| Mod input-router | `input-router/**` | `input-router/**/*.test.ts*` | — | — | — |
| Mod model-router | `model-router/**` | `model-router/**/*.test.ts*` | — | — | — |
| Mod effort | `effort/**` | `effort/**/*.test.ts*` | — | — | — |
| Mod research | `research/**` | `research/**/*.test.ts*` | — | — | — |
| Mod research — node:test | `research/**`, `.claude-plugin/marketplace.json` | `research/hooks/*.test.mjs` | — | — | — |
| Fixtura stanowiska pomiaru | `core/evals/fixtures/zakres/**` | `core/evals/fixtures/zakres/test/*.test.js` | — | — | — |
| Metadane repozytorium | `.claude/**`, `.claude-plugin/**`, `.gitignore`, `.worktreeinclude`, `.scrollcraft.json`, `LICENSE`, `.github/**` | — | — | — | — |

## Zawsze pełny zestaw

| Wzorzec | Rodzaj | Powód |
|---|---|---|
| `.github/workflows/testy.yml` | jednostkowe | konfiguracja przebiegu CI — zmienia, co i jak biegnie przy pushu |
| `.gitattributes` | jednostkowe | końce linii plików śledzonych — testy treści liczą bajty po normalizacji (zasada 11) |

## Luki

- ZAMKNIĘTA 2026-12-20 — `site/narzedzia/fakty.mjs` czyta listę katalogów `adapters/*`, więc nowy
  katalog adaptera zmienia fakty strony. Decyzja Łukasza (TESTY_I_SPOJNOSC E9, krok ⚑): `adapters/**`
  w źródłach „Strony”, choć zmiana każdego pliku adaptera uruchamia jej testy.
- LUKA 2026-12-18 — testy filmu liczą dane w `git worktree` commitu-kotwicy
  (`docs/zasoby/film/zrodla/src/dane/kotwica.json`), więc zależą od historii, nie tylko od drzewa
  roboczego; mapa widzi zmianę kotwicy (plik w `docs/zasoby/film/**`), nie zmianę commitu, na który
  wskazuje.
