# PROMPT_ETAP_3 — Przenosiny do `plugin/`: warstwa wykonawcza, marketplace Claude Code i narzędzia repozytorium

Plan: LEKKA_INSTALACJA • Etap: **E3 z E5** • Wygenerowano: 2026-12-28 (autor: Opus 5.6, w rytuale „Na koniec” E2) • Wykonawca: **Opus 5.6 w Claude Code** (D-85, świeże sesje) — `/effort high`

> **Kontrola modelu:** ten etap wymaga modelu klasy **strong**; w tym narzędziu: **Opus 5.6** (lista
> modeli z dnia `2026-12-21`). Zanim cokolwiek zapiszesz, sprawdź klasę modelu tej sesji na liście
> `.claude/relai/MODELE-claude-code.md` (kolejność klas: `cheap` < `balanced` < `strong`). Model
> słabszej klasy → zatrzymaj się przed pierwszym zapisem i poproś użytkownika o przełączenie; ta sama
> albo wyższa klasa → pracuj i powiedz o różnicy jednym zdaniem; modelu nie ma na liście → napisz
> jego nazwę, wymaganą klasę i datę listy, bez blokady — decyzja należy do użytkownika. Zalecany
> poziom `/effort`: `high` (ok. 600 plików zmienia miejsce, a błąd w narzędziach wydania bywa cichy — ryzyko R2).

## Co przeczytać na start (w tej kolejności)

| Plik | Po co |
|---|---|
| wyjście `node .claude/relai/tools/start-digest.js` | rytuał startu: stan, ryzyka, indeks „Zasad aktywnych” |
| `CLAUDE.md` | reguły procesu i polecenia narzędzi, które po przenosinach zmienią ścieżkę |
| `docs/plany/LEKKA_INSTALACJA/PLAN.html` | sekcja 10, Aneksy A i B mają pierwszeństwo; potem sekcje 5, 6 (wiersz E3), 7 (R2, R5, R6, R8), 8. Czytasz od linii 250, wcześniej są osadzone fonty |
| `docs/plany/LEKKA_INSTALACJA/POMIAR_E1.md` | sekcje „Czego ten pomiar nie mówi” i „Uwaga dla E3” |
| `docs/LEKCJE.md` | wyłącznie pełne brzmienie zasad 3, 4, 5, 10, 11 i 14 |
| `core/tools/release-map.json`, `core/tools/release-check.js`, `core/tools/release-checks.js` | mapa wpływu i kontrole wydania liczone od korzenia repo |
| `core/tools/validate-adapters.js`, `core/MANIFEST.json` | walidator i manifest rdzenia; tu dochodzi kontrola „nic poza `plugin/`” |
| `core/tools/sync-panel-core.js`, `core/tools/words-check.js`, `core/tools/mod-test.js` | narzędzia, które sięgają z rdzenia do folderów modów |
| `docs/TESTY.md` | druga mapa ścieżek: sekcje, komendy, „Zawsze pełny zestaw” |
| `.claude-plugin/marketplace.json`, `.claude-plugin/plugin.json`, `.github/workflows/testy.yml` | źródło pluginu, manifest i CI |

W trakcie etapu doczytujesz to, czego zadanie wymaga; lista wyżej to lektura startowa.

## Decyzje już podjęte — nie otwierasz ich ponownie

- Wariant B: warstwa wykonawcza w `plugin/`, `marketplace.json` zostaje w korzeniu (plan, sekcja 4; D-03). E1 potwierdził przejście aktualizacji (werdykt PRZECHODZI).
- Do `plugin/` idą `adapters/`, `core/`, `hooks/`, `.codex-plugin/` i `.claude-plugin/plugin.json`; dochodzą kopia `LICENSE` i krótki `README.md` (plan, sekcja 5).
- W korzeniu zostają oba `marketplace.json`, mody, `docs/`, `site/`, `.github/`, `CLAUDE.md`, `AGENTS.md`, `README.md`, `LICENSE` (plan, sekcja 5).
- Przenosisz przez `git mv`, żeby historia plików została (plan, sekcja 8).
- `core/optional-skills/` zostaje obok `core/process/` (Aneks B).
- Korzeń pluginu to jedna stała w narzędziach, nie rozsiane ścieżki (plan, sekcja 5). Bez pliku-przekładki pod starą ścieżką (sekcja 8).
- `docs/TESTY.md` i `core/tools/release-map.json` zmieniasz w jednym commicie (Aneks A).
- Kokpit `relai-mods` uruchamia `core/process/install-entries.js` z `installPath` pluginu `relai` (E2). Ta ścieżka liczy się od korzenia pluginu, więc po przenosinach zostaje bez zmian.
- **Granica:** marketplace i pomiar Codeksa oraz instalator Cursora na projekcie próbnym to E4; żywe dokumenty, numery wersji i wydanie to E5.

## Stan wyjściowy (co realnie zastajesz po E2)

Wydana wersja to 4.2.1 (`eef1f42`). Na `main` po tagu stoją niewydane zmiany: hook startu w osobnym procesie, szybsze testy i całe E2. Claude Code aplikacji: 2.1.358, w PATH 2.1.355.

```
adapters/ core/ hooks/ .codex-plugin/ .claude-plugin/plugin.json   # do przeniesienia: z LICENSE i README.md 598 plików, 5,7 MB (FAKT 2026-12-28)
.claude-plugin/marketplace.json        # źródło "./"; mody mają własne podkatalogi
.agents/plugins/marketplace.json       # Codex, path "./" (E4)
core/process/install-entries.js        # nowe w E2: raport i usuwanie wpisów nieistniejących folderów
core/panel/words-entries.mjs           # nowe w E2; kopia w mods/hooks/core/
.git/hooks/pre-push                    # przełącznik na relai-pre-push.cjs, instaluje go core/tools/install-prepush.js
```

Miejsca z odwołaniem do `core/`, `adapters/` albo `hooks/` (FAKT 2026-12-28, `grep -o`): `docs/TESTY.md` 113, `release-map.json` 52, `validate-adapters.js` 52, `release-checks.js` 31, `sync-panel-core.js` 28,
`adapters/cursor/install.js` 15, `core/MANIFEST.json` 14, `generate-skills.js` 8, `release-check.js` 7, `words-check.js` 7, `install-prepush.js` 6, `testy.yml` 6, `release-pre-push.js` 5, `mod-test.js` 4,
`site/narzedzia/fakty.mjs` 4, `network-calls.js` 2, `release-verify.js` 2, `adapters/codex/install.js` 2, `release-hint.js` 1. Licznik obejmuje też komentarze.

**Dwa rodzaje „trzech poziomów w górę”.** Hooki liczą tak korzeń pluginu i po przenosinach działają bez zmian. Testy z `core/*/tests` i `adapters/*/tests` tym samym zapisem sięgają do `docs/`, `panel/`, `mods/`, `site/`
albo `.claude-plugin/marketplace.json`, więc potrzebują jednego poziomu więcej. Przykłady: `core/panel/tests/mods-parity.test.js`, `core/panel/tests/scene.test.js`, `core/process/tests/plugin-scope.test.js`,
`core/process/tests/install-entries.test.js` (czyta `mods/hooks/entries.ts`).

**Polecenia używane przez sesje tego repo** ze starą ścieżką: `CLAUDE.md` i `AGENTS.md` (`release-check.js`, `release-hint.js`) oraz `.claude/commands/relai-release.md`. Plan przypisuje dokumenty do E5,
ale te trzy pliki przestaną działać od razu po przenosinach.

**Czego jeszcze nie ma (zakres tego etapu):** katalogu `plugin/`, źródła `"./plugin"`, stałej z korzeniem pluginu, kontroli „nic poza `plugin/`”.

**Zasady do doczytania z `docs/LEKCJE.md` (pełne brzmienie):** 3, 4, 5, 10, 11, 14.
**Ryzyka etapu:** I2 (R2 planu, wiersz w tabeli skrótu startu) oraz R5, R6 i R8 z sekcji 7 planu.

## Zakres etapu

> **Katalog roboczy tego etapu: `.claude/relai/work/LEKKA_INSTALACJA/E3/`.** Wszystko tymczasowe — skrypty
> pomiarowe, materiał testowy, wyjścia narzędzi, pobrane paczki — powstaje tam. Artefakt, który
> z natury musi leżeć **poza** projektem (`%TEMP%`, katalog domowy, klon cudzego repozytorium),
> wpisujesz do wpisu dziennika **z nazwy**, a jego nazwę zaczynasz od slugu projektu.

1. **Pytanie do Łukasza na początku:** czy trzy pliki z poleceniami używanymi przez sesje (`CLAUDE.md`, `AGENTS.md`, `.claude/commands/relai-release.md`) poprawić już w E3, czy czekać do E5 z pozostałymi dokumentami.
2. **Stan „przed”** do katalogu roboczego: lista plików z sumami, wynik `node core/tools/release-check.js --json --skrot`, `node core/tools/validate-adapters.js`, `node core/tools/sync-panel-core.js --check`.
3. **`git mv`** warstwy z sekcji „Decyzje” do `plugin/`; `plugin/LICENSE` (kopia) i `plugin/README.md` (co najmniej 40 słów, z odesłaniem do repozytorium — uwaga z `POMIAR_E1.md`).
4. **`.claude-plugin/marketplace.json`**: źródło `relai` → `"./plugin"`. Mody bez zmian.
5. **Korzeń pluginu jako jedna stała** w narzędziach `plugin/core/tools/` i kolejno: `release-map.json`, `release-check.js`, `release-checks.js`, `release-pre-push.js`, `install-prepush.js`, `release-hint.js`, `release-verify.js`,
   `sync-panel-core.js`, `network-calls.js`, `words-check.js`, `mod-test.js`, `validate-adapters.js`, `plugin/core/MANIFEST.json`, `plugin/adapters/codex/generate-skills.js`. Narzędzie wydania porównuje nowy układ z tagiem, w którym
   plugin leżał w korzeniu: przeniesienie ma być rozpoznane jako przeniesienie, a nie skasowanie i dodanie.
6. **Nowa kontrola walidatora:** żadna ścieżka czytana w czasie działania (`require`, `path.resolve`, `${CLAUDE_PLUGIN_ROOT}`) nie wychodzi poza `plugin/`. Testy są wyłączone z tej kontroli jawną listą.
7. **Testy** rdzenia, adapterów, strony i modów z poprawionym korzeniem; `docs/TESTY.md` w tym samym commicie co mapa wydania.
8. **CI i strona:** `.github/workflows/testy.yml`, `site/narzedzia/fakty.mjs` i każde inne miejsce w `site/`, które czyta `core/` albo `adapters/`.
9. **Hook `pre-push`:** ponowna instalacja w `.git/hooks/` z nowej ścieżki, po osobnym „tak” Łukasza.
10. **Świeża sesja w tym repo** z pluginem z `plugin/` (`--plugin-dir plugin`, instalacja z marketplace wyłączona dla tej próby): hook startu z osobnym procesem, komendy, skille, agenci. E1 tej wersji hooka nie mierzył.

## Weryfikacja (wszystkie punkty muszą przejść)

Każdy punkt Weryfikacji, który przeszedł, odhaczasz w `PROMPT_ETAP_3.md` (`- [ ]` → `- [x]`)
zaraz po jego sprawdzeniu, nie na końcu etapu; punkt, który nie przeszedł, zostaje pusty.

- [ ] Model sesji ma klasę `strong` albo wyższą; `git status --short` przed pracą pokazuje najwyżej `.claude/launch.json`.
- [ ] Odpowiedź Łukasza na pytanie z zakresu, pkt 1, zacytowana we wpisie.
- [ ] Przeniesione pliki mają te same sumy co przed (poza zmienionymi w punktach 5–7, wypisanymi z nazwy); `git log --follow` na trzech plikach pokazuje historię sprzed przenosin.
- [ ] `"$CLAUDE_CODE_EXECPATH" plugin validate plugin` i `plugin validate .` → „Validation passed”.
- [ ] **Kontrola pozytywna mapy (R2):** podłożony plik w `plugin/` bez wiersza mapy daje w `release-check.js` czerwień; po jego usunięciu raport wraca do stanu bez tej czerwieni.
- [ ] `release-check.js --json --skrot` na nowym układzie: różnice wobec stanu „przed” wypisane i wyjaśnione, także z `--rev` na commicie etapu.
- [ ] **Kontrola pozytywna walidatora (R5):** podłożony `require` sięgający poza `plugin/` daje czerwień, a prawdziwe drzewo przechodzi.
- [ ] `sync-panel-core.js --check`, `words-check.js` i `generate-skills.js --verify` z kodem 0 (R6).
- [ ] `test-scope.js check` z kodem 0 po zmianie `docs/TESTY.md`.
- [ ] Świeża sesja w tym repo (R8): 16 komend, 4 skille i 4 agenci RelAI ze ścieżki `plugin/`, linia `[RelAI session-context]` w kontekście, a pomiar plików roboczych zapisany przez osobny proces.
- [ ] Test `pre-push` na repozytorium próbnym z fixtury: zły tag zatrzymany, dobry przepuszczony.
- [ ] Testy: jednostkowe sekcji z `test-scope.js plan` (zdanie „Zakres testów: …” przed pierwszą komendą, każdy przebieg z `record`).
- [ ] Wpis w `docs/DZIENNIK.md` na końcu sekcji „Wpisy”, z podpisem i cytatami każdego „tak”.
- [ ] Pełny zestaw jednostkowy raz, przed commitem: `test-scope.js plan --zamkniecie`, komendy z wyniku z `record`. Zastana czerwień: Film, jedna porażka (test muzyki, brak `node_modules` w `docs/zasoby/film/zrodla`);
      każda inna porażka nie przechodzi.
- [ ] Katalog roboczy `.claude/relai/work/LEKKA_INSTALACJA/E3/` przejrzany raportem (`node .claude/relai/tools/clean-work.js raport`; otwarty etap raport pomija —
      wtedy `find`/`du`) i skasowany po „tak”; liczby przed i po we wpisie. Artefakty spoza katalogu wypisane z nazwy z tym, co się z nimi stało.

## Na koniec (rytuał obowiązkowy — bez niego etap nie jest ukończony)

1. `docs/plany/LEKKA_INSTALACJA/STATUS.md`: E3 → `ZREALIZOWANY <data>`, E4 → `GOTOWY DO STARTU`, linia w dzienniku wdrożenia; link do `PROMPT_ETAP_4.md`
   w kolumnie `Prompt` po kroku 5.
1a. Katalog roboczy `.claude/relai/work/LEKKA_INSTALACJA/E3/` — raport, „tak”, kasowanie; liczby przed i po do wpisu z kroku 2, artefakty spoza katalogu z nazwy.
2. `docs/DZIENNIK.md`: wpis wg szablonu (Zrobione / Zweryfikowane — jak dokładnie / Świadomie odłożone / Do zrobienia przez człowieka), podpis
   `Autor: RelAI (Opus 5.6) + Lukasz`; przegląd ryzyk (I2); lekcje do `docs/LEKCJE.md`, pułapki do `docs/PULAPKI.md`.
3. Bramki manualne: pozycje „Do zrobienia przez człowieka” z wpisu → sekcja „Bramki manualne” `STATUS.md`, status `OTWARTA`.
4. `docs/STATE.md` — stan planu po E3.
5. **Wygeneruj `PROMPT_ETAP_4.md`** (Codex i Cursor) wg `.claude/relai/templates/SPEC_PROMPT_ETAPU.md`: `PLAN.html` sekcje 5, 6 (wiersz E4), 7 (R3), 8 (Cursor ze starą ścieżką, Codex sprzed wydania), Aneksy A i B, realny stan po E3 i lekcje z E3.
6. Commit — propozycja, conventional po angielsku.
