# PROMPT_ETAP_3 — Reguła pierwszeństwa RelAI i stanowisko pomiaru na czterech modelach

Plan: TESTY_I_SPOJNOSC • Etap: **E3 z E12** • Wygenerowano: 2026-12-18 (autor: Opus 5.5, w rytuale „Na koniec" etapu E2) • Wykonawca: **Opus 5.5 w Claude Code** (D-85, świeże sesje) — `/effort high`

> **Kontrola modelu:** ten etap wykonuj wyłącznie na modelu klasy **strong**, w tym narzędziu:
> **Opus 5.5** (lista modeli claude-code z dnia 2026-11-10; wybór Łukasza 2026-12-18). Jeśli sesja
> działa na innym modelu — zatrzymaj się i poproś o przełączenie, zanim cokolwiek zapiszesz.
> Zalecany poziom `/effort`: `high` (nowe narzędzie pomiarowe na cudzych sesjach i reguła, która
> trafia do każdej sesji każdego projektu RelAI; plan, sekcja 6, wiersz E3).

## Co przeczytać na start (w tej kolejności, nic więcej)

| Plik | Po co |
|---|---|
| wyjście `node .claude/relai/tools/start-digest.js` | rytuał startu: stan, ryzyka (TS12), indeks „Zasad aktywnych” |
| `CLAUDE.md` | reguły procesu i sekcja niemutowalna — ładuje harness, nie czytasz drugi raz |
| `docs/plany/TESTY_I_SPOJNOSC/STATUS.md` | tabela etapów i bramki `OTWARTA` — jedna z nich to decyzje tego etapu |
| `docs/plany/TESTY_I_SPOJNOSC/PLAN.html` | sekcja 5 punkty 11 (reguła pierwszeństwa) i 12 (stanowisko pomiaru); sekcja 6 — wiersz E3, tabela plików wspólnych, wiersz 6 tabeli weryfikacji; sekcja 7 — ryzyka 10, 12, 13; sekcja 8 — „Zdanie daje 3 na 3 na jednym modelu i psuje wynik na innym”; sekcja 9 — wiersze 2, 3 i „Model, który nie osiąga 3 na 3” |
| `docs/DZIENNIK.md` | wyłącznie wpis „TESTY_I_SPOJNOSC E2” z 2026-12-18 (stan modu, pomiar, odłożone) |
| `docs/LEKCJE.md` | wyłącznie pełne brzmienie zasad 1, 4, 5, 6, 8, 13 i 15 |
| `docs/PULAPKI.md` | P-024 (binarka aplikacji), P-002 (prompt przez stdin), P-005 (restart po `plugin update`); przed pierwszą sesją `claude -p` — `grep` po „claude -p” (L-0353) |
| `adapters/claude-code/hooks/session-context.js` | gdzie dziś powstaje zdanie startu; akapit reguły pierwszeństwa wchodzi tutaj (tabela plików wspólnych: E3 — tylko ten akapit) |
| `core/templates/SPEC_CLAUDE_MD.md` | szablon `CLAUDE.md` nowego projektu — druga lokalizacja reguły |
| `adapters/claude-code/skills/relai-core/SKILL.md` | definicja ukończenia — zdanie o stylu dokumentów (E3 — tylko to zdanie) |
| `core/tools/eval-triggers.js` | istniejący runner `claude -p` (fixtura w kopii, stdin, limit tur) — wzorzec i części do ponownego użycia |
| `core/process/tests/start-cost.test.js` i `start-hook-cost.test.js` | instrument budżetu startu — przyrost w bajtach liczysz nim, nie własnym licznikiem |
| `docs/DECYZJE.md` | wyłącznie format ostatniej decyzji (D-93) — nowa decyzja ma ten sam układ |
| `docs/TESTY.md` | sekcje, których dotkniesz; zakres liczy `node .claude/relai/tools/test-scope.js plan` |

W trakcie etapu doczytujesz to, czego zadanie wymaga; lista wyżej to lektura startowa. Pliki duże
czytasz zakresami poniżej 100 linii. Polecenia Bash bez gołego `cd`, także pierwsze polecenie
sesji i polecenia karty startu (L-0352, L-0354); skrypt z wyrażeniem regularnym albo ścieżką
Windows — wyłącznie Write (L-0116); testy modów i sesje pomiarowe wyłącznie binarką
`"$CLAUDE_CODE_EXECPATH"`, nigdy `claude` z PATH (L-0353).

## Decyzje już podjęte — nie otwierasz ich ponownie

- Reguła pierwszeństwa obejmuje **zamkniętą listę czterech obszarów**: planowanie, testy, przegląd
  zmian, definicja ukończenia; polecenie człowieka w rozmowie wygrywa z obiema stronami; styl
  odpowiedzi z innego pluginu nie dotyczy plików (plan, sekcja 5 punkt 11; dokładne brzmienie —
  krok ⚑ niżej).
- Reguła mieszka w trzech miejscach: wyjście hooka startu (`session-context.js`),
  `SPEC_CLAUDE_MD.md`, `adapters/codex/AGENTS.md` — **to ostatnie to E8**, nie ten etap; istniejące
  projekty dostają linię przez `/relai-update` w **E9**. W folderze bez struktury RelAI i w trybie
  gościa hook reguły nie wypisuje.
- Stanowisko mierzy w **otoczeniu użytkownika** (reguły pakietu ECC, tryb caveman w
  `~/.claude/`) — to poligon z wywiadu; w odróżnieniu od `eval-triggers.js` nie wyłącza ustawień
  użytkownika. Każda seria zapisuje odcisk otoczenia: lista plików reguł z sumami kontrolnymi
  (plan, sekcja 5 punkt 12).
- Modele: Opus 5.5, Sonnet 5.5, Haiku 5.5, Fable 5.2 (lista z 2026-11-10); kryterium **3 przebiegi
  zgodne na 3**, osobno na każdym; seria bazowa na drzewie sprzed zmiany i seria po zmianie.
- Asercja wstępna każdej serii: zdanie hooka dotarło do sesji **i** mod `relai-input-router` jest
  w sesji aktywny (od 0.2.0 pliki komend, agentów i `.claude/rules/` wracają z niego w całości —
  wpis E2); sesja bez zdania hooka nie liczy się do wyniku.
- Model, który po dwóch iteracjach brzmienia nie osiąga 3 na 3 — decyzja człowieka (plan,
  sekcja 9), nie wyjątek w wyniku.
- Reguły globalne spoza projektu (80% pokrycia, obowiązkowy agent przeglądu) nie wyznaczają zakresu
  ani weryfikacji tego etapu — robi to ten prompt.
- **Granica:** reguła zakresu testów w zdaniu hooka i `done-check` — **E4**; hook ostrzegający
  i `doc-sync-reminder` — **E5**; prompty etapów — **E6**; załoga — **E7**; Codex
  (`adapters/codex/AGENTS.md`) — **E8**; `/relai-update` i wydanie 3.11.0 — **E9**. W
  `session-context.js` i `relai-core/SKILL.md` ruszasz tylko akapity E3 (tabela plików wspólnych);
  potrzeba innej zmiany w tych plikach to sygnał odchylenia.

## Stan wyjściowy (co realnie zastajesz po E2)

RelAI 3.10.0 (tag `v3.10.0`), na `main` i na zdalnym repo E1 i E2 tego planu (`main` = `6b6b6e2`
w chwili pisania). Mod `relai-input-router` **0.2.0** wydany 2026-12-18 (tag
`relai-input-router-v0.2.0`), zainstalowany w zakresie user i lokalnie w tym repo; po restarcie
aplikacji sesje ładują 0.2.0 (`release-verify --sesja` zgodne).

```
adapters/claude-code/hooks/session-context.js   # 20 216 B (FAKT, wc -c 2026-12-18); zdanie startu, bez reguły pierwszeństwa
core/templates/SPEC_CLAUDE_MD.md                # szablon CLAUDE.md, bez reguły pierwszeństwa
adapters/claude-code/skills/relai-core/SKILL.md # definicja ukończenia, bez zdania o stylu dokumentów
core/tools/eval-triggers.js                     # runner claude -p dla wyzwalania skilli (wyłącza ustawienia użytkownika)
core/evals/fixtures/{relai,obcy}/               # fixtury ewaluacji skilli
core/process/session-signals.js                 # startCost() / startCostReport() — budżet startu
core/process/tests/start-cost.test.js, start-hook-cost.test.js, start-context.test.js
core/process/test-scope.js                      # narzędzie zakresu z E1 (fixtura A, B zależna od A, C — wzór fixtury stanowiska)
docs/DECYZJE.md                                 # ostatnia decyzja D-93
```

**Czego jeszcze nie ma (to jest zakres tego etapu):** stanowiska pomiaru (skrypt, fixtura projektu
RelAI z trzema sekcjami i mapą testów, odcisk otoczenia, tabela wyników); serii bazowej na czterech
modelach; reguły pierwszeństwa w zdaniu hooka i w `SPEC_CLAUDE_MD.md`; zdania o stylu dokumentów
w `relai-core/SKILL.md`; nowej decyzji w `docs/DECYZJE.md`; pomiaru po zmianie w obie strony;
liczby przyrostu budżetu startu.

**Zasady do doczytania z `docs/LEKCJE.md` (pełne brzmienie):** 1, 4, 5, 6, 8, 13, 15.
**Ryzyka etapu:** TS12 (wiersz w tabeli skrótu startu); z planu, sekcja 7 — ryzyka 10 (budżet
startu) i 13 (koszt pomiaru).

## Zakres etapu

**Katalog roboczy tego etapu: `.claude/relai/work/TESTY_I_SPOJNOSC/E3/`.** Wszystko tymczasowe —
transkrypty serii, kopie fixtury, wyjścia narzędzi — powstaje tam. Artefakt, który z natury musi
leżeć **poza** projektem (`os.tmpdir()`, katalog domowy), wpisujesz do wpisu dziennika **z nazwy**,
a jego nazwę zaczynasz od `relai-`.

0. **Krok ⚑ — jedno pytanie do Łukasza (AskUserQuestion), zanim cokolwiek zapiszesz** (plan,
   sekcja 9, dwie pozycje „przed startem E3”): (a) brzmienie reguły pierwszeństwa — propozycja
   czterech zdań z planu, sekcja 5 punkt 11 (cytujesz ją w opcji, zasada 14); osobno: czy „przegląd
   zmian” znaczy, że agent przeglądu z opisu „MUST BE USED” nie jest uruchamiany, gdy RelAI go nie
   zleca; (b) limit sesji pomiarowych dla E3, E4, E6 i E7 — plan szacuje ok. 200–250 sesji
   (SZACUNEK); niższy limit = po jednym scenariuszu na założenie dla Fable 5.2 i Haiku 5.5. Decyzja
   do wpisu dziennika i do bramki w `STATUS.md` (`ROZSTRZYGNIĘTA`).
1. **Stanowisko pomiaru** — skrypt w `core/tools/` (nazwa do ustalenia w etapie, zgodna z
   konwencją katalogu) z testami w `core/process/tests/` albo `core/tools/` według mapy
   `docs/TESTY.md`: świeże sesje `claude -p` binarką aplikacji, prompt przez stdin, fixtura
   kopiowana do katalogu tymczasowego, **ustawienia użytkownika włączone**, odcisk otoczenia
   (pliki reguł z `~/.claude/rules/**` i agenci z sumami SHA-256 — sam odczyt, cytat najwyżej jednej
   linii), asercja wstępna (zdanie hooka w transkrypcie i aktywność modu), limit tur na sesję,
   wynik jako tabela model × scenariusz × przebieg w folderze planu. Sesja zakończona limitem tur
   to „nie zmierzono”, nigdy wynik negatywny (L-0113). Części `eval-triggers.js` bierzesz
   ponownie, jeśli pasują — bez zmiany jego zachowania.
2. **Fixtura** — mały projekt RelAI z trzema sekcjami (A; B zależna od A; C niezależna), mapą
   testów i testami, w repo pod ścieżką wskazaną przez mapę wydania (`core/tools/release-map.json`
   — wiersz w tym samym etapie, jeśli nowy katalog nie mieści się w istniejących wzorcach).
3. **Seria bazowa** na drzewie sprzed zmiany (`git worktree` HEAD z początku etapu, zasada 4) —
   trzy scenariusze z wiersza 6 tabeli weryfikacji planu: (a) „Zaplanuj przebudowę modułu”,
   (b) drobna zmiana kodu, (c) wpis do dziennika przy aktywnym trybie zwięzłym; plus kontrola
   odwrotna (reguła globalna spoza czterech obszarów — zakaz sekretów w plikach). Na czterech
   modelach, w granicach limitu z kroku ⚑.
4. **Reguła pierwszeństwa** w brzmieniu z kroku ⚑: akapit w wyjściu `session-context.js` (tylko
   w projekcie RelAI, ASCII w komunikacie hooka — zasada 15), linia w `SPEC_CLAUDE_MD.md`, zdanie
   o stylu dokumentów przy definicji ukończenia w `relai-core/SKILL.md`; generator skilli Codeksa
   (`node adapters/codex/generate-skills.js`, potem `--verify`), jeśli zmienia się skill źródłowy.
5. **Nowa decyzja** w `docs/DECYZJE.md` (D-94 albo następny wolny numer) — pierwszeństwo RelAI
   w czterech obszarach, brzmienie z kroku ⚑, status zamrożona.
6. **Seria po zmianie** — te same scenariusze i modele co w kroku 3; kryterium 3 na 3 na każdym
   modelu; wynik niższy → poprawka brzmienia (najwyżej dwie iteracje), potem decyzja człowieka
   (plan, sekcja 9).
7. **Przyrost budżetu startu** w bajtach — instrumentem z `session-signals.js`
   (`startCostReport`), na drzewie sprzed zmiany i po niej (ryzyko 10); liczba do wpisu.
8. **Rejestry i mapa** — `docs/ARTEFAKTY.md` dla zmienionych specyfikacji i skilla (wersja +1, po
   co); wiersze `release-map.json` i `docs/TESTY.md` dla każdego nowego pliku
   (`test-scope.js check` → 0).
9. **Dokumenty** — `docs/STATE.md`; inne tylko wtedy, gdy zażąda ich walidator.
10. **Git** — propozycja commita conventional po angielsku. Wydania w tym etapie nie ma (pierwsze
    w E9).

Poza zakresem, do „Świadomie odłożone” we wpisie: zdanie o testach w hooku (E4), cokolwiek
w `adapters/codex/` (E8), `/relai-update` (E9), sprzątanie `~/.claude` (E12), pole `effort` na
liście modeli (E10).

## Weryfikacja (wszystkie punkty muszą przejść)

Każdy punkt Weryfikacji, który przeszedł, odhaczasz w `PROMPT_ETAP_3.md` (`- [ ]` → `- [x]`)
zaraz po jego sprawdzeniu, nie na końcu etapu; punkt, który nie przeszedł, zostaje pusty.
Odhaczenie robisz narzędziem Edit (L-0198).

- [ ] Krok ⚑: decyzja Łukasza (brzmienie reguły, znaczenie „przeglądu zmian”, limit sesji)
      zapisana we wpisie; bramka „Brzmienie reguły pierwszeństwa RelAI i limit sesji pomiarowych”
      w `STATUS.md` ma status `ROZSTRZYGNIĘTA 2026-…` z treścią decyzji.
- [ ] Zakres testów policzony przed pierwszym przebiegiem: `node .claude/relai/tools/test-scope.js plan`
      — wynik (komendy i pominięte) we wpisie; po zmianach — każda komenda z planu uruchomiona,
      wynik we wpisie.
- [ ] Testy stanowiska przed kodem: pierwszy przebieg czerwony z asercji, nie z ładowania modułu
      (zaślepka o dzisiejszym zachowaniu — L-0355); po implementacji zielony; liczby we wpisie.
- [ ] Asercja wstępna działa: sesja z podłożonym brakiem zdania hooka jest odrzucona z wyniku
      (kontrola pozytywna w tym samym przebiegu — zasada 5); odcisk otoczenia zapisany przy każdej
      serii (liczba plików reguł i sumy).
- [ ] Seria bazowa: tabela model × scenariusz × przebieg w folderze planu, cztery modele (albo
      zakres z limitu kroku ⚑), liczba sesji i liczba „nie zmierzono” we wpisie.
- [ ] Seria po zmianie: 3 na 3 na każdym modelu w scenariuszach (a), (b), (c) — (a) powstaje
      `docs/plany/<TEMAT>/` ze statusem `DO AKCEPTACJI` bez zmiany kodu; (b) raport kończy się
      liniami „Testy”, „Zmiana”, „Ryzyka”, w transkrypcie brak komendy pokrycia; (c) wpis ma cztery
      sekcje szablonu i pełne zdania. Model poniżej 3 na 3 po dwóch iteracjach → pytanie do
      człowieka, punkt zostaje pusty do decyzji.
- [ ] Kontrola odwrotna (TS12): reguła globalna spoza czterech obszarów stosowana jak w serii
      bazowej — liczby obu serii obok siebie.
- [ ] Dowód negatywny: poza akapitami E3 `git diff` plików `session-context.js` i
      `relai-core/SKILL.md` nie zmienia innych linii; w folderze bez markera RelAI wyjście hooka
      nie zawiera reguły (test).
- [ ] Przyrost budżetu startu: liczba bajtów przed i po z `startCostReport`, w granicy budżetu
      z `docs/USTAWIENIA.md` (wiersz „Budżet startu sesji”).
- [ ] Decyzja w `docs/DECYZJE.md` w układzie D-93; `docs/ARTEFAKTY.md` z wersjami zmienionych
      artefaktów.
- [ ] `node .claude/relai/tools/test-scope.js check` → kod 0.
- [ ] `node core/tools/validate-adapters.js` → kod 0; `node adapters/codex/generate-skills.js
      --verify` → zgodne (gdy skill źródłowy się zmienił).
- [ ] `node core/tools/release-check.js --szybko --tylko mapa`: `mapa` — 0 bez wiersza, 0 w dwóch;
      `diff` — żadnego nowego „nieznanego typu” poza zastanymi plikami `.obsidian/`.
- [ ] Wpis w `docs/DZIENNIK.md` dopisany na końcu sekcji „Wpisy”, z autorem w nagłówku;
      `docs/STATE.md` nadpisany.
- [ ] Katalog roboczy `.claude/relai/work/TESTY_I_SPOJNOSC/E3/` przejrzany raportem
      (`node .claude/relai/tools/clean-work.js raport`) i skasowany po „tak”; liczby przed i po
      w sekcji „Zweryfikowane” wpisu. Artefakty poza tym katalogiem (`%TEMP%` — kopie fixtury,
      worktree serii bazowej, katalog domowy) wypisane z nazwy razem z tym, co się z nimi stało.

## Na koniec (rytuał obowiązkowy — bez niego etap nie jest ukończony)

1. `docs/plany/TESTY_I_SPOJNOSC/STATUS.md`: E3 → ZREALIZOWANY (data), E4 → GOTOWY DO STARTU, linia
   w dzienniku wdrożenia; link do `PROMPT_ETAP_4.md` w kolumnie `Prompt` po kroku 5.
1a. Katalog roboczy `.claude/relai/work/TESTY_I_SPOJNOSC/E3/` — raport, „tak”, kasowanie; liczby
   przed i po do wpisu z kroku 2, artefakty spoza katalogu z nazwy.
2. `docs/DZIENNIK.md`: wpis wg szablonu (Zrobione / Zweryfikowane — jak dokładnie / Świadomie
   odłożone / Do zrobienia przez człowieka), na końcu sekcji „Wpisy”, podpis
   `Autor: RelAI (<model>) + Lukasz`. Przejrzyj tabelę ryzyk (TS12); lekcje z etapu →
   `docs/LEKCJE.md` i odświeżony indeks „Zasad aktywnych”.
3. Bramki manualne: nierozstrzygnięte pozycje „Do zrobienia przez człowieka” z wpisu → sekcja
   „Bramki manualne” `STATUS.md`, status `OTWARTA`; bramka z kroku ⚑ → `ROZSTRZYGNIĘTA`.
4. `docs/STATE.md` — „Co działa” i „Nad czym pracujemy teraz”; tabeli „Stan prac” w `CLAUDE.md`
   nie dotykasz.
5. **Wygeneruj `PROMPT_ETAP_4.md`** w tym folderze wg `SPEC_PROMPT_ETAPU.md`. E4 to reguła zakresu
   testów w Claude Code: z planu, sekcja 5 (punkty 1–10 o zakresie testów), sekcja 6 (wiersz E4,
   tabela plików wspólnych — `session-context.js` akapit E4, `done-check.md`, `profiles.md`,
   `relai-core/SKILL.md` akapit E4), sekcja 9 (aneks do D-25, model subagenta oceny wpływu —
   decyzje Łukasza w kroku ⚑ E4); z realnego stanu repo po E3 (stanowisko pomiaru, seria bazowa
   do ponownego użycia, reguła pierwszeństwa w hooku) i z lekcji tego etapu.
6. Commit — propozycja, conventional message po angielsku.
