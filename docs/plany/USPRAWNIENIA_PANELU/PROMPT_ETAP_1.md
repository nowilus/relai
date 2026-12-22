# PROMPT_ETAP_1 — Klikanie i komunikaty: panel mówi prawdę i robi rzecz raz

Plan: USPRAWNIENIA_PANELU • Etap: **E1 z E7** • Wygenerowano: 2026-12-22 (autor: Opus 5.6, przy akceptacji planu) • Wykonawca: **Opus 5.6 w Claude Code** (klasa `strong`), świeże sesje — `/effort medium`

> **Kontrola modelu:** ten etap wymaga modelu klasy **strong**; w tym narzędziu: **Opus 5.6** (lista
> modeli z dnia `2026-12-21`). Zanim cokolwiek zapiszesz, sprawdź klasę modelu tej sesji na liście
> `.claude/relai/MODELE-claude-code.md` (kolejność klas: `cheap` < `balanced` < `strong`). Model
> słabszej klasy → zatrzymaj się przed pierwszym zapisem i poproś użytkownika o przełączenie; ta sama
> albo wyższa klasa → pracuj i powiedz o różnicy jednym zdaniem; modelu nie ma na liście → napisz
> jego nazwę, wymaganą klasę i datę listy, bez blokady — decyzja należy do użytkownika. Zalecany
> poziom `/effort`: `medium` (poprawki są opisane co do miejsca w kodzie, a dowodem jest test).

## Co przeczytać na start (w tej kolejności)

| Plik | Po co |
|---|---|
| wyjście `node .claude/relai/tools/start-digest.js` | rytuał startu: stan, ryzyka, indeks „Zasad aktywnych” |
| `docs/plany/USPRAWNIENIA_PANELU/PLAN.html` | sekcje 2, 5 (lista znalezisk przy E1), 6 (wiersz E1), 7 (R1, R3, R5) i 8. Pierwsze linie to osadzone fonty: szukaj `id="s2"` i czytaj zakresami |
| `docs/plany/USPRAWNIENIA_PANELU/ROZPOZNANIE/C_kod.md` | C1-1…C1-4, C1-8…C1-10, C1-14, C1-15, C1-17, C1-18, C1-22; C2 pkt 2 i 3; C6 (zgodność wsteczna) |
| `docs/plany/USPRAWNIENIA_PANELU/ROZPOZNANIE/B_ux.md` | wiersze 5, 13 i 19 tabeli B3 |
| `docs/plany/USPRAWNIENIA_PANELU/ROZPOZNANIE/A_mozliwosci.md` | A1b (`immediate`, wynik `command.run`), A2 pkt 1 i 4 |
| `panel/hooks/card-answer.ts`, `panel/hooks/launch.ts` | odpowiedź na kartę i teksty startu nowej sesji |
| `panel/hooks/register.tsx` | linie 370–415 (`sent`, `say`), 520–755 (progi, kroki karty, sprzątanie, załoga), 808–856 (komendy), 900–968 (rysowanie i przyciski) |
| `panel/hooks/pane-parts.tsx` (60–90, 183–200), `panel/hooks/band.tsx` (90–115), `panel/hooks/pane-help.tsx` (48–100), `panel/hooks/pane-map.tsx` (320–340) | linia wyniku, karta na pasku, frazy, pole modelu |
| `core/panel/decisions.mjs` (225–370, 385–484), `core/panel/commands.mjs` (50–90, 201), `core/panel/phrases.mjs` | model i etap na karcie, szkic załogi, formularze, frazy |
| `docs/LEKCJE.md` | pełne brzmienie zasad 3, 4, 5, 7 i 14 |
| `docs/PULAPKI.md` | P-017, P-020, P-022, P-024, P-045 |

W trakcie etapu doczytujesz to, czego zadanie wymaga; lista wyżej to lektura startowa.

## Decyzje już podjęte — nie otwierasz ich ponownie

- Wariant A: przebudowa z zakładką „Teraz”, poprzedzona poprawkami (plan, sekcja 4; wybór Łukasza 2026-12-22).
- Panel działa na Claude Code od 2.1.295. W tym etapie nie wchodzi żaden element ani prop nowszy niż ta
  wersja, a `$` nie idzie do funkcji z innego pliku: przed 2.1.299 moduł by się nie załadował (sekcja 5, pkt 8).
- Karta z ostrzeżeniem ma na pasku „Zobacz” zamiast „Tak”; karta bez ostrzeżeń działa z paska jak dziś.
- Frazy, które zmieniają projekt, dostają kartę Tak/Nie. Tylko czytające („kontynuujemy pracę”, „sprawdź status”)
  idą jednym kliknięciem. Fraza spoza znanych dostaje kartę (sekcja 8).
- Drugie „Tak” nic nie robi i nie pokazuje błędu. Karta zamkniętego etapu znika z wyjaśnieniem (sekcja 8).
- Ocena modelu na karcie idzie po klasach, tak samo jak w `CLAUDE.md` i w bramce wyżej.
- Kształt plików czytanych przez inne mody się nie zmienia (raport C, C6). Nazwa `relai-panel` i znacznik
  `--zgoda-panelu` zostają, bo czyta je `relai-effort` i `/relai-stage`.
- **Granica:** cennik, pomiary, dokumenty i szybkość to E2; próba na żywo E3; stałe miejsce na kartę i wynik,
  słownictwo i podział `register.tsx` E4; nowy układ E5 i E6; angielski E7. Wersji nie podbijasz
  i niczego nie wydajesz: wydanie 1 kończy E2.

## Stan wyjściowy (co realnie zastajesz)

`relai-panel` 0.25.0 wydany 2026-12-22 (tag `relai-panel-v0.25.0`, commit `73be2af`), po nim tylko commity
dokumentów. Kod panelu bez zmian od tagu. Testy moda: 234 z 234; testy rdzenia panelu: 273 z 273 (22 grudnia).

```
panel/hooks/register.tsx       # 1157 linii: stan, hooki, akcje, rysowanie
panel/hooks/card-answer.ts     # answerCard: „Tak”/„Nie”, bez sprawdzenia, czy karta nadal czeka
panel/hooks/launch.ts          # openedWords: „Otwarto nową sesję…”, „Aplikacja otwiera…”
panel/hooks/pane-parts.tsx     # DONE = /^(Wysłano|Zapisano)/, sentLine z ✓ albo ✗
panel/hooks/band.tsx           # karta na pasku: „Tak” i „Nie” bez faktów
panel/types/index.d.ts         # kontrakt $.state; sent: string
panel/hooks/core/*.mjs         # kopie z core/panel/ — zmieniasz źródło i kopiujesz synchronizatorem
core/panel/decisions.mjs       # karty, model, szkic załogi; kopię mają też progress, input-router, model-router
adapters/claude-code/commands/relai-crew.md   # krok 3 każe podać kryterium ukończenia, nie nazywa pola
```

**Czego jeszcze nie ma (zakres tego etapu):** rodzaju komunikatu zapisanego obok tekstu; przejęcia karty przez
pierwsze kliknięcie; ochrony działającej załogi i nieznanych pól zadań; porównania klas modeli; ostrzeżenia na
pasku; karty dla fraz; testów na każdy z tych przypadków; odniesienia na CLI 2.1.295.

**Zasady do doczytania z `docs/LEKCJE.md` (pełne brzmienie):** 3, 4, 5, 7, 14.
**Ryzyka etapu:** UP1, UP2 i C1 (wiersze w tabeli skrótu startu); R3 i R5 z sekcji 7 planu.

## Zakres etapu

> **Katalog roboczy tego etapu: `.claude/relai/work/USPRAWNIENIA_PANELU/E1/`.** Wszystko tymczasowe — skrypty
> pomiarowe, materiał testowy, wyjścia narzędzi — powstaje tam. Artefakt, który z natury musi leżeć **poza**
> projektem (`%TEMP%`, katalog domowy), wpisujesz do wpisu dziennika **z nazwy**, a jego nazwę zaczynasz od
> `relai-`. Folder `.claude/relai/work/USPRAWNIENIA_PANELU/` piętro wyżej (rozpoznanie, CLI 2.1.295) zostaje
> do końca planu.

Każdy błąd: najpierw test, który pada na dzisiejszym kodzie, potem poprawka. Poprawka w `core/panel/` →
`node core/tools/sync-panel-core.js` i testy modów, które mają kopię zmienionego pliku.

0. ⚑ **CLI 2.1.295** — pierwsze pytanie etapu: zgoda na pobranie `@anthropic-ai/claude-code@2.1.295` z npm do
   `.claude/relai/work/USPRAWNIENIA_PANELU/cli-2.1.295/` (`npm install --prefix`, uruchamiane
   z `DISABLE_AUTOUPDATER=1`). Podaj rozmiar przed pobraniem. Po „tak”: `plugin test panel` na niezmienionym
   kodzie jako odniesienie. Bez zgody albo gdy stara wersja nie rusza: napisz to we wpisie, etap idzie dalej.
1. **Rodzaj komunikatu** (C1-1) — `panel/types/index.d.ts`, `register.tsx` (`sent`, `say`), `pane-parts.tsx`,
   `card-answer.ts`: obok tekstu idzie `ok`, `info` albo `error`, a znak i znikanie zależą od niego. Zmiana
   kształtu `sent` dostaje znacznik `shape`; napis zostawiony przez 0.25.0 nie może zepsuć rysowania.
2. **Jedno „Tak”** (C1-2) — `card-answer.ts`, `register.tsx`: działa tylko kliknięcie, które zdjęło kartę
   (porównanie `id` i `state` w jednym `update`), także przy kliknięciu raz w panelu i raz na pasku.
3. **Nieaktualna karta** (C2 pkt 3) — przed startem etapu ponowny odczyt `STATUS.md`: etap zamknięty albo inny
   plan → karta znika, komunikat mówi dlaczego, nic nie idzie do czatu.
4. **Załoga** (C1-3, C1-4, C1-15) — `core/panel/decisions.mjs`, `register.tsx`, `pane-map.tsx`: nieznane pola
   zadania przeżywają zatwierdzenie; zadanie bez `id` blokuje zapis z komunikatem; tuż przed zapisem sprawdzasz
   `manifest.json` i treść `zadania.json`; szkic znika po zatwierdzeniu; model zapisuje się przy każdym znaku.
   W `relai-crew.md` nazwij pole kryterium ukończenia (`done`).
5. **Model na karcie** (C1-8, C2 pkt 2) — `decisions.mjs`, `register.tsx`: linia „**Opus 5.6 w Claude Code**, świeże
   sesje…” daje model; klasy z `.claude/relai/MODELE-claude-code.md`; ostrzeżenie tylko przy klasie słabszej.
   Starsza wersja z rodziny obecnej na liście ma klasę tej rodziny (Opus 5.5 → `strong`); dopisek `[1m]` pomijasz.
   Brak listy albo nieznany model → zdanie bez rady o przełączeniu.
6. **Ten sam etap** (C1-14) — „Start etapu…” przekazuje identyfikator etapu pokazanego w „Teraz”.
7. **Progi limitu** (C1-9) — `register.tsx`: najpierw `relai-cache-keeper`, aliasy tylko dla starszych wersji
   strażnika i tylko gdy lista komend wskazuje jego plugin; prawdziwy błąd strażnika pokazujesz jego słowami.
8. **Sprzątanie** (C1-10) — `pane-commands.tsx`: rysujesz `clean.error`; „Raport pusty” wyłącznie po udanym raporcie.
9. **Formularze** (C1-17, C1-18) — `core/panel/commands.mjs`: tekst równy słowu sterującemu („off”, „status”)
   dostaje czytelny błąd zamiast po cichu zmienić znaczenie; model ze spacją jest odrzucony z podpowiedzią.
10. **Ciche błędy** (C1-22) i kopiowanie (A2 pkt 1) — każde `void` po kliknięciu, które zapisuje, kończy się
    komunikatem przy błędzie; `isCopied: false` to błąd z radą o ręcznym kopiowaniu.
11. **Pasek** (B3 nr 5) — `band.tsx`: karta z faktem `warn` ma „Zobacz” (otwiera panel) i „Nie”.
12. **Frazy** (B3 nr 13) — `core/panel/phrases.mjs`, `pane-help.tsx`: lista fraz tylko czytających, reszta przez kartę.
13. **Komenda panelu** — `register.tsx`: `immediate: true`, przy sukcesie bez tekstu dla modelu, opis z kosztami,
    dokumentami i mapą. Silnik 2.1.295 musi przyjąć rejestrację; `.catch` tam, gdzie hook bramkuje (A2 pkt 4).
14. **Odmiana** (B3 nr 19) — `pane-costs.tsx`: „2 pozycje”.
15. `docs/ARTEFAKTY.md` — wersja 9 komendy `/relai-crew` (co i po co); kopię Codeksa odświeża jego generator,
    nie ręczna edycja.

Rzecz potrzebna spoza listy → sygnał odchylenia: odnoga, aneks albo „świadomie odłożone”. Nigdy „przy okazji”.

## Weryfikacja (wszystkie punkty muszą przejść)

Każdy punkt Weryfikacji, który przeszedł, odhaczasz w `PROMPT_ETAP_1.md` (`- [ ]` → `- [x]`)
zaraz po jego sprawdzeniu, nie na końcu etapu; punkt, który nie przeszedł, zostaje pusty.

- [ ] Model sesji ma klasę `strong` albo wyższą; `git status --short` przed pracą pokazuje najwyżej
      `.claude/launch.json` (inaczej zatrzymaj się i zapytaj).
- [ ] CLI 2.1.295: zgoda albo odmowa zacytowana we wpisie; po zgodzie wynik `plugin test panel` na kodzie sprzed zmian.
- [ ] Każdy punkt 1–14 zakresu ma test, a wpis podaje jego nazwę i to, że padał przed poprawką.
- [ ] Znak komunikatu: test przechodzi po **wszystkich** tekstach sukcesu, także obu z `launch.ts`; żaden nie ma ✗.
- [ ] Dwa równoległe „Tak”: jedna wysłana komenda. Kontrola pozytywna: ten sam test na kodzie z tagu
      `relai-panel-v0.25.0` widzi dwie.
- [ ] Dowód negatywny załogi: suma `zadania.json` z obecnym `manifest.json` jest taka sama przed i po „Zatwierdź
      skład”; pole `done` i dowolne nieznane pole są w pliku po zatwierdzeniu przed startem.
- [ ] Model: tabela przypadków w teście (Opus 5.6 na planie z Opus 5.5, Fable 5.2 na planie z Opusem, Sonnet 5.6 na
      planie z Opusem, `[1m]`, brak listy, prawdziwe `STATUS.md` z `docs/archiwum/plany/`); ostrzega tylko Sonnet.
- [ ] Zgodność: test startuje ze stanem z 0.25.0 (`sent` jako napis, karta bez nowych pól, szkic załogi w starym
      kształcie) i panel się rysuje. `git diff` nie pokazuje nowego elementu ani propa silnika.
- [ ] `"$CLAUDE_CODE_EXECPATH" plugin validate panel` przechodzi bez nowych ostrzeżeń wobec odniesienia;
      `plugin test panel` zielony na wersji aplikacji i, gdy jest zgoda, na 2.1.295.
- [ ] `node core/tools/sync-panel-core.js --check` (albo test zgodności kopii) i `validate-adapters.js`: kod 0.
- [ ] Testy: sekcje wskazane przez `test-scope.js plan`, w tym „Mod panel” i „Panel rdzenia” (zdanie
      „Zakres testów: …” przed pierwszą komendą, każdy przebieg z `record`). Sekcja „Film” wymaga `npm ci`
      w `docs/zasoby/film/zrodla/`, a przed nim aktualizacji z ryzyka BZ1: pytasz o zgodę, a przy odmowie wpisujesz ją jako pominiętą z powodem.
- [ ] Podstawy bezpieczeństwa na zmianie: wartość z formularza jest sprawdzona, zanim trafi do komendy; ścieżki
      zapisu nie wychodzą poza projekt; `git grep` po wzorcu klucza nic nie zwraca. Zależności etap nie dodaje.
- [ ] Wpis w `docs/DZIENNIK.md` na końcu sekcji „Wpisy”, z podpisem.
- [ ] Pełny zestaw jednostkowy raz, przed commitem: `test-scope.js plan --zamkniecie`, komendy z wyniku z `record`.
      Nowa porażka nie przechodzi.
- [ ] Katalog roboczy `.claude/relai/work/USPRAWNIENIA_PANELU/E1/` przejrzany raportem
      (`node .claude/relai/tools/clean-work.js raport`; katalog otwartego etapu raport pomija — wtedy `find`/`du`)
      i skasowany po „tak”; liczby przed i po we wpisie. Artefakty spoza katalogu wypisane z nazwy.

W tym etapie nie da się sprawdzić kliknięć na żywo w aplikacji: panel z tymi poprawkami trafia do niej dopiero
z wydaniem 1. Zapisz to jako punkt dla E2 (podwójne „Tak”, ✓ po starcie etapu, „Zobacz” na pasku).

## Na koniec (rytuał obowiązkowy — bez tego rytuału etap nie jest ukończony)

1. `docs/plany/USPRAWNIENIA_PANELU/STATUS.md`: E1 → `ZREALIZOWANY <data>`, E2 → `GOTOWY DO STARTU`, linia w dzienniku
   wdrożenia; link do `PROMPT_ETAP_2.md` w kolumnie `Prompt` po kroku 5.
1a. Katalog roboczy `.claude/relai/work/USPRAWNIENIA_PANELU/E1/` — raport, „tak”, kasowanie; liczby przed i po do wpisu
   z kroku 2, artefakty spoza katalogu z nazwy. Folder piętro wyżej zostaje.
2. `docs/DZIENNIK.md`: wpis (Zrobione / Zweryfikowane — jak dokładnie / Świadomie odłożone / Do zrobienia przez
   człowieka), podpis `Autor: RelAI (Opus 5.6) + Lukasz`; przegląd ryzyk UP1, UP2 i C1; lekcje do
   `docs/LEKCJE.md`, nowe zachowanie silnika do `docs/PULAPKI.md`. Dziennik i lekcje są przy progach: rotację
   zaproponuj przed wpisem.
3. Bramki manualne: pozycje „Do zrobienia przez człowieka” → sekcja „Bramki manualne” w `STATUS.md`.
4. `docs/STATE.md` i pozostałe dokumenty, których dotknął etap (`docs/TESTY.md`, gdy doszły pliki testów).
5. **Wygeneruj `PROMPT_ETAP_2.md`** wg `.claude/relai/templates/SPEC_PROMPT_ETAPU.md`: z `PLAN.html` (sekcja 6,
   wiersz E2; ryzyka R2 i R3), realnego stanu po E1 i `C_kod.md` (C1-5…C1-7, C1-11, C1-12, C1-16, C1-19…C1-25, C3).
   Dopisz do niego sprawdzenie na żywo z E1.
6. Commit — propozycja, conventional po angielsku.
