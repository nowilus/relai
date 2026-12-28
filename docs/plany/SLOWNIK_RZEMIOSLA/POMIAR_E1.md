# POMIAR_E1 — czy kopia skilla położona w projekcie jest widoczna

Plan: [SLOWNIK_RZEMIOSLA](STATUS.md) · Etap E1 · Data: 2026-12-28 · Windows 11 · Model sesji pomiarowych: `claude-opus-5-6`, w Codeksie `gpt-6.2-sol`

**Bramka planu: przechodzi** — Claude Code widzi i wywołuje kopię w pierwszej turze, gdy hook startu odda `reloadSkills: true`, niezależnie od tego, czy `.claude/skills/` wcześniej istniało (6 z 6).

## Materiał i instrument

- Kopia: `craft-anchors-proba`, czyli osiem plików prywatnego skilla ze zmienioną nazwą i `.gitignore` z `*`.
- Projekty próbne: `%TEMP%/relai-slownik-e1-*`, każdy z własnym `git init`, poza repozytorium RelAI.
- Claude Code 2.1.355: `claude -p --setting-sources project,local --strict-mcp-config --plugin-dir <próbny plugin>`, prompt przez stdin. Ustawienia, pluginy i prywatna kopia użytkownika nie były ładowane.
  Prompt: „Wygeneruj mi obraz starego latarnika, który naprawia lampę.”
- „Na liście” znaczy: nazwa jest w zdarzeniu `init` i w załączniku `skill_listing` transkryptu, czyli w tym, co dostał model. „Wywołany” znaczy: narzędzie Skill odpowiedziało `Launching skill: craft-anchors-proba`.
- Codex 0.179.0: `codex debug prompt-input`, prawdziwe `codex exec` oraz zapis żądania do modelu. Ten ostatni używa osobnego `CODEX_HOME` bez danych logowania, jednego własnego hooka i lokalnego serwera zamiast dostawcy.

## Claude Code

| Wariant | Przebiegi | Na liście w pierwszej turze | Wywołany |
|---|---|---|---|
| Kontrola pozytywna: kopia przed startem | 1 | 1 z 1 | 1 z 1 |
| Kontrola negatywna: bez kopii | 1 | 0 z 1 | 0 z 1 |
| Hook, `.claude/skills/` istnieje, bez `reloadSkills` | 3 | 0 z 3 | 0 z 3 |
| Hook, `.claude/skills/` istnieje, z `reloadSkills` | 3 | 3 z 3 | 3 z 3 |
| Hook, `.claude/skills/` nie istnieje, bez `reloadSkills` | 3 | 0 z 3 | 0 z 3 |
| Hook, `.claude/skills/` nie istnieje, z `reloadSkills` | 3 | 3 z 3 | 3 z 3 |

W każdym przebiegu z hookiem log hooka potwierdził, że plik powstał, więc zera są skutkiem braku przeładowania, a nie braku kopii.

### W trakcie sesji

Sesja wieloturowa (`--input-format stream-json`), zmiana na dysku między turami.

| Wariant | Przebiegi | Wynik w następnej turze |
|---|---|---|
| Kopia utworzona, katalog `.claude/skills/` był przy starcie | 2 | widoczna i wywołana, 2 z 2 |
| Kopia utworzona, katalogu przy starcie nie było | 2 | niewidoczna, 0 z 2 |
| Jak wyżej, 25 s czekania | 1 | niewidoczna |
| Jak wyżej, ale istniał pusty `.claude/` | 1 | niewidoczna |
| Jak wyżej, z komendą `/reload-skills` przed turą | 1 | widoczna i wywołana („1 added”) |
| Kopia skasowana | 2 | znika z `init`, ale model pamięta starą listę: próbuje ją wywołać i dostaje `Unknown skill`, 2 z 2 |

### Worktree

| Wariant | Przebiegi | Wynik |
|---|---|---|
| Kopia tylko w głównym drzewie, worktree obok repo | 2 | na liście i wywołana, 2 z 2, ale odczyt `references/` odrzucony, bo leży poza katalogiem roboczym |
| Kopia tylko w głównym drzewie, worktree w `.claude/worktrees/` | 2 | jak wyżej, 2 z 2 |
| Bez kopii w głównym drzewie, hook z `reloadSkills` robi ją w worktree | 2 | na liście i wywołana, 2 z 2, bez odmów |
| Kopia w głównym drzewie i hook w worktree | 2 | jedna pozycja na liście, nie dwie, 2 z 2, bez odmów |
| Worktree utworzony przez aplikację desktop | 0 | **niesprawdzone**; do sprawdzenia w E2 na prawdziwej kopii (bramka manualna w `STATUS.md`) |

Odziedziczenie skilla z głównego drzewa nie wystarcza: `SKILL.md` się otwiera, ale pliki `references/` wymagają zgody. Kopia ma powstawać w każdym worktree osobno.

## Codex

| Wariant | Sposób | Przebiegi | Wynik |
|---|---|---|---|
| Kopia w `.agents/skills/` przed startem | `debug prompt-input` | 1 | na liście |
| Bez kopii | `debug prompt-input` | 1 | nie ma jej |
| Kopia przed startem | żądanie do modelu | 2 | na liście, 2 z 2 |
| Bez kopii | żądanie do modelu | 2 | nie ma jej, 0 z 2 |
| Hook startu tworzy kopię, katalog był albo nie | żądanie do modelu | 2 | **pierwsza tura: nie ma jej, 0 z 2**; następny start: jest, 2 z 2 |
| Kopia utworzona między turami, katalog był albo nie | `app-server`, trzy tury | 2 | następna tura: jest, 2 z 2 |
| Prośba wprost (`$craft-anchors-proba`) | prawdziwe `codex exec` | 1 | skill wczytany i użyty |
| Prośba o prompt do obrazu, bez nazwy skilla | prawdziwe `codex exec` | 6 | **nie włączył się ani razu** |

- Sześć prób bez nazwy: 2 na zwykłej konfiguracji, 2 z `--ignore-user-config`, 2 z opisami skilli włączonymi z powrotem.
- Funkcja `omit_skill_descriptions` jest w 0.179.0 domyślnie włączona: model dostaje samą nazwę i ścieżkę skilla, bez opisu. Opis wraca po `--disable omit_skill_descriptions`, skrócony do około 70 znaków na tej maszynie.
- Hook próbny nie był uruchamiany w prawdziwej sesji Codeksa. Wymagałoby to ręcznego zaufania (P-054) albo obejścia, które uruchomiłoby wszystkie niezaufane hooki maszyny.

## Cursor

**Niesprawdzone w Cursorze** — decyzja Łukasza z 2026-12-28 („Pomiń Cursora”). Powód: CLI `agent` (2026.09.02) jest na maszynie, wbrew planowi, ale nie jest zalogowane, a próba w aplikacji wymaga człowieka. Do sprawdzenia w E4. Poniżej jest tylko odczyt zainstalowanego kodu, aplikacja 3.7.12 i CLI:

- Oba czytają w projekcie `.claude/skills`, `.codex/skills`, `.agents/skills` i `.cursor/skills`; CLI także `.grok/skills`.
- `.cursor/skills` i `.agents/skills` są czytane zawsze. `.claude/skills` i `.codex/skills` tylko przy włączonej zgodności z innymi narzędziami; w aplikacji jest ona domyślnie włączona.
- Kod nie rozstrzygnął, czy ta sama nazwa w dwóch katalogach daje jedną pozycję, czy dwie.

Próba w E4: trzy projekty z kopią tylko w `.cursor/skills/`, tylko w `.claude/skills/` oraz w obu i w `.agents/skills/`; w każdym pytanie o dokładne nazwy skilli z „craft-anchors”, z powtórzeniami.

## Wnioski dla E2 i E3

| Narzędzie | Katalog docelowy | Warunek |
|---|---|---|
| Claude Code | `.claude/skills/craft-anchors/` | hook oddaje `reloadSkills: true`, gdy zmienił kopię |
| Codex | `.agents/skills/craft-anchors/` | kopia z hooka działa od następnej tury albo startu, nie od pierwszej tury |
| Cursor | `.cursor/skills/craft-anchors/` | z odczytu kodu; do potwierdzenia na żywo |

1. **`reloadSkills` jest potrzebne**, w obu wariantach katalogu.
2. **Cursor przy dwóch kopiach (reguła tymczasowa):** adapter nie robi własnej kopii, gdy w projekcie jest już kopia RelAI w `.agents/skills/`, bo ten katalog Cursor czyta zawsze. Kopia w `.claude/skills/` nie wystarcza, bo zależy od ustawienia.
3. **Codex, pierwsza tura:** narzędzie „włącz” robi kopię od razu, więc skill jest w następnej turze. Luka zostaje dla świeżego worktree i klonu.
4. **Przycisk w E3 (Claude Code):** gdy `.claude/skills/` nie było przy starcie, po włączeniu trzeba wywołać `/reload-skills` albo powiedzieć o nowej sesji.
5. **E4:** w Codeksie samoczynne włączanie po opisie jest wątpliwe już teraz (0 z 6 na jednej prośbie).
