# PROMPT_ETAP_1 — Próba: kopia skilla w trzech narzędziach

Plan: SLOWNIK_RZEMIOSLA • Etap: **E1 z E5** • Wygenerowano: 2026-12-28 (autor: Sonnet 5.6, przy akceptacji planu) • Wykonawca: **Opus 5.6 w Claude Code** (D-85), `/effort high`

> **Kontrola modelu:** ten etap wymaga modelu klasy **strong**; w tym narzędziu: **Opus 5.6** (lista modeli z dnia
> `2026-12-21`). Zanim cokolwiek zapiszesz, sprawdź klasę modelu tej sesji na liście `.claude/relai/MODELE-claude-code.md`
> (kolejność klas: `cheap` < `balanced` < `strong`). Model słabszej klasy → zatrzymaj się przed pierwszym zapisem i poproś
> użytkownika o przełączenie; ta sama albo wyższa klasa → pracuj i powiedz o różnicy jednym zdaniem; modelu nie ma na liście
> → napisz jego nazwę, wymaganą klasę i datę listy, bez blokady — decyzja należy do użytkownika. Zalecany poziom `/effort`:
> `high` (od tego pomiaru zależy, czy plan w ogóle idzie dalej, a instrument łatwo daje fałszywy wynik).

**Bramka przed startem:** plan rusza po całym planie NOWY_WYGLAD. Jeśli `docs/plany/NOWY_WYGLAD/STATUS.md` (albo jego kopia
w archiwum) nie ma statusu `ZREALIZOWANY`, powiedz o tym i zapytaj, czy ruszać wcześniej. Bez „tak” nie zapisujesz nic.

## Co przeczytać na start (w tej kolejności)

| Plik | Po co |
|---|---|
| `CLAUDE.md` | reguły procesu i sekcja niemutowalna |
| `docs/plany/SLOWNIK_RZEMIOSLA/PLAN.html` | sekcje 4–8: wybrany wariant, katalogi kopii, ryzyka R1, R4, R5, przypadki brzegowe |
| `docs/LEKCJE.md` | wyłącznie pełne brzmienie zasad 4, 5, 9 i 13 |
| `C:/Users/Lukasz/.agents/skills/craft-anchors/SKILL.md` i `references/` | materiał próbnej kopii (tylko odczyt, oryginału nie ruszasz) |
| `.claude/relai/work/SLOWNIK_RZEMIOSLA/proba/wyzwalacze.py` | wzór sesji pomiarowej; leży w głównym drzewie `C:/Users/Lukasz/Desktop/RelAI`, poza gitem |
| `docs/PULAPKI.md` | P-002, P-024, P-080: prompt przez stdin, która binarka, czego `claude -p` nie zapisze |
| `adapters/claude-code/hooks/session-context.js`, `adapters/codex/hooks/session-context.js`, `adapters/cursor/hooks/session-context.js` | kształt wyjścia hooków, do których E2 podłączy kopiowanie |

W trakcie etapu doczytujesz to, czego zadanie wymaga; lista wyżej to lektura startowa.

## Decyzje już podjęte — nie otwierasz ich ponownie

- **Wariant A:** kopia skilla w katalogu skilli projektu, nie piąty skill pluginu i nie osobny plugin (PLAN, sekcja 4; wybór Łukasza 2026-12-28).
- Kopia ma własny `.gitignore` z `*` i plik-znacznik RelAI; źródłem prawdy jest wiersz `Słownik rzemiosła` w `docs/USTAWIENIA.md` (PLAN, sekcja 5).
- Pytanie o komponent: raz na projekt, w kreatorze osobno po trzech pytaniach startowych (aneks do D-20 dopiero w E3).
- Treść skilla zostaje; jest neutralna, bez prywatnego gustu Łukasza (PLAN, sekcja 2).
- Pomiary `claude -p` wyłącznie na subskrypcji, nigdy przez płatne API.
- **Granica:** w tym etapie nie powstaje kod w `core/` ani w `adapters/`, żadnych pytań w komendach i żadnej zmiany w prywatnej kopii skilla. Mechanizm to E2, pytanie i przełącznik E3, pomiar wyzwalania E4, usunięcie prywatnej kopii E5.

## Stan wyjściowy (stan z 2026-12-28; sprawdź go na starcie)

RelAI 4.0.0. Skill `craft-anchors` nie istnieje w repo. Plan i ten prompt leżą na gałęzi `claude/hopeful-euclid-e886fb`;
jeśli `main` ich nie ma, powiedz o tym przed startem.

```
C:/Users/Lukasz/.agents/skills/craft-anchors/    SKILL.md + 7 plików references/; prywatne źródło
C:/Users/Lukasz/.claude/skills/craft-anchors     dowiązanie do katalogu wyżej
core/process/bundled-skills.js                   4 skille dołączane do Codeksa i Cursora (bez zmian w tym planie)
adapters/*/hooks/session-context.js              hooki startu trzech adapterów
```

Z dokumentacji, do potwierdzenia pomiarem:

- Claude Code obserwuje katalogi skilli w trakcie sesji; wyszukiwanie skilli zwykle kończy się przed hookiem `SessionStart`, a pole
  `hookSpecificOutput.reloadSkills: true` każe przeskanować je po hooku. Nie wiadomo, co dzieje się, gdy `.claude/skills/` nie istniało.
- W Claude Code skill osobisty wygrywa z projektowym o tej samej nazwie. Prywatna kopia przysłoni więc próbną, dlatego próbna ma inną nazwę.
- Worktree bez `.claude/skills/` ładuje skille projektu z głównego drzewa (Claude Code 2.1.277 i nowsze).
- Codex czyta `.agents/skills/` w katalogu roboczym i w korzeniu repo oraz `~/.agents/skills/`.
- Cursor: strona `cursor.com/docs/context/skills` przekierowuje na `docs.grok.com`; według niej czytane są `.cursor/skills/`,
  `.agents/skills/`, a dla zgodności także `.claude/skills/`. Traktuj to jako niepewne.

Na tej maszynie: Claude Code 2.1.355 i Codex 0.179.0 w PATH, Cursor zainstalowany jako aplikacja, `agent` (CLI Cursora) nieobecny.

**Czego jeszcze nie ma (to jest zakres tego etapu):** dowodu, że kopia położona w projekcie jest widoczna i używana w każdym
z trzech narzędzi, oraz ostatecznej listy katalogów dla E2.

**Zasady do doczytania z `docs/LEKCJE.md` (pełne brzmienie):** 4, 5, 9, 13.
**Ryzyka etapu:** SR1 (kopia niewidoczna w pierwszej turze) — wiersz w tabeli skrótu startu; R4 i R5 z planu.

## Zakres etapu

**Katalog roboczy tego etapu: `.claude/relai/work/SLOWNIK_RZEMIOSLA/E1/`.** Skrypty pomiarowe i wyjścia narzędzi powstają tam.
Projekty próbne muszą leżeć **poza** repozytorium RelAI (inaczej dziedziczą jego `CLAUDE.md` i skille): `%TEMP%/relai-slownik-e1-*`,
każdy z własnym `git init`, wypisane z nazwy w dzienniku.

1. **Próbna kopia** — `craft-anchors-proba`: pliki skilla ze zmienioną nazwą w `name`, z `.gitignore` z `*` w katalogu skilla
   (dokładnie ten kształt, który dostaną ludzie). Kontrola: nazwa widoczna w liście skilli sesji, a nie tylko plik na dysku.
2. **Claude Code, hook startu** — próbny plugin przez `--plugin-dir` z hookiem `SessionStart`, który tworzy kopię. Cztery warianty:
   `.claude/skills/` istnieje / nie istnieje × z `reloadSkills` / bez. W każdym: czy skill jest na liście i czy pierwsza prośba
   o obraz go wywołuje. Kontrola pozytywna: kopia położona przed startem sesji musi wyjść jako widoczna.
3. **Claude Code, w trakcie sesji i w worktree** — kopia utworzona i skasowana w środku sesji (droga przycisku z E3); świeży
   `git worktree add` i worktree utworzony przez aplikację desktop (ten drugi jako prośba do człowieka, z gotową instrukcją).
4. **Codex** — `codex debug prompt-input` i jedna sesja `codex exec`: kopia w `.agents/skills/`, także utworzona przez hook startu
   w tej samej sesji; drugi przebieg z kopią obecną przed startem.
5. **Cursor** — przygotuj trzy projekty próbne (kopia tylko w `.cursor/skills/`; tylko w `.claude/skills/`; w obu i w `.agents/skills/`)
   i instrukcję dla człowieka: co otworzyć, co wpisać, co spisać. Wynik od człowieka albo adnotacja „niesprawdzone w Cursorze”.
6. **`docs/plany/SLOWNIK_RZEMIOSLA/POMIAR_E1.md`** — tabela wariant → wynik → dowód (wersja narzędzia, komenda, liczba przebiegów),
   a na końcu: katalog docelowy per narzędzie, reguła dla Cursora przy dwóch kopiach, czy `reloadSkills` jest potrzebne.
7. **Bramka planu:** Claude Code ma widzieć i umieć wywołać kopię w pierwszej turze w obu wariantach katalogu (z `reloadSkills`
   dozwolonym). Nie przechodzi → **stop**: nie domykasz etapu jako zielonego, pokazujesz wynik i proponujesz aneks (kopia
   commitowana do projektu albo wariant B).

## Weryfikacja (wszystkie punkty muszą przejść)

Każdy punkt Weryfikacji, który przeszedł, odhaczasz w `PROMPT_ETAP_1.md` (`- [ ]` → `- [x]`) zaraz po jego sprawdzeniu, nie na
końcu etapu; punkt, który nie przeszedł, zostaje pusty.

- [ ] Kontrola pozytywna instrumentu: kopia położona przed startem jest na liście skilli i sesja ją wywołuje; bez kopii nazwy na liście nie ma.
- [ ] `POMIAR_E1.md` ma wynik dla czterech wariantów hooka startu, dla tworzenia i kasowania w trakcie sesji oraz dla świeżego worktree.
- [ ] Codex: wynik z `codex debug prompt-input` i z sesji, dla kopii sprzed startu i z hooka.
- [ ] Cursor: wynik od człowieka albo jawne „niesprawdzone w Cursorze” z powodem i etapem, w którym da się go sprawdzić (E4).
- [ ] Rozstrzygnięcie bramki planu zapisane jednym zdaniem w `POMIAR_E1.md`: przechodzi / nie przechodzi.
- [ ] Prywatna kopia nietknięta: lista plików i sumy `~/.agents/skills/craft-anchors` takie same przed i po.
- [ ] `git status --short` pokazuje tylko dokumenty (`docs/`), zero zmian w `core/` i `adapters/`.
- [ ] Wpis w `docs/DZIENNIK.md` dopisany na końcu sekcji „Wpisy”, z autorem w nagłówku.
- [ ] Pełny zestaw jednostkowy raz, przed commitem: `node .claude/relai/tools/test-scope.js plan --zamkniecie`, komendy z wyniku z `record`; gdy `plan` nie zleca nic dla samych dokumentów, powiedz to wprost.
- [ ] Katalog roboczy `.claude/relai/work/SLOWNIK_RZEMIOSLA/E1/` przejrzany raportem (`node .claude/relai/tools/clean-work.js raport`)
      i skasowany po „tak”, liczby przed i po we wpisie; projekty `%TEMP%/relai-slownik-e1-*`, próbny plugin i wpisy zaufania
      w konfiguracji Codeksa/Cursora wypisane z nazwy i posprzątane. Materiału próby z `work/SLOWNIK_RZEMIOSLA/proba/` i `SLOWNIK.md` nie kasujesz.

## Na koniec (rytuał obowiązkowy — bez niego etap nie jest ukończony)

1. `docs/plany/SLOWNIK_RZEMIOSLA/STATUS.md`: E1 → ZREALIZOWANY (data), E2 → GOTOWY DO STARTU, linia w dzienniku wdrożenia; link
   do `PROMPT_ETAP_2.md` po kroku 5.
1a. Katalog roboczy E1 — raport, „tak”, kasowanie; liczby przed i po do wpisu z kroku 2, artefakty z `%TEMP%` z nazwy.
2. `docs/DZIENNIK.md`: wpis (Zrobione / Zweryfikowane — jak dokładnie / Świadomie odłożone / Do zrobienia przez człowieka), podpis
   `Autor: RelAI (<model>) + Lukasz`; ryzyko SR1 w tabeli ryzyk zaktualizowane wynikiem; lekcje do `docs/LEKCJE.md`, a to, czego
   nauczyłeś się o skillach w Codeksie i Cursorze — do `docs/PULAPKI.md`.
3. Bramki manualne: pozycje „Do zrobienia przez człowieka” → sekcja „Bramki manualne” w `STATUS.md`, status `OTWARTA`.
4. `docs/STATE.md` — stan planu jednym zdaniem (plik stoi na progu 300 linii, nie dokładaj więcej).
5. **Wygeneruj `PROMPT_ETAP_2.md`** wg `SPEC_PROMPT_ETAPU.md`: PLAN sekcje 5–8 (mechanizm kopii), katalogi z `POMIAR_E1.md`,
   realny stan repo i lekcje z E1.
6. Commit — propozycja: `docs(plan): measure the craft-anchors copy in three tools`.
