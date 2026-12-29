# POMIAR E4 — Codex i Cursor z podkatalogu `plugin/`

Plan: [PLAN.html](PLAN.html) · Etap E4 · 2026-12-29 · RelAI (Opus 5.6) + Lukasz

**Werdykt: PRZECHODZI.** Oba narzędzia działają z `plugin/`, a ryzyko R3 zamyka próba na żywo w Codeksie Łukasza.
Warunek dla użytkownika Codeksa: po aktualizacji akceptuje hooki od nowa.

## Codex

Codex CLI 0.179.0, Windows 11. Każda próba miała własny `CODEX_HOME` w katalogu roboczym etapu, bez danych logowania.
Lista skilli pochodzi z `codex debug prompt-input`, stan hooków z `hooks/list` serwera `codex app-server`.

### Instalacja

| Odczyt | `"./plugin"`, to drzewo | `"./"` na nowym drzewie (kontrola) | 4.2.1 z gita |
|---|---|---|---|
| Kod wyjścia `codex plugin add` | 0 | 0 | 0 |
| Skille RelAI na liście modelu | 15 | **0** | 15 |
| Pliki w cache | 658 | 2273 | 2231 |
| Waga cache | 6,6 MB | 119,1 MB | 266,5 MB (z `.git`) |
| `docs/` i `site/` | brak | są | są |

- W pakiecie jest 16 komend i 4 skille dołączone. Na liście modelu jest ich 15, bo pięć komend ma tylko jawne wywołanie.
- Wszystkie sześć plików, na które wskazuje `hooks/hooks.json`, istnieje.
- 658 plików to 603 śledzone i 55 lokalnych śmieci z `plugin/adapters/claude-code/hooks/.claude/` (ignorowane przez gita, z października i listopada).
  Instalacja z gita ich nie ma: 603 pliki, 5,8 MB.
- **Złe źródło nie daje błędu.** Z `"./"` Codex zgłasza sukces, kopiuje całe repozytorium i nie pokazuje żadnego skilla.
  Dlatego pilnuje tego walidator, a nie komunikat instalacji.

### Przejście z 4.2.1

Repozytorium próbne: tag `v4.2.1`, potem commit z `plugin/` i wersją 4.2.99, marketplace typu `git`.

| Odczyt | Przed | Po `codex plugin marketplace upgrade` |
|---|---|---|
| Wersja w cache | 4.2.1 | 4.2.99, stary katalog znika |
| Pliki i waga | 2231, 266,5 MB | 603, 5,8 MB |
| Skille na liście modelu | 15 | 15, ze ścieżki 4.2.99 |

Jedno polecenie wystarcza, ponowne `plugin add` nie jest potrzebne.

### Zaufanie hooków

Codex zapisuje dla hooka dwa skróty: `trusted_hash` (treść wpisu) i `trusted_content_hash` (treść całego pluginu).

| Stan | `trustStatus` pięciu hooków |
|---|---|
| 4.2.1 po instalacji | `untrusted` |
| 4.2.1 z zapisanymi oboma skrótami (kontrola) | `trusted` |
| Po przejściu na układ `plugin/` | `modified` |

- Skróty wpisów są takie same przed przenosinami i po nich. Zmienia się skrót treści.
- Zmienia go nawet commit, który podbija sam numer wersji. **Dotyczy to więc każdej aktualizacji, nie tylko tej.**
- P-054: hook bez zaufania Codex pomija bez słowa. Czy stan `modified` też go zatrzymuje, tu nie zmierzono: w próbie na żywo hooki były już zaakceptowane.

## Cursor

Projekt próbny z własnym repozytorium git i markerem RelAI. Hooki uruchomione poleceniami z jego `.cursor/hooks.json`,
z wejściem w formacie Cursora. Żywej sesji Cursora nie było.

| Krok | Wynik |
|---|---|
| Instalacja z drzewa 4.2.1, potem zniknięcie starego układu | oba pliki hooków z `hooks.json` nie istnieją |
| Ponowna instalacja z `plugin/adapters/cursor/install.js` | dwa wpisy (bez duplikatów), oba prowadzą do `plugin/` i istnieją; 16 komend, 4 skille |
| Hook startu | zwraca kontekst `[RelAI session-context]` |
| Skan sekretów, podłożony klucz AWS | `permission: deny` |
| Skan sekretów, zwykła treść (kontrola) | cisza, zapis przechodzi |
| Deinstalacja | `CLAUDE.md` i `docs/` identyczne jak przed instalacją, `hooks.json` usunięty |

Po deinstalacji zostają dwie rzeczy: cache `.claude/relai/` (celowo, mówi o tym instalator) i skill `craft-anchors` w `.cursor/skills/`.
Skill kładzie hook startu, gdy słownik rzemiosła jest włączony, więc nie ma go w spisie instalatora. To zachowanie z 4.2.0, nie skutek przenosin.

## Bramka manualna

Codex Łukasza, 2026-12-29, próbna wersja 4.2.100 z układu `plugin/`, folder repozytorium RelAI. Każda zmiana w `~/.codex` po osobnym „tak”.

- Zrzut Łukasza: 15 skilli RelAI na liście i kontekst `[RelAI session-context]` z hooka startu. Ocena Łukasza: „Tak, działa (Rekomendowane)”.
- Zapis sesji na dysku potwierdza ścieżkę `relai/relai/4.2.100` i sygnał różnicy wersji projektu i pluginu.
- Na zrzucie jest też „Hook failed, exited with code 7”. Log Codeksa: zdarzenie `Stop`, źródło `user`. To własny hook Łukasza z `~/.codex/hooks.json`, który woła lokalną usługę; `curl` zwraca 7, gdy nikt nie odpowiada.
- Hooki RelAI w trakcie pracy sesji nie zgłosiły błędu. Nie uruchomił się dopiero `SessionEnd` o 11:07:58: o 11:06:33 plugin był już podmieniony na 4.2.1, a otwarta sesja wskazywała skasowany katalog 4.2.100.
  **Wniosek: aktualizacja przy otwartej sesji Codeksa odbiera jej hooki**, także skan sekretów.
- **Powrót:** marketplace z GitHuba i wersja 4.2.1 zainstalowane z powrotem. `config.toml` różni się od kopii sprzed prób miejscem wpisu marketplace i skrótami treści hooków:
  pięć wpisów RelAI i jeden pluginu `ecc`, zaakceptowane przez Łukasza w przeglądzie. Skróty RelAI dotyczą wersji próbnej, więc hooki 4.2.1 czekają na ponowną akceptację w `/hooks`.

## Zdania do notatek wydania (E5)

- **Codex:** „Zamknij otwarte sesje Codeksa i uruchom `codex plugin marketplace upgrade`. Potem otwórz `codex` w projekcie i zaakceptuj hooki RelAI w `/hooks`.
  Codex wymaga tego po każdej aktualizacji pluginu.”
- **Codex, marketplace dodany z lokalnego folderu:** „Zaktualizuj folder repozytorium i uruchom `codex plugin add relai@relai`.”
- **Cursor:** „Zaktualizuj repozytorium RelAI i uruchom instalator ponownie, z nowej ścieżki: `node <relai>/plugin/adapters/cursor/install.js <projekt>`.
  Do tego czasu hooki nie działają, także skan sekretów, a Cursor o tym nie mówi.”

## Dla E5: zdania w dokumentach, które są nieaktualne

- `plugin/adapters/codex/README.md`: „Po aktualizacji pluginu nowy wpis czeka na zaufanie” — czekają wszystkie wpisy, nie tylko nowy.
- `plugin/adapters/codex/README.md`, wstęp: „marketplace wystawia repozytorium” i „korzeń repozytorium jest jednocześnie korzeniem pluginu”; sekcja „Weryfikacja” ma stare ścieżki.
- `plugin/adapters/cursor/README.md`: dwa odnośniki do `../../docs/PRZENOSNOSC.md` prowadzą po przenosinach donikąd.
- `docs/INSTALACJA.md`: sześć poleceń ze starą ścieżką i zdanie, że Codex korzysta z repozytorium jako korzenia pluginu.
- `docs/PRZENOSNOSC.md` (wiersz `/relai-update`) i `docs/PRZEWODNIK.md` (drzewo katalogów, polecenia pre-commit).
- Pre-commit bez `plugin/` w ścieżce: `plugin/core/README.md`, komunikat w `plugin/core/guardrails/pre-commit.js`, nagłówek `install-precommit.js`
  i reguła `plugin/adapters/cursor/rules/relai-guardrails.mdc`, która trafia do projektów Cursora.
