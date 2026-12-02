# PROMPT_ETAP_2 — Input Router rozpoznaje „gotowe”, Effort zapisuje poziom bazowy

Plan: POPRAWKI_MODOW • Etap: **E2 z E5** • Wygenerowano: 2026-12-02 (autor: Opus 5.5, w rytuale „Na koniec” E1) • Wykonawca: **Opus 5.5 w Claude Code** (D-85, świeże sesje) — `/effort medium`

> **Kontrola modelu:** ten etap wykonuj wyłącznie na modelu klasy **strong**, w tym narzędziu:
> **Opus 5.5** (lista modeli claude-code z dnia 2026-11-10; wybór Łukasza 2026-12-02). Jeśli sesja
> działa na innym modelu — zatrzymaj się i poproś o przełączenie, zanim cokolwiek zapiszesz.
> Zalecany poziom `/effort`: `medium` — dwie wąskie zmiany w czystej logice z testami; jedyna
> pułapka to zbyt szeroka lista potwierdzeń (R3), którą łapie test negatywny.

## Co przeczytać na start (w tej kolejności, nic więcej)

| Plik | Po co |
|---|---|
| wyjście `node .claude/relai/tools/start-digest.js` | rytuał startu: stan, ryzyka, indeks „Zasad aktywnych” |
| `docs/plany/POPRAWKI_MODOW/STATUS.md` | tabela etapów, bramka manualna E2 (pomiar stopki) |
| `docs/plany/POPRAWKI_MODOW/PLAN.html` — sekcje 5, 6 (wiersz E2), 7 (R3, R5), 8 („Gotowe.”, „gotowe, a teraz dodaj test”, rekord Effort bez nadpisania), 10 (Aneks A) | zakres, przypadki brzegowe, granica wobec E3 |
| `docs/DZIENNIK.md` — wyłącznie wpis „2026-12-02 — POPRAWKI_MODOW E1” | co dowiózł E1 i co odłożył |
| `docs/PULAPKI.md` — P-063, P-024 | `turn.step` jako generator i `effort` z wejścia to ustawienie bazowe; testy binarką aplikacji |
| `docs/LEKCJE.md` | wyłącznie pełne brzmienie zasad 2, 3, 4, 7 i 13 (sekcja „Pełne brzmienie”) |
| `input-router/hooks/notes.ts` — zakres 38–45 | `isBareYes`: zamknięta lista potwierdzeń |
| `input-router/hooks/route.test.ts` — zakres 128–136 | istniejące testy `isBareYes` (pozytywne i negatywne) |
| `effort/hooks/register.tsx` — zakresy 70–90 i 100–165 | `record(…, from, to, …)`, `applied`/`baseline`, stopka `footerText` |
| `effort/hooks/register.test.ts` — zakres 185–210 | test rekordu z `from` = `'unknown'` |
| `effort/README.md` | sekcje „Rejestr oszczędności” i „Znane ograniczenia” (zdanie o `from`) |

Pliki duże czytasz zakresami poniżej 100 linii (na maszynie działa `relai-input-router`). Polecenia
Bash bez gołego `cd` (L-0298, L-0302); wyrażenie regularne zmieniasz wyłącznie narzędziem Edit,
nigdy `sed`/`node -e` (L-0116, L-0119). Testy i walidacja modu: `"$CLAUDE_CODE_EXECPATH"` (P-024).

## Decyzje już podjęte — nie otwierasz ich ponownie

- Plan zaakceptowany 2026-12-02 (D-33): pięć etapów, jedno wydanie w E5, wykonawca Opus 5.5;
  Aneks A (2026-12-02) przenosi czerwony test kontraktu Research do E3 — w E2 go nie ruszasz.
- `isBareYes` zostaje **zamkniętą listą dopasowaną do całej wiadomości** (zasada 7, R3): dochodzą
  polskie i angielskie odpowiedniki „gotowe”; wielkość liter bez znaczenia, jeden znak
  interpunkcji na końcu — jak dziś dla „tak”. „gotowe, a teraz dodaj test” to treść zadania.
- Effort zapisuje w rekordzie `from` **poziom bazowy sesji** (z wejścia `turn.step`, P-063), nie
  poziom ostatnio zastosowany przez mod. Rekord po turze bez nadpisania zostaje (niesie koszt
  sędziego): `from` = `to` = poziom bazowy.
- Stopkę Effort (`$.ui.status`, „effort <poziom> (mod; base <poziom>)”) opisujesz w README
  dopiero po pomiarze na żywo — zasada 2; pomiar to bramka manualna E2 (zrzut człowieka albo
  odczyt w sesji).
- Wersji modów nie podbijasz — wydanie wyłącznie w E5. Granica: README pozostałych modów,
  wymaganie silnika w opisach `plugin.json`/marketplace, komunikat ceny w panelu, `readUrls`
  i test kontraktu Research — E3; raport wydania — E4; pomiar całości — E5. Browsera (E1) nie
  dotykasz.

## Stan wyjściowy (co realnie zastajesz po E1)

E1 zrealizowany 2026-12-02 i **niezacommitowany w chwili pisania tego promptu** — jeśli
`git log -1` nie pokazuje commita E1, a `git status` pokazuje `browser/**`, zatrzymaj się i zapytaj
(R5). Wydane: RelAI 3.9.1, `relai-input-router` 0.1.0, `relai-effort` 0.2.0; oba zainstalowane
i włączone w `.claude/settings.local.json` tego repo. Claude Code aplikacji: 2.1.332.

```
input-router/hooks/notes.ts       isBareYes: /^\s*(tak|yes|y|ok|okay|dobrze|jasne|zgoda|go|dalej|kontynuuj)\s*[.!]?\s*$/i
input-router/hooks/register.tsx   wiersz ~395: lastAsk = text, chyba że isBareYes(text)
input-router/hooks/route.test.ts  testy isBareYes: 4 pozytywne, 2 negatywne
effort/hooks/register.tsx         prompt.submit: const from = applied; turn.step: baseline = String(e.effort || baseline), applied = baseline albo selected.level
effort/hooks/register.test.ts     rekord: expect(record.from).toBe('unknown')
effort/README.md                  „Znane ograniczenia”: „Pole from to poziom, który mod ostatnio zastosował, a nie poziom bazowy”
```

**Liczby wyjściowe testów** (FAKT 2026-12-02, binarka aplikacji 2.1.332): `input-router` 81,
`effort` 35, `browser` 33 (po E1).

**Czego jeszcze nie ma:** „gotowe” i odpowiedników na liście `isBareYes` (dziś „gotowe” nadpisuje
`lastAsk`, więc notatki opisują złą prośbę); `from` jako poziomu bazowego; zdania o stopce
w README Effort.

**Zasady do doczytania z `docs/LEKCJE.md` (pełne brzmienie):** 2, 3, 4, 7, 13.
**Ryzyka etapu:** R3, R5 (plan); C1 (tabela skrótu startu).

## Zakres etapu

> **Katalog roboczy tego etapu: `.claude/relai/work/POPRAWKI_MODOW/E2/`.** Wszystko tymczasowe
> powstaje tam; artefakt spoza projektu (np. kopia w `~/.claude/dev-mods/<sesja>/`) wpisujesz do
> wpisu dziennika **z nazwy**.

1. **Testy najpierw** (`input-router/hooks/route.test.ts`, `effort/hooks/register.test.ts`),
   czerwone z asercji przed kodem:
   - `isBareYes` prawda dla „gotowe”, „Gotowe.”, „gotowe!”, „gotowe” ze spacjami i dla
     odpowiedników z listy (np. „zrobione”, „done”, „ready”); fałsz dla „gotowe, a teraz dodaj
     test”, „done with X, now Y” — dowód negatywny R3 obok istniejących przypadków;
   - rekord Effort: `from` równe poziomowi bazowemu z `turn.step` (np. `high`), także po turze,
     w której mod nadpisał poziom; przy nieznanej bazie — `'unknown'`.
2. **`input-router/hooks/notes.ts`**: lista `isBareYes` rozszerzona o odpowiedniki „gotowe” —
   lista zamknięta, wypisana raz w wyrażeniu; komentarz zostaje.
3. **`effort/hooks/register.tsx`**: `from` w rekordzie z `baseline`, nie z `applied`; reszta
   logiki (karta, auto, stopka) bez zmian.
4. **`effort/README.md`**: zdanie o `from` w „Znanych ograniczeniach” usunięte albo zastąpione
   opisem nowego zachowania; sekcja o stopce (co pokazuje, kiedy znika) — **po** pomiarze z p. 5.
5. **Pomiar stopki na żywo** (bramka manualna E2, zasada 4): stopka po proponowanej zmianie
   effortu — zrzut człowieka albo odczyt w sesji; wynik do
   `docs/plany/POPRAWKI_MODOW/POMIAR_E2.md`. Jeśli wymaga kopii w dev-mods: skill
   `plugin-authoring`, instalacja wyłączona `--scope local` za zgodą Łukasza, wiersz
   przywrócenia z datą (L-0340). Przy zrzutach pasków nie kończysz tury polem z przyciskami
   (zasłania paski).

## Weryfikacja (wszystkie punkty muszą przejść)

Każdy punkt Weryfikacji, który przeszedł, odhaczasz w `PROMPT_ETAP_2.md` (`- [ ]` → `- [x]`)
zaraz po jego sprawdzeniu, nie na końcu etapu; punkt, który nie przeszedł, zostaje pusty.

- [x] Model sesji to Opus 5.5; commit E1 jest w `git log`, a `git status --short` przed pracą
      pokazuje tylko `.claude/launch.json` (inaczej — zatrzymaj się, R5).
- [x] Liczby wyjściowe testów jak w „Stanie wyjściowym” (inna liczba → zatrzymaj się i zapytaj).
- [x] Nowe testy czerwone z asercji przed kodem, zielone po; `plugin test input-router` > 81
      i `plugin test effort` > 35, 0 porażek.
- [x] Dowód negatywny (zasada 3): „gotowe, a teraz dodaj test” → `isBareYes` fałsz; mutacja
      wyrażenia bez kotwicy `$` czerwieni ten test.
- [x] Rekord Effort po turze z nadpisaniem: `from` = poziom bazowy z `turn.step`, nie poziom
      nadpisany (test); mutacja `from = applied` czerwieni test.
- [x] `plugin validate input-router` i `plugin validate effort` ✔ bez nowych ostrzeżeń względem
      HEAD; `browser` 33 i `research` 67 bez spadku; `node core/tools/validate-adapters.js` →
      „spojne”; `node core/tools/sync-panel-core.js --check` zgodne.
- [x] `POMIAR_E2.md`: stopka zmierzona na żywo (tekst, moment pojawienia się i zniknięcia),
      README Effort opisuje dokładnie to, co zmierzono; wiersz przywrócenia instalacji z datą,
      jeśli instalacja była przełączana. *(2026-12-02: pomiar wykrył stopkę po `keep` przy
      poziomie bazowym → Aneks B; README opisuje stopkę po poprawce, jej pomiar na żywo w E5;
      instalacji nie przełączano.)*
- [x] Granica: `git status --short` pokazuje wyłącznie `input-router/**`, `effort/**`,
      `docs/plany/POPRAWKI_MODOW/**` i dokumenty rytuału.
- [x] Katalog roboczy `.claude/relai/work/POPRAWKI_MODOW/E2/` przejrzany
      (`node .claude/relai/tools/clean-work.js raport`; katalog otwartego etapu raport pomija —
      wtedy `find`/`du`), skasowany po „tak”, liczby przed i po we wpisie; artefakty spoza katalogu
      (kopia w dev-mods, jeśli była) wypisane z nazwy z tym, co się z nimi stało.

Najtwardszy punkt to pomiar stopki: test nie pokaże, co silnik rysuje w pasku statusu. Stopka,
która nie pojawi się na żywo albo powie co innego niż test — zatrzymaj się i pokaż ją, zamiast
opisywać w README to, czego nie widać.

## Na koniec (rytuał obowiązkowy — bez niego etap nie jest ukończony)

1. `docs/plany/POPRAWKI_MODOW/STATUS.md`: E2 → `ZREALIZOWANY <data>`, E3 → `GOTOWY DO STARTU`,
   linia w dzienniku wdrożenia; link do `PROMPT_ETAP_3.md` w kolumnie `Prompt` po kroku 5.
1a. Katalog roboczy `.claude/relai/work/POPRAWKI_MODOW/E2/` — raport, „tak”, kasowanie; liczby
   przed i po do wpisu z kroku 2, artefakty spoza katalogu z nazwy.
2. `docs/DZIENNIK.md` — wpis wg `SPEC_DZIENNIK.md` na końcu sekcji „Wpisy”, podpis
   `Autor: RelAI (Opus 5.5) + Lukasz`; przegląd tabeli ryzyk; lekcje do `docs/LEKCJE.md`,
   pułapki do `docs/PULAPKI.md`.
3. Bramki manualne w `STATUS.md` — pozycje „Do zrobienia przez człowieka” jako `OTWARTA` albo
   `ROZSTRZYGNIĘTA <data> — <jak>` (w tym bramka pomiaru stopki E2).
4. `docs/STATE.md` (sekcja „Nad czym pracujemy teraz”) i linia „Aktywny plan” w `CLAUDE.md`
   i `AGENTS.md`.
5. **Wygeneruj `PROMPT_ETAP_3.md`** wg `SPEC_PROMPT_ETAPU.md` i `stage-prompts.md` — z `PLAN.html`
   sekcja 6 (wiersz E3) **i Aneksu A** (test kontraktu Research), realnego stanu repo po E2
   i lekcji z E2.
6. Propozycja commita: jeden, conventional, po angielsku. Bez `git push`.
