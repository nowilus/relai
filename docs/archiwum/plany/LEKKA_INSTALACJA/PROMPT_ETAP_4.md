# PROMPT_ETAP_4 — Codex i Cursor z podkatalogu `plugin/`

Plan: LEKKA_INSTALACJA • Etap: **E4 z E5** • Wygenerowano: 2026-12-29 (autor: Opus 5.6, w rytuale „Na koniec” E3) • Wykonawca: **Opus 5.6 w Claude Code** (D-85, świeże sesje) — `/effort high`

> **Kontrola modelu:** ten etap wymaga modelu klasy **strong**; w tym narzędziu: **Opus 5.6** (lista
> modeli z dnia `2026-12-21`). Zanim cokolwiek zapiszesz, sprawdź klasę modelu tej sesji na liście
> `.claude/relai/MODELE-claude-code.md` (kolejność klas: `cheap` < `balanced` < `strong`). Model
> słabszej klasy → zatrzymaj się przed pierwszym zapisem i poproś użytkownika o przełączenie; ta sama
> albo wyższa klasa → pracuj i powiedz o różnicy jednym zdaniem; modelu nie ma na liście → napisz
> jego nazwę, wymaganą klasę i datę listy, bez blokady — decyzja należy do użytkownika. Zalecany
> poziom `/effort`: `high` (zmian w kodzie jest mało, ale pomiar dotyka prawdziwej konfiguracji Codeksa Łukasza, a niezaufany hook milczy).

## Co przeczytać na start (w tej kolejności)

| Plik | Po co |
|---|---|
| wyjście `node .claude/relai/tools/start-digest.js` | rytuał startu: stan, ryzyka, indeks „Zasad aktywnych” |
| `CLAUDE.md` | reguły procesu |
| `docs/plany/LEKKA_INSTALACJA/PLAN.html` | sekcja 10 (Aneksy A i B mają pierwszeństwo), potem sekcje 5, 6 (wiersz E4), 7 (R3) i 8 (Cursor ze starą ścieżką, Codex sprzed wydania). Czytasz od linii 250, wcześniej są osadzone fonty |
| `docs/LEKCJE.md` | wyłącznie pełne brzmienie zasad 3, 4, 5, 10 i 13 |
| `docs/PULAPKI.md` | wyłącznie P-054 (zaufanie hooków), P-079 (CLI starsze niż serwer aplikacji) i P-104 (kiedy Codex widzi skill) |
| `.agents/plugins/marketplace.json`, `plugin/.codex-plugin/plugin.json`, `plugin/hooks/hooks.json` | źródło, manifest i hooki Codeksa |
| `plugin/core/tools/validate-adapters.js` | punkt 3b i linia ok. 269: walidator wymaga dziś `source.path` równego `"./"` |
| `plugin/adapters/codex/README.md`, `plugin/adapters/codex/install.js` | instalacja w Codeksie i instalator projektu |
| `plugin/adapters/cursor/README.md`, `plugin/adapters/cursor/install.js` | instalator Cursora i jego hooki ze ścieżką bezwzględną |

W trakcie etapu doczytujesz to, czego zadanie wymaga; lista wyżej to lektura startowa.

## Decyzje już podjęte — nie otwierasz ich ponownie

- Źródło Codeksa to `{"source":"local","path":"./plugin"}`, a `.agents/plugins/marketplace.json` zostaje w korzeniu repozytorium (plan, sekcja 5).
- Warstwa wykonawcza jest już w `plugin/`; niczego więcej nie przenosisz (E3).
- Bez pliku-przekładki pod starą ścieżką `adapters/cursor/install.js` (plan, sekcja 8).
- Korzeń pluginu bierzesz z `plugin/core/tools/plugin-root.js`, nie z nowej stałej (E3).
- Pomiar w Codeksie jest **bramką manualną**: bez zrzutu i słowa Łukasza E5 nie rusza (plan, ryzyko R3).
- Plan PANEL_CODEX jest wstrzymany (2026-10-27). Pakietu `relai-codex-panel` i marketplace `relai-codex-dev` nie ruszasz.
- **Granica:** żywe dokumenty ze starą ścieżką, notatki wydania, numery wersji, push i wydanie to E5. W E4 zmieniasz tylko te linie README adapterów i komunikatów instalatorów, które podają polecenie instalacji Codeksa albo Cursora.

## Stan wyjściowy (co realnie zastajesz po E3)

Wydana wersja to 4.2.1 (`eef1f42`). Na `main` stoją niewydane zmiany z E2 i E3; **nic z tego nie jest wypchnięte jako wydanie**.

```
plugin/                                # 603 pliki: adapters/ core/ hooks/ .codex-plugin/ .claude-plugin/plugin.json LICENSE README.md
.claude-plugin/marketplace.json        # relai: "./plugin" (E3)
.agents/plugins/marketplace.json       # Codex, path nadal "./" — w tym drzewie wskazuje folder bez manifestu
plugin/core/tools/plugin-root.js       # PLUGIN_DIR, PLUGIN_ROOT, REPO_ROOT, wPluginie()
plugin/core/tools/plugin-paths.js      # kontrola walidatora: żadna ścieżka nie wychodzi poza plugin/
plugin/core/tools/release-layout.js    # raport wydania porównuje nowy układ ze starym tagiem
```

- **Codex na maszynie Łukasza** (FAKT 2026-12-29): `codex-cli 0.179.0`, plugin `relai@relai` 4.2.1 z marketplace typu `git` (`https://github.com/nowilus/relai.git`), hooki RelAI zaufane w `~/.codex/config.toml`
  pod kluczami `relai@relai:hooks/hooks.json:…`. Zaufanie jest liczone z treści wpisu, a `hooks.json` przy przenosinach się nie zmienił; czy przetrwa zmianę źródła, mierzysz.
- `codex plugin list` nie skończyło się w 120 s (2026-12-29). Listę marketplace pokazuje `codex plugin marketplace list`, a zainstalowaną wersję katalog `~/.codex/plugins/cache/<marketplace>/relai/`.
- **Cursor:** w PATH jest `cursor`, a CLI agenta to `%LOCALAPPDATA%\cursor-agent\cursor-agent.cmd` (Bash widzi je tylko z rozszerzeniem `.cmd`). Instalator wpisuje do `.cursor/hooks.json` projektu **bezwzględne** ścieżki do `adapters/cursor/hooks/` w repozytorium RelAI. Projekt zainstalowany przed przenosinami
  traci więc hooki po aktualizacji klonu i wymaga ponownej instalacji. Tak samo `pre-commit` podpięty linią ze ścieżką do `core/guardrails/pre-commit.js`.
- Polecenia ze starą ścieżką w komunikatach i nagłówkach: `plugin/adapters/cursor/install.js` (linie 5–7, 96, 308), `plugin/adapters/codex/install.js` (linia 92), `plugin/adapters/codex/README.md`, `plugin/adapters/cursor/README.md`.

**Czego jeszcze nie ma (zakres tego etapu):** źródła `./plugin` dla Codeksa, pomiaru w Codeksie i instalacji Cursora z nowej ścieżki na projekcie próbnym.

**Zasady do doczytania z `docs/LEKCJE.md` (pełne brzmienie):** 3, 4, 5, 10, 13; lekcja L-0449.
**Ryzyka etapu:** R3 z sekcji 7 planu; I2 zostaje otwarte do wydania w E5.

## Zakres etapu

> **Katalog roboczy tego etapu: `.claude/relai/work/LEKKA_INSTALACJA/E4/`.** Wszystko tymczasowe — skrypty
> pomiarowe, materiał testowy, wyjścia narzędzi, pobrane paczki — powstaje tam. Artefakt, który
> z natury musi leżeć **poza** projektem (`%TEMP%`, katalog domowy, klon cudzego repozytorium),
> wpisujesz do wpisu dziennika **z nazwy**, a jego nazwę zaczynasz od slugu projektu.

1. **`.agents/plugins/marketplace.json`**: `source.path` → `"./plugin"`.
2. **`plugin/core/tools/validate-adapters.js`**: wymagane źródło Codeksa liczone z `plugin-root.js` (`'./' + PLUGIN_DIR`) i komunikat bez słów „korzeń repozytorium”; test w `plugin/adapters/codex/tests/validate-adapters.test.js`
   z kontrolą pozytywną: źródło `"./"` daje czerwień.
3. **Generator skilli** `plugin/adapters/codex/generate-skills.js`: `--verify` z kodem 0 po zmianie tekstów z punktu 4.
4. **Polecenia instalacji** w `plugin/adapters/cursor/install.js`, `plugin/adapters/codex/install.js` oraz w README obu adapterów: ścieżka `plugin/adapters/…`. README Cursora dostaje jedno zdanie: po aktualizacji do nowego układu
   instalator uruchamia się ponownie, bo hooki wskazują ścieżkę bezwzględną.
5. **Codex, próba bez dotykania konfiguracji Łukasza:** osobny `CODEX_HOME` w katalogu roboczym, `codex plugin marketplace add` na lokalnym drzewie repozytorium i `codex plugin add relai@relai`. Sprawdzasz katalog w cache (wersja, waga, liczba plików, brak `docs/`
   i `site/`), manifest, liczbę skilli i obecność plików, na które wskazuje `hooks/hooks.json`. Bez kopiowania danych logowania do katalogu próbnego.
6. **Codex, próba przejścia:** ten sam `CODEX_HOME`, repozytorium próbne z układem 4.2.1 i commitem z `plugin/` (metoda z `POMIAR_E1.md`), `codex plugin marketplace upgrade` i ponowny odczyt. Wynik mówi, co ma zrobić użytkownik Codeksa po wydaniu.
7. **Codex na żywo (bramka manualna):** przygotowujesz dla Łukasza listę kroków i czekasz. Zmiana w `~/.codex` tylko po osobnym „tak” na każdy krok, z kopią `config.toml` przed. Łukasz akceptuje hooki w przeglądzie Codeksa, otwiera projekt i robi zrzut:
   widać skille RelAI i skutek hooka startu. Po próbie przywracasz stan albo zostawiasz go decyzją Łukasza.
8. **Cursor na projekcie próbnym** w katalogu roboczym: instalacja z `plugin/adapters/cursor/install.js`, ścieżki w `.cursor/hooks.json` istnieją i prowadzą do `plugin/`, uruchomienie hooka startu i skanu sekretów na materiale, który musi trafić,
   ponowna instalacja na projekcie zainstalowanym ze starej ścieżki (drzewo tagu `v4.2.1`), deinstalacja bez śladu w plikach projektu.
9. **`docs/plany/LEKKA_INSTALACJA/POMIAR_E4.md`**: wyniki obu narzędzi, werdykt dla R3 i gotowe zdania do notatek wydania E5 (Codex: odświeżenie pluginu; Cursor: ponowna instalacja z nowej ścieżki).

## Weryfikacja (wszystkie punkty muszą przejść)

Każdy punkt Weryfikacji, który przeszedł, odhaczasz w `PROMPT_ETAP_4.md` (`- [ ]` → `- [x]`)
zaraz po jego sprawdzeniu, nie na końcu etapu; punkt, który nie przeszedł, zostaje pusty.

- [x] Model sesji ma klasę `strong` albo wyższą; `git status --short` przed pracą pokazuje najwyżej `.claude/launch.json`.
- [x] `node plugin/core/tools/validate-adapters.js` → kod 0 ze źródłem `"./plugin"`; ze źródłem `"./"` → czerwień (test i próba na drzewie).
- [x] `node plugin/adapters/codex/generate-skills.js --verify` → kod 0.
- [x] Codex z osobnym `CODEX_HOME`: plugin zainstalowany z `plugin/`, 16 komend i 4 skille w pakiecie, wszystkie pliki z `hooks/hooks.json` istnieją, brak `docs/` i `site/`; waga i liczba plików w `POMIAR_E4.md`.
- [x] Codex, przejście 4.2.1 → układ `plugin/` na marketplace próbnym: wynik i kroki dla użytkownika zapisane w `POMIAR_E4.md`.
- [x] **Bramka manualna R3:** zrzut z Codeksa od Łukasza pokazuje skille RelAI i skutek hooka startu; cytat jego słów we wpisie.
- [x] Prawdziwa konfiguracja Codeksa po próbach: `~/.codex/config.toml` porównany z kopią sprzed prób, każda różnica wyjaśniona albo cofnięta.
- [x] Cursor: instalacja, ponowna instalacja ze starej ścieżki i deinstalacja na projekcie próbnym; hook startu daje kontekst, a skan sekretów zatrzymuje podłożony wzorzec.
- [x] Testy: jednostkowe sekcji z `test-scope.js plan` (zdanie „Zakres testów: …” przed pierwszą komendą, każdy przebieg z `record`); `test-scope.js check` z kodem 0.
- [x] `node plugin/core/tools/release-check.js --json --skrot` → 0 czerwonych.
- [x] Wpis w `docs/DZIENNIK.md` na końcu sekcji „Wpisy”, z podpisem i cytatami każdego „tak”.
- [x] Pełny zestaw jednostkowy raz, przed commitem: `test-scope.js plan --zamkniecie`, komendy z wyniku z `record`. Zastana czerwień: Film, jedna porażka (test muzyki, brak `node_modules` w `docs/zasoby/film/zrodla`);
      każda inna porażka nie przechodzi.
- [x] Katalog roboczy `.claude/relai/work/LEKKA_INSTALACJA/E4/` przejrzany raportem (`node .claude/relai/tools/clean-work.js raport`; otwarty etap raport pomija —
      wtedy `find`/`du`) i skasowany po „tak”; liczby przed i po we wpisie. Artefakty spoza katalogu wypisane z nazwy z tym, co się z nimi stało.

## Na koniec (rytuał obowiązkowy — bez niego etap nie jest ukończony)

1. `docs/plany/LEKKA_INSTALACJA/STATUS.md`: E4 → `ZREALIZOWANY <data>`, E5 → `GOTOWY DO STARTU`, linia w dzienniku wdrożenia; link do `PROMPT_ETAP_5.md`
   w kolumnie `Prompt` po kroku 5.
1a. Katalog roboczy `.claude/relai/work/LEKKA_INSTALACJA/E4/` — raport, „tak”, kasowanie; liczby przed i po do wpisu z kroku 2, artefakty spoza katalogu z nazwy.
2. `docs/DZIENNIK.md`: wpis wg szablonu (Zrobione / Zweryfikowane — jak dokładnie / Świadomie odłożone / Do zrobienia przez człowieka), podpis
   `Autor: RelAI (Opus 5.6) + Lukasz`; przegląd ryzyk; lekcje do `docs/LEKCJE.md`, pułapki do `docs/PULAPKI.md`.
3. Bramki manualne: pozycje „Do zrobienia przez człowieka” z wpisu → sekcja „Bramki manualne” `STATUS.md`, status `OTWARTA`.
4. `docs/STATE.md` — stan planu po E4.
5. **Wygeneruj `PROMPT_ETAP_5.md`** (dokumenty i wydanie) wg `.claude/relai/templates/SPEC_PROMPT_ETAPU.md`: `PLAN.html` sekcje 6 (wiersz E5), 7, 8 i 9 (numer wydania — decyzja Łukasza), Aneksy A i B, lista „Świadomie odłożone” z wpisu E3 i `POMIAR_E4.md`.
6. Commit — propozycja, conventional po angielsku.
