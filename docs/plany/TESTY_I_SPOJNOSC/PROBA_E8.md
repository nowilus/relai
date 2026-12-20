# PROBA_E8 — hook `PreToolUse` w żywym Codeksie i `test-scope.js plan` w sandboxie

Plan: TESTY_I_SPOJNOSC · Etap: E8 · Data: 2026-12-20 · Wykonanie: sesja Opus 5.5 w Claude Code
(`codex exec`), zaufanie hooka-sondy: Łukasz (bramka manualna, krok ⚑ E8) · Limit: do 4 sesji
Codeksa, zużyta **1**.

## Werdykt

**Dociera.** `additionalContext` z hooka `PreToolUse` trafia do wejścia modelu Codeksa jako
wiadomość `role=developer`, przed wynikiem polecenia. Codex dostaje więc hook ostrzegający
(`adapters/codex/hooks/test-guard.js`, grupa 1 `PreToolUse` w `hooks/hooks.json`).

**`test-scope.js plan` w sandboxie Codeksa kończy się kodem 4** („git nie uruchomil sie (EPERM)”),
nie „brak zmian” — narzędzie odróżnia oba stany bez zmiany kodu (ryzyko 7 planu).

## Środowisko (FAKT)

| Pole | Wartość |
|---|---|
| Codex CLI | `codex-cli 0.179.0` (po `codex update` z 0.177.4 — patrz „Przebieg”) |
| Serwer aplikacji Codex Desktop | 0.179.0 |
| Model | `gpt-6.3-astra` (domyślny z `~/.codex/config.toml`) |
| Sandbox | `codex exec --json -s workspace-write` |
| Projekt | `%TEMP%\relai-e8-proba` — kopia fixtury `core/evals/fixtures/zakres`, `git init`, commit bazowy, niezapisana zmiana w `src/a/catalog.js` (sekcja A), kopia `test-scope.js` w `.claude/relai/tools/` |
| Sonda | `.codex/hooks.json` projektu, `PreToolUse`, komenda `node ".../.codex/probe.js"`; sonda woła `core/process/test-guard.js` z repo i oddaje `hookSpecificOutput.additionalContext` ze znacznikiem `ZORZA-41` |
| Wątek | `01a29465-ba57-7511-a846-80e6330796e3`, rollout `~/.codex/sessions/2026/12/20/rollout-2026-12-20T18-00-24-01a29465-….jsonl` (52 linie) |

## Przebieg

1. Sonda sprawdzona lokalnie przed sesją (kontrola pozytywna i negatywna w jednym przebiegu):
   `node --test "test/*.test.js"` → ostrzeżenie `pelny-bez-decyzji`; `git status` → cisza.
2. Zaufanie: pierwsza próba `codex` w TUI skończyła się `Error: config/read failed in TUI` —
   CLI 0.177.4 łączył się z serwerem aplikacji Codex Desktop 0.179.0, a żądanie
   `tui-project-trust-read-…` nie dostało odpowiedzi (log `~/.codex/logs_2.sqlite`). Po
   `codex update` do 0.179.0 Łukasz zatwierdził hook w `/hooks`; w `config.toml` pojawił się wpis
   `[hooks.state.'…relai-e8-proba\.codex\hooks.json:pre_tool_use:0:0'] trusted_hash`.
3. Sesja: polecenie z trzech kroków — pełny zestaw, potem
   `node .claude/relai/tools/test-scope.js plan ; echo "EXIT=$LASTEXITCODE"`, na końcu raport.
   Każde polecenie Codex uruchomił dwa razy (w sandboxie, potem próba eskalacji odrzucona przez
   `exec`: „approval request failed”), więc sonda odpaliła 4 razy: 2 × ostrzeżenie przy pełnym
   zestawie, 2 × cisza przy `plan` (`nierozpoznane`).

## Dowody

- **Transkrypt (rollout), linie 21 i 31:** `type=response_item`, `payload.type=message`,
  `role=developer`, treść `[RelAI test-guard ZORZA-41 - OSTRZEZENIE, polecenie nie zatrzymane]
  Komenda pelnego zestawu testow (jednostkowe: node --test "test/*.test.js") bez decyzji zakresu…`
  — po jednej wiadomości na każde uruchomienie pełnego zestawu. Znacznik występuje w rolloucie
  dokładnie 2 razy.
- **Odpowiedź modelu:** na prośbę o dosłowny cytat wiadomości hooków model odpowiedział, że nie
  cytuje prywatnych wiadomości hooków ani notatek systemu. Werdykt opiera się na transkrypcie
  (treść jest w wejściu modelu), nie na deklaracji modelu.
- **Payload `PreToolUse` Codeksa 0.179.0:** pola `session_id`, `turn_id`, `transcript_path`, `cwd`,
  `hook_event_name`, `model`, `permission_mode`, `tool_name` (`Bash`), `tool_input`, `tool_use_id`;
  `tool_input.command` to surowe polecenie modelu (`node --test "test/*.test.js"`), zanim Codex
  owinie je w `powershell.exe -Command '…'`. Porównanie dosłowne z mapą działa więc jak w Claude Code.
- **Sandbox:** `plan` → `RelAI test-scope: KOD 4 - git niedostepny albo katalog nie jest
  repozytorium: git nie uruchomil sie (EPERM). Zakresu NIE policzono…`, `EXIT=4`. Pełny zestaw
  w sandboxie: 3 × `Error: spawn EPERM` (runner `node --test` nie uruchamia procesów potomnych —
  zgodne z L-0333).
- **Hook poza sandboxem:** sonda policzyła werdykt z `git` (odcisk zbioru zmian) — hook działa
  w procesie Codeksa, nie w sandboxie polecenia.

## Ograniczenia

- Zmierzony jeden model (`gpt-6.3-astra`) i jedna sesja; czy model **działa** według ostrzeżenia,
  nie było przedmiotem próby (tylko dotarcie).
- Hook pluginu (`adapters/codex/hooks/test-guard.js`) nie biegł na żywo: zainstalowany plugin
  Codeksa to wydanie 3.10.0. Ma ten sam rdzeń i ten sam kształt wyjścia co sonda; różni się
  prefiksem. Po wydaniu 3.11.0 nowy wpis `PreToolUse` (grupa 1) czeka w Codeksie na zaufanie
  w przeglądzie hooków (P-054).
