# PROMPT_ETAP_5 — dokumenty z nowymi ścieżkami i wydanie

Plan: LEKKA_INSTALACJA • Etap: **E5 z E5** • Wygenerowano: 2026-12-29 (autor: Opus 5.6, w rytuale „Na koniec” E4) • Wykonawca: **Opus 5.6 w Claude Code** (D-85, świeże sesje) — `/effort high`

> **Kontrola modelu:** ten etap wymaga modelu klasy **strong**; w tym narzędziu: **Opus 5.6** (lista
> modeli z dnia `2026-12-21`). Zanim cokolwiek zapiszesz, sprawdź klasę modelu tej sesji na liście
> `.claude/relai/MODELE-claude-code.md` (kolejność klas: `cheap` < `balanced` < `strong`). Model
> słabszej klasy → zatrzymaj się przed pierwszym zapisem i poproś użytkownika o przełączenie; ta sama
> albo wyższa klasa → pracuj i powiedz o różnicy jednym zdaniem; modelu nie ma na liście → napisz
> jego nazwę, wymaganą klasę i datę listy, bez blokady — decyzja należy do użytkownika. Zalecany
> poziom `/effort`: `high` (publikacja jest nieodwracalna, a po niej aktualizuje się prawdziwa instalacja Łukasza).

## Co przeczytać na start (w tej kolejności)

| Plik | Po co |
|---|---|
| wyjście `node .claude/relai/tools/start-digest.js` | rytuał startu: stan, ryzyka, indeks „Zasad aktywnych” |
| `CLAUDE.md` | reguły procesu |
| `docs/plany/LEKKA_INSTALACJA/PLAN.html` | sekcja 10 (Aneksy A i B mają pierwszeństwo), potem sekcje 2 (cele), 6 (wiersz E5), 7 (R1, R2, R7), 8 i 9. Czytasz od linii 250, wcześniej są osadzone fonty |
| `docs/plany/LEKKA_INSTALACJA/POMIAR_E4.md` | gotowe zdania do notatek wydania i lista nieaktualnych dokumentów |
| `docs/DZIENNIK.md` | wpisy E3 i E4: „Świadomie odłożone” i „Do zrobienia przez człowieka” |
| `docs/LEKCJE.md` | wyłącznie pełne brzmienie zasad 2, 4, 5, 10 i 14 |
| `docs/PULAPKI.md` | wyłącznie P-005, P-062, P-108 i P-110 |
| `.claude/commands/relai-release.md` | procedura wydania; prowadzi cały krok publikacji |
| `docs/INSTALACJA.md`, `README.md` | dokumenty, które użytkownik czyta przy instalacji |

W trakcie etapu doczytujesz to, czego zadanie wymaga; lista wyżej to lektura startowa.

## Decyzje już podjęte — nie otwierasz ich ponownie

- Układ `plugin/` i oba źródła marketplace (`"./plugin"`) są gotowe (E3, E4). Niczego nie przenosisz.
- Bez pliku-przekładki pod starymi ścieżkami instalatorów (plan, sekcja 8).
- Dziennik, archiwa, zamknięte plany, lekcje i audyty zostają ze starymi ścieżkami: to zapis przeszłości (plan, sekcja 2).
- Jedno wydanie, przez `/relai-release`; każdy krok zewnętrzny po osobnym „tak”.
- **Numer wydania wybiera Łukasz** (plan, sekcja 9; Aneks B): 4.3.0 albo 5.0.0. Pytasz przed podbiciem, raport proponuje 4.3.0 i oznacza commit przenosin jako BREAKING.
- Stare wersje w cache kasuje sam Claude Code; narzędzie porządkuje tylko wpisy (Aneks B).
- Plan PANEL_CODEX jest wstrzymany; pakietu `relai-codex-panel` i marketplace `relai-codex-dev` nie ruszasz.
- **Granica:** to ostatni etap. Nowe funkcje, poprawki spoza przenosin i sprawy z „Świadomie odłożone”, które nie są opisane niżej, zostają poza nim.

## Stan wyjściowy (co realnie zastajesz po E4)

Wydana wersja to 4.2.1 (`eef1f42`). Na `main` stoją niewydane zmiany E2, E3 i E4. **`main` nie jest wypchnięty:** `origin/main` to `ad5c352` ze starym układem. Push udostępnia nowy układ nowym instalacjom, więc idzie razem z wydaniem.

```
plugin/                                 # warstwa wykonawcza; instalacja z gita: 603 pliki, 5,8 MB
.claude-plugin/marketplace.json         # relai: "./plugin"
.agents/plugins/marketplace.json        # Codex: local "./plugin" (E4)
plugin/core/tools/release-check.js      # raport wydania; 0 czerwonych po E4
plugin/core/tools/release-verify.js     # weryfikacja wydania po publikacji (--sesja)
plugin/core/process/install-entries.js  # wpisy instalacji (E2), jeszcze niewydane
```

- **Propozycje numerów z raportu** (FAKT 2026-12-29): `relai` 4.3.0, `relai-panel` 0.28.2, `relai-mods` 0.7.0.
- **Polecenia ze starą ścieżką w żywych dokumentach** (FAKT 2026-12-29, wzorzec `node …core/` i `node …adapters/`): `docs/INSTALACJA.md` 6, `docs/KOMENDY.md` 3, `docs/PRZEWODNIK.md` 2, `docs/STATE.md`, `docs/zasoby/PANEL_RELAI/DESIGN.md` i `docs/zasoby/film/README.md` po 1.
  Wzorzec nie łapie samych ścieżek w tekście; te są w `README.md`, `docs/ARTEFAKTY.md`, `docs/PRZENOSNOSC.md` i w plikach `plugin/`.
- **Codex Łukasza** stoi na 4.2.1 z GitHuba. Po każdej aktualizacji jego hooki trzeba zaakceptować od nowa (P-110).

**Czego jeszcze nie ma (zakres tego etapu):** żywych dokumentów z nowymi ścieżkami, testu odwołań, notatek wydania, wydania i aktualizacji na maszynie Łukasza.

**Zasady do doczytania z `docs/LEKCJE.md` (pełne brzmienie):** 2, 4, 5, 10, 14; lekcje L-0435, L-0449, L-0450.
**Ryzyka etapu:** I1 i I2 z tabeli skrótu startu; R7 z sekcji 7 planu.

## Zakres etapu

> **Katalog roboczy tego etapu: `.claude/relai/work/LEKKA_INSTALACJA/E5/`.** Wszystko tymczasowe — skrypty
> pomiarowe, materiał testowy, wyjścia narzędzi, pobrane paczki — powstaje tam. Artefakt, który
> z natury musi leżeć **poza** projektem (`%TEMP%`, katalog domowy, klon cudzego repozytorium),
> wpisujesz do wpisu dziennika **z nazwy**, a jego nazwę zaczynasz od slugu projektu.

1. **Dokumenty instalacji:** `README.md`, `docs/INSTALACJA.md` — nowe ścieżki, zdanie o korzeniu pluginu dla Codeksa, ponowna instalacja w Cursorze i akceptacja hooków w Codeksie po aktualizacji.
2. **Pozostałe żywe dokumenty:** `docs/KOMENDY.md`, `docs/PRZEWODNIK.md` (drzewo katalogów, pre-commit), `docs/PRZENOSNOSC.md`, `docs/STATE.md`, `docs/ARTEFAKTY.md` (kolumna „Plik”), `docs/zasoby/PANEL_RELAI/DESIGN.md`, `docs/zasoby/film/README.md`, `site/README.md`.
3. **Teksty w `plugin/`:** `plugin/adapters/codex/README.md` (wstęp, „Weryfikacja”, zdanie o zaufaniu hooków), `plugin/adapters/cursor/README.md` (odnośniki do `PRZENOSNOSC.md`), `plugin/core/README.md`, komunikat `plugin/core/guardrails/pre-commit.js`, nagłówek `install-precommit.js`,
   reguła `plugin/adapters/cursor/rules/relai-guardrails.mdc`. Tekst komendy albo skilla zmieniony w adapterze Claude Code → `node plugin/adapters/codex/generate-skills.js`. Ścieżka wewnątrz pluginu (`core/…` liczona od jego korzenia) jest poprawna i zostaje.
4. **Test odwołań:** żadne polecenie w żywym dokumencie nie prowadzi do nieistniejącego pliku; kontrola pozytywna na podłożonej starej ścieżce. Najpierw sprawdź, czy istniejący test odwołań da się rozszerzyć. Nowy plik testu dostaje wiersz w `docs/TESTY.md`.
5. **`docs/ARTEFAKTY.md`:** wiersz dla każdego zmienionego artefaktu (raport wydania to sprawdza).
6. **Notatki wydania:** lżejsza instalacja z liczbami, porządek we wpisach, sekcje „Codex” i „Cursor” ze zdaniami z `POMIAR_E4.md`.
7. **Wydanie przez `/relai-release`:** pytanie o numer, podbicia, `history.md`, commit, push, tagi i wydania — każdy krok zewnętrzny po osobnym „tak”.
8. **Po wydaniu, na maszynie Łukasza:** `plugin update` w zakresie `user` i lokalnie w tym repo (P-062), `release-verify.js --sesja`, waga nowej wersji w cache poniżej 10 MB, świeża sesja z kompletem komend, skilli i hooków. Każda zmiana po „tak”.
9. **Bramki z `STATUS.md`:** przycisk „Posprzątaj” w kokpicie `relai-mods` i Codex Łukasza po aktualizacji (`codex plugin marketplace upgrade`, `/hooks`).
10. **Ryzyka:** I1 i I2 rozstrzygnięte wynikiem z punktów 7 i 8.

## Weryfikacja (wszystkie punkty muszą przejść)

Każdy punkt Weryfikacji, który przeszedł, odhaczasz w `PROMPT_ETAP_5.md` (`- [ ]` → `- [x]`)
zaraz po jego sprawdzeniu, nie na końcu etapu; punkt, który nie przeszedł, zostaje pusty.

- [x] Model sesji ma klasę `strong` albo wyższą; `git status --short` przed pracą pokazuje najwyżej `.claude/launch.json`.
- [x] Test odwołań zielony, a podłożona stara ścieżka daje czerwień; dziennik, archiwa i zamknięte plany bez zmian (`git diff --stat`).
- [x] Polecenia z `docs/INSTALACJA.md` i obu README adapterów uruchomione dosłownie na projekcie próbnym w katalogu roboczym.
- [x] `node plugin/core/tools/validate-adapters.js` i `node plugin/adapters/codex/generate-skills.js --verify` → kod 0.
- [x] Testy: jednostkowe sekcji z `test-scope.js plan` (zdanie „Zakres testów: …” przed pierwszą komendą, każdy przebieg z `record`); `test-scope.js check` z kodem 0.
- [x] Numer wydania wybrany przez Łukasza, cytat we wpisie.
- [x] `node plugin/core/tools/release-check.js --json --skrot --rev <tag> --wydanie` → 0 czerwonych; push przeszedł przez `pre-push`.
- [x] `node plugin/core/tools/release-verify.js --sesja` → kod 0; katalog nowej wersji w cache poniżej 10 MB, bez `docs/` i `site/`.
- [x] Aktualizacja z 4.2.1 na maszynie Łukasza: świeża sesja ma 16 komend, 4 skille, 4 agentów i linię `[RelAI session-context]`.
- [x] Bramki manualne z `STATUS.md` rozstrzygnięte przez Łukasza, słowa zacytowane.
- [x] Wpis w `docs/DZIENNIK.md` na końcu sekcji „Wpisy”, z podpisem i cytatami każdego „tak”.
- [x] Pełny zestaw jednostkowy raz, przed commitem wydania: `test-scope.js plan --zamkniecie`, komendy z wyniku z `record`. Zastana czerwień: Film, jedna porażka (test muzyki, brak `node_modules` w `docs/zasoby/film/zrodla`);
      każda inna porażka nie przechodzi.
- [x] Katalog roboczy `.claude/relai/work/LEKKA_INSTALACJA/E5/` przejrzany raportem (`node .claude/relai/tools/clean-work.js raport`; otwarty etap raport pomija —
      wtedy `find`/`du`) i skasowany po „tak”; liczby przed i po we wpisie. Artefakty spoza katalogu wypisane z nazwy z tym, co się z nimi stało.

## Na koniec (rytuał obowiązkowy — bez niego etap nie jest ukończony)

To ostatni etap planu: po krokach 1 i 1a zamiast kroków 2–5 idzie sekwencja zamknięcia planu z `plan-closing.md` skilla `relai-planning`.

1. `docs/plany/LEKKA_INSTALACJA/STATUS.md`: E5 → `ZREALIZOWANY <data>`, linia w dzienniku wdrożenia.
1a. Katalog roboczy `.claude/relai/work/LEKKA_INSTALACJA/E5/` — raport, „tak”, kasowanie; liczby przed i po do wpisu, artefakty spoza katalogu z nazwy.
2. `docs/DZIENNIK.md`: wpis zamykający „dowiezione vs plan” z częścią etapową, podpis `Autor: RelAI (Opus 5.6) + Lukasz`; przegląd ryzyk; lekcje i pułapki.
3. Bramki manualne i odnogi planu rozstrzygnięte przez człowieka — przed zapisaniem gdziekolwiek, że plan jest zrealizowany.
4. `docs/STATE.md`, status planu `ZREALIZOWANY`, folder planu do `docs/archiwum/plany/`, linki przepięte, linia „Aktywny plan” w `CLAUDE.md`.
5. Następnego promptu nie ma; w jego miejsce jedno pytanie o następcę planu. Czeka plan USPRAWNIENIA_PANELU, do odbioru i zamknięcia.
6. Commit — propozycja, conventional po angielsku.
