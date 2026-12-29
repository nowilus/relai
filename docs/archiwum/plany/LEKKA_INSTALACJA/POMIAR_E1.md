# POMIAR E1 — przejście instalacji ze źródła `"./"` na `"./plugin"`

Plan: [PLAN.html](PLAN.html) · Etap E1 · 2026-12-28 · RelAI (Opus 5.6) + Lukasz

**Werdykt etapu: PRZECHODZI** — istniejąca instalacja 4.2.1 ze źródła `"./"` po zwykłym `plugin update` ładuje
w świeżej sesji wersję z podkatalogu `plugin/`, z kompletem komend, skilli, agentów i hooków, a cache waży 5,7 MB zamiast 118,5 MB.

## Jak mierzono

- Marketplace próbny `relai-pomiar`: repozytorium git z dwoma commitami. **A** (`e1d01a7`) to drzewo tagu `v4.2.1`
  ze źródłem `"./"`; **B** (`9a4f081`) to samo drzewo z warstwą wykonawczą w `plugin/`, źródłem `"./plugin"` i wersją 4.2.99.
  Commit B: 585 przeniesień, dwa nowe pliki (`plugin/LICENSE`, `plugin/README.md`), zmieniony `marketplace.json`.
- `plugin validate` na `plugin/`: kod 0, „Validation passed”.
- Marketplace podany przez HTTP z `127.0.0.1` (`git http-backend`), więc Claude Code robił klon i jego odświeżenie jak z GitHuba.
  Adresu `file://` CLI nie przyjmuje.
- Claude Code 2.1.358 (binarka aplikacji), zakres `local`, projekty próbne z `"relai@relai": false`.
- Każdy odczyt to świeża sesja `claude -p` (`claude-haiku-5-5`) wykonująca jedno polecenie `cd docs`. Ścieżka, komendy,
  skille i agenci pochodzą z `init`, ślady hooków z transkryptu na dysku.

## Macierz

| Odczyt | 0: bez próbnego pluginu | A: instalacja 4.2.1 | B0: po `marketplace update`, przed `plugin update` | B: po `plugin update` | C: świeża instalacja z B | Werdykt |
|---|---|---|---|---|---|---|
| Ścieżka z `init` | brak | `…/relai-pomiar/relai/4.2.1` | `…/relai-pomiar/relai/4.2.1` | `…/relai-pomiar/relai/4.2.99` | `…/relai-pomiar/relai/4.2.99` | przechodzi |
| Komendy `relai-*` | 0 | 16 | 16 | 16 | 16 | przechodzi |
| Skille RelAI | 0 | 4 | 4 | 4 | 4 | przechodzi |
| Agenci RelAI | 0 | 4 | 4 | 4 | 4 | przechodzi |
| Hook startu (`[RelAI session-context]`) | nie | tak | tak | tak, zgłasza „projektu (4.2.1) rozni sie od wersji pluginu (4.2.99)” | tak, to samo zdanie | przechodzi |
| Hook drugi (`bash-guard` na `cd docs`) | nie | tak | tak | tak | tak | przechodzi |
| Skill `craft-anchors` w projekcie | nie | pojawił się | był | był | pojawił się | przechodzi |
| Pliki w cache | — | 2203 | 2203 | 587 | 587 | przechodzi |
| Waga cache | — | 118,5 MB | 118,5 MB | 5,7 MB | 5,7 MB | przechodzi (próg 10 MB) |
| `docs/` i `site/` w cache | — | są | są | brak | brak | przechodzi |

- **0 i B0 to kontrole instrumentu.** Odczyt 0 pokazuje, że czytnik umie zwrócić zera. B0 pokazuje starą wersję, choć
  marketplace jest już na B, więc nieudane przejście byłoby widoczne.
- **Stan przejściowy jest bezpieczny:** między odświeżeniem marketplace a `plugin update` stara instalacja działa dalej z własnego cache.
- **Wpis instalacji** po `plugin update` ma `installPath` 4.2.99, commit `9a4f081` i `relativeSource: "./plugin"` (przedtem `"./"`).

## Ryzyko R5: pliki spoza `plugin/`

Hook RelAI przy brakującym pliku milknie, więc sama sesja nie wystarcza jako dowód. Wszystkie 15 skryptów z `hooks.json`
uruchomiono z cache 4.2.1 i 4.2.99 na tych samych danych (29 uruchomień):

- 28 par dało identyczne wyjście, kod i stderr; jedna (hook startu) różni się tylko linią o wersji 4.2.99;
- kontrola pozytywna, czyli kopia bez `core/`: 20 z 29 uruchomień daje inny wynik, więc porównanie wykrywa brak rdzenia;
- niepuste wyjście miało 7 z 29 uruchomień. Pozostałe gałęzie hooków nie były wywołane.

## Czego ten pomiar nie mówi

- Komendy zostały wczytane, ale nie wykonane. Pełne sprawdzenie ścieżek czytanych w czasie działania należy do walidatora w E3.
- Niewydane zmiany z `main` (hook startu w osobnym procesie) nie były mierzone; E3 sprawdza hook startu ponownie (Aneks B).
- Mierzony był zakres `local`. Zakres `user` na prawdziwej instalacji sprawdza E5.
- Aplikacja desktopowa ma własną pamięć pluginów do restartu (P-005); pomiar szedł przez świeże sesje CLI.
- Codex i Cursor: E4.

## Uwaga dla E3

`plugin validate` pokazuje dodatkowe zalecenie katalogu pluginów: README w `plugin/` ma mieć co najmniej 40 słów. Nie wpływa to na wynik walidacji.

## Przywrócenie

Wszystko po zgodzie Łukasza („Tak” na każdy krok), 2026-12-28.

| Co powstało | Co się z tym stało |
|---|---|
| Dwie instalacje `relai@relai-pomiar` (zakres `local`) | odinstalowane przez CLI |
| Marketplace `relai-pomiar` i jego klon (195 MB) | usunięte przez CLI; `marketplace list` go nie pokazuje |
| Cache `~/.claude/plugins/cache/relai-pomiar/` (125 MB) | CLI go zostawia po odinstalowaniu; skasowany ręcznie |
| Dwa foldery transkryptów `…-relai-pomiar-g1-projekt*` w `~/.claude/projects/` | skasowane |
| `relai-pomiar-g1-marketplace`, `-projekt`, `-projekt-c`, `-serwer` i `-bez-core` w `os.tmpdir()` | skasowane |
| Wzmianka w `~/.claude.json` (`declinedPlugins`) i w `skill-text-index.json` | zostają: plikami zarządza Claude Code, wzmianki niczego nie włączają |

Stan po sprzątaniu: 25 wpisów `relai@relai` i cały `installed_plugins.json` mają tę samą treść co przed pomiarem (68 603 znaki po obu stronach;
kontrola pozytywna z podmienioną wersją wykryta). Lista marketplace i `enabledPlugins` w ustawieniach użytkownika też są identyczne.
Bajt w bajt plik się różni: CLI przepisało kolejność pól we wpisach jednego worktree (`ecstatic-pascal-7e5416`), bez zmiany wartości.
