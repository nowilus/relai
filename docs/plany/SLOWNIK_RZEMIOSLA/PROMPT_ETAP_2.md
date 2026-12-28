# PROMPT_ETAP_2 — Skill w repo i kopia w projekcie sterowana jednym wierszem

Plan: SLOWNIK_RZEMIOSLA • Etap: **E2 z E5** • Wygenerowano: 2026-12-28 (autor: Opus 5.6, w rytuale „Na koniec” etapu E1) • Wykonawca: **Opus 5.6 w Claude Code** (D-85), `/effort high`

> **Kontrola modelu:** ten etap wymaga modelu klasy **strong**; w tym narzędziu: **Opus 5.6** (lista modeli z dnia
> `2026-12-21`). Zanim cokolwiek zapiszesz, sprawdź klasę modelu tej sesji na liście `.claude/relai/MODELE-claude-code.md`
> (kolejność klas: `cheap` < `balanced` < `strong`). Model słabszej klasy → zatrzymaj się przed pierwszym zapisem i poproś
> użytkownika o przełączenie; ta sama albo wyższa klasa → pracuj i powiedz o różnicy jednym zdaniem; modelu nie ma na liście
> → napisz jego nazwę, wymaganą klasę i datę listy, bez blokady — decyzja należy do użytkownika. Zalecany poziom `/effort`:
> `high` (kod usuwa katalogi w cudzych projektach i zmienia kształt wyjścia hooka startu, więc pomyłka dotyka każdego użytkownika).

## Co przeczytać na start (w tej kolejności)

| Plik | Po co |
|---|---|
| `CLAUDE.md` | reguły procesu i sekcja niemutowalna |
| `docs/plany/SLOWNIK_RZEMIOSLA/POMIAR_E1.md` | zmierzone katalogi, `reloadSkills`, luka pierwszej tury w Codeksie, reguła dla Cursora |
| `docs/plany/SLOWNIK_RZEMIOSLA/PLAN.html` | sekcje 5–8: elementy mechanizmu, ryzyka R2, R4, R6, przypadki brzegowe |
| `docs/LEKCJE.md` | wyłącznie pełne brzmienie zasad 4, 5, 7, 9, 14 i 15 |
| `core/process/session-signals.js` | `provisionTemplates`, `provisionTools`, `odcisk`, `globalSettingsText`: wzór kopiowania i odczytu ustawień |
| `adapters/claude-code/hooks/session-context.js`, `adapters/codex/hooks/session-context.js`, `adapters/cursor/hooks/session-context.js` | miejsca podpięcia |
| `C:/Users/Lukasz/.agents/skills/craft-anchors/` | źródło treści skilla (tylko odczyt) |

W trakcie etapu doczytujesz to, czego zadanie wymaga; lista wyżej to lektura startowa.

## Decyzje już podjęte — nie otwierasz ich ponownie

- **Wariant A:** kopia skilla w katalogu skilli projektu (PLAN, sekcja 4). Bramka po E1 przeszła, plan idzie dalej bez aneksu.
- Źródło w `core/optional-skills/craft-anchors/`, poza `plugin.json` i poza `BUNDLED_SKILL_NAMES`.
- Źródłem prawdy jest wiersz `Słownik rzemiosła` / `Craft vocabulary` z wartością `włączony` / `wyłączony` (`on` / `off`) na początku komórki; wiersz projektu wygrywa z globalnym.
- Kopia ma `.gitignore` z `*` i plik-znacznik RelAI z sumą źródła. Nadpisujesz i usuwasz **wyłącznie** katalog ze znacznikiem.
- Katalogi: Claude Code `.claude/skills/`, Codex `.agents/skills/`, Cursor `.cursor/skills/` (Cursor tylko z odczytu kodu).
- `reloadSkills: true` w Claude Code jest potrzebne zawsze, gdy hook zmienił kopię (E1: 6 z 6 z polem, 0 z 6 bez).
- Pomiary `claude -p` wyłącznie na subskrypcji, nigdy przez płatne API.
- **Granica:** pytanie o komponent, frazy, `/relai-update`, specyfikacje i przycisk w panelu to E3; pomiar samoczynnego włączania i Cursor na żywo to E4; README, wydanie i usunięcie prywatnej kopii to E5.

## Stan wyjściowy (stan z 2026-12-28, po E1; sprawdź go na starcie)

RelAI 4.1.0, gałąź `main`. W E1 powstały tylko dokumenty.

```
core/process/session-signals.js                    provisionTemplates i pokrewne; kopia także w .claude/relai/tools/
core/process/bundled-skills.js                     cztery skille dołączane do Codeksa i Cursora; skillFiles() listuje pliki skilla
core/tools/skill-metadata.js, validate-adapters.js kontrola metadanych skilli
core/tools/release-map.json, core/MANIFEST.json    mapa wydania i manifest rdzenia
adapters/claude-code/hooks/session-context.js      onSessionStart oddaje dziś ZWYKŁY TEKST na stdout
adapters/codex/hooks/session-context.js            oddaje JSON hookSpecificOutput.additionalContext
adapters/cursor/hooks/session-context.js           oddaje JSON { continue, additional_context }
```

**Czego jeszcze nie ma (to jest zakres tego etapu):** `core/optional-skills/`, rozpoznania wiersza ustawień, kopiowania i usuwania
ze znacznikiem, narzędzia włącz/wyłącz oraz podpięcia do trzech hooków.

Co E1 mówi o kodzie, który piszesz:

- Hook Claude Code musi przejść na JSON, żeby oddać `reloadSkills`. Cały dotychczasowy tekst idzie wtedy do `additionalContext`;
  dowodzisz, że sesja dostaje go w całości, a nie skróconego.
- W Codeksie kopia z hooka jest widoczna od następnej tury albo startu, nie od pierwszej tury.
- Worktree w Claude Code dziedziczy skill z głównego drzewa, ale nie może czytać jego `references/`. Kopia powstaje w każdym worktree osobno i lista pokazuje wtedy jedną pozycję.
- Kopia zrobiona w środku sesji, gdy `.claude/skills/` nie było przy starcie, wymaga `/reload-skills` albo nowej sesji. Narzędzie ma to powiedzieć.
- Skill osobisty `craft-anchors` Łukasza przysłania projektowy o tej nazwie. Na żywo mierzysz z `--setting-sources project,local`.

**Zasady do doczytania z `docs/LEKCJE.md` (pełne brzmienie):** 4, 5, 7, 9, 14, 15.
**Ryzyka etapu:** SR2 (nadpisanie albo skasowanie cudzego skilla) — wiersz w tabeli skrótu startu; R4 i R6 z planu.

## Zakres etapu

**Katalog roboczy tego etapu: `.claude/relai/work/SLOWNIK_RZEMIOSLA/E2/`.** Projekty próbne poza repozytorium: `%TEMP%/relai-slownik-e2-*`,
każdy z własnym `git init`, wypisane z nazwy w dzienniku.

1. **`core/optional-skills/craft-anchors/`** — treść skilla z jedną zmianą: krok czytający dziennik sesji Codeksa poza projektem dostaje
   wyjście „brak dostępu → powiedz i idź dalej” (zasada 9). Kontrola, że nie ma w nim prywatnych preferencji. Wpis w `docs/ARTEFAKTY.md`.
2. **Moduł rdzenia w `core/process/`** — odczyt wiersza (projekt, potem globalne; wartość nierozpoznana → cisza), kopia, odświeżenie, usunięcie.
   Zwraca, co zrobił: utworzona / odświeżona / usunięta / bez zmian / cudzy katalog. Źródło trzymane także w `.claude/relai/`, żeby narzędzie działało bez katalogu pluginu.
3. **Narzędzie włącz/wyłącz** w `core/process/`, prowizjonowane do `.claude/relai/tools/` — zapisuje wiersz i od razu robi albo usuwa kopię.
4. **Trzy hooki `session-context.js`** — uzgodnienie kopii z wierszem; Claude Code z `reloadSkills`; Cursor bez drugiej kopii, gdy kopia RelAI
   jest już w `.agents/skills/`. Tryb gościa, folder spoza RelAI i brak wiersza: zero działania i zero znaków.
5. **Kontrole i mapy** — `core/MANIFEST.json`, `core/tools/release-map.json`, walidator metadanych skilla (opis ≤ 1 024 znaki), `docs/TESTY.md`.
6. **Testy** — każdy przypadek brzegowy z sekcji 8 planu, w tym dowód negatywny: własny `craft-anchors` bez znacznika zostaje bajt w bajt.
7. **`docs/plany/LEKKA_INSTALACJA/STATUS.md`** — jedna uwaga do przyszłego aneksu: `core/optional-skills/` jedzie do `plugin/` (R6).

## Weryfikacja (wszystkie punkty muszą przejść)

Każdy punkt Weryfikacji, który przeszedł, odhaczasz w `PROMPT_ETAP_2.md` (`- [ ]` → `- [x]`) zaraz po jego sprawdzeniu, nie na
końcu etapu; punkt, który nie przeszedł, zostaje pusty.

- [x] Testy jednostkowe sekcji z `test-scope.js plan` (Rdzeń procesu, Adapter Codex, Adapter Cursor, Spójność adapterów) zielone, każdy przebieg z `record`; nowe testy najpierw czerwone na zaślepce.
- [x] Dowód negatywny SR2: katalog `craft-anchors` bez znacznika ma te same sumy po „włączony”, po „wyłączony” i po starcie sesji w trzech adapterach.
- [x] Claude Code na żywo, `--plugin-dir` z tym drzewem: wiersz „włączony” → skill na liście i wywołany w pierwszej turze, także bez `.claude/skills/` i w świeżym worktree; „wyłączony” → kopii i pozycji nie ma.
- [x] Kontekst startu Claude Code dociera w całości po przejściu na JSON: ta sama treść przed i po, porównana z transkryptu.
- [x] Projekt bez wiersza: wyjście każdego z trzech hooków identyczne jak przed zmianą, co do treści.
- [x] Codex: `codex debug prompt-input` pokazuje kopię po uruchomieniu hooka; pierwsza tura opisana wprost jako luka.
- [x] `git status` projektu próbnego nie pokazuje kopii.
- [x] Walidatory zielone: `node core/tools/validate-adapters.js` i `node core/tools/release-check.js` bez pliku poza mapą.
- [x] Bramka manualna z E1: worktree utworzony przez aplikację desktop sprawdzony przez człowieka albo adnotacja, dlaczego nie.
      Adnotacja 2026-12-28: niesprawdzone. Sesje aplikacji ładują zainstalowane RelAI 4.1.0, które nie ma jeszcze kopii skilla; bramka przeniesiona do E5, po wydaniu.
- [x] Prywatna kopia `~/.agents/skills/craft-anchors` nietknięta: sumy takie same przed i po.
- [x] Pełny zestaw jednostkowy raz, przed commitem: `node .claude/relai/tools/test-scope.js plan --zamkniecie`, komendy z wyniku z `record`.
- [x] Katalog roboczy `.claude/relai/work/SLOWNIK_RZEMIOSLA/E2/` przejrzany raportem (`node .claude/relai/tools/clean-work.js raport`)
      i skasowany po „tak”, liczby przed i po we wpisie; projekty `%TEMP%/relai-slownik-e2-*` wypisane z nazwy i posprzątane.

## Na koniec (rytuał obowiązkowy — bez niego etap nie jest ukończony)

1. `docs/plany/SLOWNIK_RZEMIOSLA/STATUS.md`: E2 → ZREALIZOWANY (data), E3 → GOTOWY DO STARTU, linia w dzienniku wdrożenia; link do `PROMPT_ETAP_3.md` po kroku 5.
1a. Katalog roboczy E2 — raport, „tak”, kasowanie; liczby przed i po do wpisu z kroku 2, artefakty z `%TEMP%` z nazwy.
2. `docs/DZIENNIK.md`: wpis (Zrobione / Zweryfikowane — jak dokładnie / Świadomie odłożone / Do zrobienia przez człowieka), podpis
   `Autor: RelAI (<model>) + Lukasz`; ryzyko SR2 w tabeli ryzyk; lekcje do `docs/LEKCJE.md`, pułapki do `docs/PULAPKI.md`.
3. Bramki manualne: pozycje „Do zrobienia przez człowieka” → sekcja „Bramki manualne” w `STATUS.md`.
4. `docs/STATE.md` — stan planu jednym zdaniem (plik stoi na progu 300 linii).
5. **Wygeneruj `PROMPT_ETAP_3.md`** wg `SPEC_PROMPT_ETAPU.md`: pytanie i przełącznik, z realnych nazw modułu i narzędzia z E2.
6. Commit — propozycja: `feat(core): optional craft-anchors skill copied into the project on request`.
