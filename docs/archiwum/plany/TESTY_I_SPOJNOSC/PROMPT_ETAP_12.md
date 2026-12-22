# PROMPT_ETAP_12 — Wydanie 3.12.0, test skoku i zamknięcie planu

Plan: TESTY_I_SPOJNOSC • Etap: **E12 z E15** (ostatni w kolejności: E13 → E10 → E14 → E11 → E15 → E12; Aneks H) • Wygenerowano: 2026-12-22 (autor: Opus 5.6, w rytuale „Na koniec" etapu E11; stan zaktualizowany w rytuale E15) • Wykonawca: **Opus 5.6 w Claude Code** (D-85, świeże sesje) — `/effort medium`

> **Kontrola modelu:** ten etap wymaga modelu klasy **strong**; w tym narzędziu: **Opus 5.6** (lista
> modeli z dnia `2026-12-22`). Zanim cokolwiek zapiszesz, sprawdź klasę modelu tej sesji na liście
> `.claude/relai/MODELE-claude-code.md` (kolejność klas: `cheap` < `balanced` < `strong`). Model
> słabszej klasy → zatrzymaj się przed pierwszym zapisem i poproś użytkownika o przełączenie; ta sama
> albo wyższa klasa → pracuj i powiedz o różnicy jednym zdaniem; modelu nie ma na liście → napisz
> jego nazwę, wymaganą klasę i datę listy, bez blokady — decyzja należy do użytkownika. Zalecany
> poziom `/effort`: `medium` (tabela etapów planu, wiersz E12; to także punkt startowy modelu z listy).

## Co przeczytać na start (w tej kolejności)

| Plik | Po co |
|---|---|
| wyjście `node .claude/relai/tools/start-digest.js` | rytuał startu: stan po E15, ryzyka, indeks „Zasad aktywnych” |
| `CLAUDE.md` | reguły procesu i sekcja niemutowalna — ładuje harness, nie czytasz drugi raz |
| `docs/plany/TESTY_I_SPOJNOSC/STATUS.md` | tabela etapów (E11 i E15 mają być `ZREALIZOWANY`) i sekcja „Bramki manualne”: pozycje `OTWARTA` blokują zamknięcie planu |
| `docs/plany/TESTY_I_SPOJNOSC/PLAN.html` | wiersz E12 w sekcji 6 i „E12 +1” w Aneksie D, wiersz „Migracje” w sekcji weryfikacji, ryzyka 8 i 19, trzy ostatnie decyzje w sekcji 9 (porządki w `~/.claude`, aneks do LEKKA_INSTALACJA, Cursor i panel). Plik duży: Grep po frazie, odczyt zakresami |
| `docs/DZIENNIK.md` | wyłącznie wpisy z 2026-12-22 o E10, E14, E11 i E15 — sekcje „Świadomie odłożone” |
| `effort/README.md` | 66 l.; zachowanie moda po E15 — źródło opisu w `plugin.json`, marketplace i na stronie |
| `docs/LEKCJE.md` | pełne brzmienie zasad 2, 5, 7, 10 i 14 oraz L-0385 i L-0386 |
| `.claude/commands/relai-release.md` | 180 l.; procedura wydania, każdy krok zewnętrzny po osobnym „tak” |
| `adapters/claude-code/commands/relai-update.md` | tabela stanu docelowego i wyrównanie listy modeli |
| `docs/plany/LEKKA_INSTALACJA/PROMPT_ETAP_1.md` i jego `STATUS.md` | miejsca liczone na drzewie v3.10.0 — materiał aneksu |
| `docs/PULAPKI.md` | P-005 (sekwencja wydania), P-062 (zakres `user` i lokalny), P-080 (sesje `/relai-update` robi człowiek) |

W trakcie etapu doczytujesz to, czego zadanie wymaga; lista wyżej to lektura startowa. Polecenia Bash
bez gołego `cd`. Dokument `.md` zmieniasz wyłącznie Edit/Write. Skrypt z wyrażeniem regularnym albo
ścieżką Windows piszesz narzędziem Write. `record` tylko po komendzie z wyniku `plan`.

## Decyzje już podjęte — nie otwierasz ich ponownie

- **Publikacja krok po kroku** (`/relai-release`): commit wydania, tag, push i wydanie na GitHubie
  dopiero po osobnym „tak”; dotarcie potwierdzasz plikiem instalacji, nie komunikatem CLI (zasada 10).
- **`/relai-update` opisuje stan docelowy**, nie kroki między wersjami (plan, ryzyko 19).
- **Przydział modeli** D-95 i **pierwszeństwo RelAI** D-94 — bez zmian w tym etapie.
- **Próg wieku listy i nakładki: 30 dni**, z datą sprawdzenia (Aneks E).
- **Porządki w `~/.claude`:** etap oddaje wyłącznie listę propozycji. Żadnego pliku użytkownika nie
  zmieniasz; zmiany robi człowiek plik po pliku (plan, sekcja 9).
- **LEKKA_INSTALACJA:** plan zamrożony, więc zmiana bazy idzie datowanym aneksem, po wydaniu 3.12.0.
- **Granica zakresu:** Cursor dalej bez reguły zakresu, pierwszeństwa i sekcji kolizji. E1 planu
  LEKKA_INSTALACJA, poprawka hooka `journal-signature` i mod `relai-model-router` (P-067) są poza
  etapem — w razie potrzeby odnoga (`/relai-branch`).

## Stan wyjściowy (co realnie zastajesz po E15)

RelAI **3.11.1** wydany 2026-12-22 (tag `v3.11.1`). Zmiany E10, E14, E11 i E15 leżą w repozytorium, niewydane.
`release-check.js` proponuje rdzeń 3.12.0 (minor). Z modów zmienił się tylko `relai-effort` (0.2.1, własny
tag `relai-effort-v0.2.1`): przed commitem E15 narzędzie proponowało 0.2.2, a commit `feat(effort): …`
podnosi propozycję do minor, czyli 0.3.0 (P-081); numer odczytujesz z raportu, nie z tego zdania.

```
core/process/env-collisions.js                 # E11: kolizje z otoczeniem; kody 0/1/2/3 w nagłówku
core/process/session-signals.js                # NARZEDZIA: env-collisions.js jedzie do projektów
adapters/claude-code/commands/relai-audit.md   # E11: Krok 3a (mapa testów, kolizje), wersja 3
docs/ZGODNOSC.md                               # E11: strona zgodności, K1–K11; bez numeru wersji
adapters/claude-code/MODELE.md                 # E10: pole effort, data sprawdzenia; E14: adnotacja Opus 5.6
adapters/claude-code/agents/*.md               # E14: model i effort (D-95)
adapters/claude-code/skills/relai-core/history.md   # ostatni wpis: 3.11.1 — brak 3.12.0
core/templates/SPEC_KOMENDY.md                 # wiersz /relai-audit: „raport w dwóch częściach” — nieaktualne po E11
docs/plany/LEKKA_INSTALACJA/                   # PROMPT_ETAP_1 liczy pomiar na drzewie v3.10.0
effort/                                        # E15: próg 600, cztery odpowiedzi, limit czasu, start etapu, panel
effort/.claude-plugin/plugin.json              # opis sprzed E15 („before a main chat turn”) i numer 0.2.1
.claude-plugin/marketplace.json                # ten sam stary opis relai-effort
core/panel/commands.mjs                        # formularz i karta relai-effort sprzed E15: bez mute, unmute, back,
                                               # threshold N, timeout N; opis komendy przypina mod-forms.test.js
```

**Czego jeszcze nie ma (to jest zakres tego etapu):** wpisu 3.12.0 w historii i numerów wydania; testu
skoku; wydania; aneksu do LEKKA_INSTALACJA; listy propozycji porządków w `~/.claude`; zamknięcia planu.

**Zasady do doczytania z `docs/LEKCJE.md` (pełne brzmienie):** 2, 5, 7, 10, 14.
**Ryzyka etapu:** M5, TS12, ZT1, ZT2, I1 (wiersze w tabeli skrótu startu); ryzyka 8 i 19 planu.

## Zakres etapu

**Katalog roboczy tego etapu: `.claude/relai/work/TESTY_I_SPOJNOSC/E12/`.** Wszystko tymczasowe —
skrypty, wyjścia narzędzi, notatki z prób — powstaje tam. Artefakt, który z natury musi leżeć **poza**
projektem (kopie fixtury w `%TEMP%`, worktree), wpisujesz do wpisu dziennika **z nazwy**, a jego nazwę
zaczynasz od `relai-e12-…`.

0. **Krok ⚑ — jedno pytanie do człowieka przed zmianą plików**, części:
   - numer wydania rdzenia (propozycja: 3.12.0) i moda `relai-effort` (propozycja z raportu, oczekiwane 0.3.0);
   - formularz `relai-effort` w panelu (`core/panel/commands.mjs`): dodać nowe akcje przed wydaniem czy
     odłożyć. Dodanie zmienia kopie rdzenia we wszystkich modach, więc każdy z nich wymagałby wydania;
     wszystkie nowe akcje mają już przyciski w panelu samego moda (propozycja: odłożyć);
   - wiersz `/relai-audit` w `core/templates/SPEC_KOMENDY.md`: poprawić przed wydaniem (propozycja),
     bo generowana ściąga projektu mówi o dwóch częściach raportu, a po E11 są trzy;
   - kto i kiedy wykonuje interaktywne sesje `/relai-update` z punktu 2 (P-080);
   - ostrzeżenia `modele-wiek` zastane w E11 (próg 30 dni): lista Codeksa 108 dni, lista Cursora 109 dni,
     `nakladka-openai.md` 89 dni — odświeżyć przed wydaniem (zgoda na sieć) czy wydać z ostrzeżeniem;
   - Cursor i panel (plan, sekcja 9): plan, odnoga czy odrzucić.
1. **Treść wydania:** wpis 3.12.0 w `adapters/claude-code/skills/relai-core/history.md` (E10, E14, E11),
   nowy opis `relai-effort` w `effort/.claude-plugin/plugin.json` i w `.claude-plugin/marketplace.json`,
   tabela stanu docelowego w `relai-update.md`, numery wersji według `/relai-release`, wpisy
   `docs/ARTEFAKTY.md`, kopie Codeksa (`node adapters/codex/generate-skills.js`).
2. **Test skoku** na kopiach fixtury w `%TEMP%`: 3.10.0 → 3.12.0 jednym skokiem, 3.11.1 → 3.12.0
   i 3.10.0 → 3.11.1 → 3.12.0. Wiersze ustawień po skoku i po dwóch krokach mają być takie same.
   Próba w kopii ze starszą listą modeli rozstrzyga też otwartą bramkę „zapis listy po »tak«”.
3. **Wydanie** frazą „gotowi do wydania?” (`/relai-release`): rdzeń i mod `relai-effort` z własnym tagiem,
   potem `release-verify.js --sesja` dla obu. Po aktualizacji moda na maszynie Łukasza sprawdź bramkę
   „`/relai-effort on`” ze `STATUS.md`: mod był wyłączony na czas próby w E15.
4. **Aneks do LEKKA_INSTALACJA** — po wydaniu: nowe drzewo bazowe (tag i commit 3.12.0), waga i liczba
   plików zmierzone na nim, nowe pliki dla mapy wydania; `PROMPT_ETAP_1.md` tamtego planu
   przepisany na ten stan, wpis w jego `STATUS.md`.
5. **Lista propozycji porządków w `~/.claude`** z wyniku `env-collisions.js` i `docs/ZGODNOSC.md`: plik,
   linia, propozycja, skutek dla projektów bez RelAI. Odczyt obejmuje zgoda z kroku ⚑ E11. Lista trafia
   do człowieka w rozmowie i do wpisu dziennika; plików nie zmieniasz.
6. **Zamknięcie planu** sekwencją z `relai-planning` (`plan-closing.md`).

## Weryfikacja (wszystkie punkty muszą przejść)

Każdy punkt Weryfikacji, który przeszedł, odhaczasz w `PROMPT_ETAP_12.md` (`- [ ]` → `- [x]`)
zaraz po jego sprawdzeniu, nie na końcu etapu; punkt, który nie przeszedł, zostaje pusty.

- [x] Krok ⚑ rozstrzygnięty przed zmianą plików, odpowiedzi w sekcji „Bramki manualne” `STATUS.md`.
- [x] Test skoku: `diff` wierszy `docs/USTAWIENIA.md` kopii po jednym skoku i po dwóch krokach jest
      pusty poza datami; kopia 3.11.1 → 3.12.0 ma marker `Wersja RelAI: 3.12.0`.
      (Jedna różnica poza datami: próg `Lista modeli` 30 i 7 dni, przyjęta przez Łukasza jako zamierzona
      — `STATUS.md`, „Bramki manualne”.)
- [x] Kopia po aktualizacji ma `.claude/relai/tools/env-collisions.js`, a `/relai-audit` pokazuje w niej
      sekcję kolizji. Model sesji odczytany z `init` (L-0385).
- [x] Testy: jednostkowe sekcji dotkniętych zmianą z `test-scope.js plan` (zdanie „Zakres testów: …”
      przed pierwszą komendą, ocena wpływu zgodnie z werdyktem `Delegacja:`, każdy przebieg z `record`).
- [x] `node core/tools/validate-adapters.js` → 0; `node adapters/codex/generate-skills.js --verify`
      → spójne; `test-scope.js check` → 0; `release-check.js` bez błędów przed publikacją.
- [x] Wydanie opublikowane po osobnych „tak”; `release-verify.js --sesja` zgodne z plikiem instalacji.
- [x] Aneks w planie LEKKA_INSTALACJA ma datę i numer commita bazy, a w jego `PROMPT_ETAP_1.md` nie
      zostało `v3.10.0` jako drzewo pomiaru.
- [x] Lista porządków przekazana człowiekowi; suma kontrolna plików `.md` odczytanych z `~/.claude`
      przed i po taka sama.
- [x] Wpis zamykający w `docs/DZIENNIK.md` na końcu sekcji „Wpisy”, z autorem i częścią „dowiezione vs
      plan”; `docs/STATE.md` zaktualizowany.
- [x] Pełny zestaw jednostkowy raz, przed commitem wydania: `test-scope.js plan --zamkniecie`, komendy
      z wyniku z `record`; wszystko zielone.
- [x] Katalog roboczy `.claude/relai/work/TESTY_I_SPOJNOSC/E12/` przejrzany raportem
      (`node .claude/relai/tools/clean-work.js raport`) i skasowany po „tak"; liczby przed i po
      w sekcji „Zweryfikowane" wpisu. Artefakty poza tym katalogiem (`%TEMP%/relai-e12-…`) wypisane
      z nazwy razem z tym, co się z nimi stało.

## Na koniec (rytuał obowiązkowy — bez niego etap nie jest ukończony)

To ostatni etap planu: punkty 2–5 wykonujesz raz, w sekwencji zamknięcia planu (D-36,
`plan-closing.md`), a nie osobno za etap.

1. `docs/plany/TESTY_I_SPOJNOSC/STATUS.md`: E12 → `ZREALIZOWANY <data>`, linia w dzienniku wdrożenia.
1a. Katalog roboczy `.claude/relai/work/TESTY_I_SPOJNOSC/E12/` — raport, „tak”, kasowanie; liczby
   przed i po do wpisu zamykającego, artefakty z `%TEMP%` z nazwy.
2. `docs/DZIENNIK.md`: jeden wpis zamykający (dowiezione vs plan oraz cztery sekcje szablonu dla E12),
   podpis `Autor: RelAI (Opus 5.6) + Lukasz`; tabela ryzyk (ZT1–ZT4, TS12), lekcje do `docs/LEKCJE.md`.
3. Bramki manualne: każda pozycja `OTWARTA` ze `STATUS.md` rozstrzygnięta z człowiekiem albo świadomie
   przeniesiona do `docs/STATE.md`. To punkt blokujący: idzie przed zdaniem, że plan jest zrealizowany.
4. `docs/STATE.md`, folder planu do `docs/archiwum/plany/`, przepięte linki, linia „Aktywny plan”
   w `CLAUDE.md` i `AGENTS.md`; jedno pytanie o następcę (kandydat: LEKKA_INSTALACJA).
5. Następnego promptu w tym planie nie ma; w jego miejsce wchodzi przepisany `PROMPT_ETAP_1.md`
   planu LEKKA_INSTALACJA (zakres, punkt 4).
6. Commit — propozycja, conventional message po angielsku (np. `docs(plan): close TESTY_I_SPOJNOSC,
   rebase LEKKA_INSTALACJA on 3.12.0`), z linią `Co-Authored-By`; commit wydania osobno, według
   `/relai-release`.
