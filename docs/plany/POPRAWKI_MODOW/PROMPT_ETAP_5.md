# PROMPT_ETAP_5 — Pomiar na żywo zmian E1–E4 i jedno wydanie (rdzeń + mody)

Plan: POPRAWKI_MODOW • Etap: **E5 z E5** • Wygenerowano: 2026-12-02 (autor: Opus 5.5, w rytuale „Na koniec” E4) • Wykonawca: **Opus 5.5 w Claude Code** (D-85, świeże sesje) — `/effort medium`

> **Kontrola modelu:** ten etap wykonuj wyłącznie na modelu klasy **strong**, w tym narzędziu:
> **Opus 5.5** (lista modeli claude-code z dnia 2026-11-10; wybór Łukasza 2026-12-02). Jeśli sesja
> działa na innym modelu — zatrzymaj się i poproś o przełączenie, zanim cokolwiek zapiszesz.
> Zalecany poziom `/effort`: `medium` — kod jest gotowy; ryzykiem są kroki zewnętrzne i pomiar,
> nie rozumowanie.

## Wznowienie po Aneksie D (dopisane 2026-12-03, przed publikacją)

E5 przerwany decyzją Łukasza po Kroku 6.0 `/relai-release` (warunek wejścia `--wydanie` → kod 0):
Aneks D wstawił etap **E6 „Komendy modów w panelu”** przed publikacją. Zrobione w E5 przed
przerwaniem: pomiar na żywo 7/7 ZGODNY (`POMIAR_E5.md`, przywrócenie zamknięte), Krok 1–4 wydania
(numery: `relai` 3.10.0 — decyzja H2 Łukasza; `relai-panel` 0.23.1, `relai-browser`,
`relai-input-router`, `relai-model-router` 0.1.1, `relai-effort` 0.2.1, `relai-research` 0.1.2),
wpis historii, fakty strony, szkic `.claude/relai/work/WYDANIE/3.10.0/NOTATKI_EN.md`. Punkty
Weryfikacji 1 i 2 odhaczone. Po E6 wznawiasz **od Kroku 1** `/relai-release` (ponowny raport):
numer `relai-panel` z propozycji raportu (spodziewany minor 0.24.0 po E6 — H2, pytasz Łukasza),
dopisanie E6 do wpisu historii 3.10.0 i notatek EN, potem Krok 6 od `plugin validate`; pomiar E5
nie powtarza się — panel mierzy `POMIAR_E6.md`. **Wynik E6 (2026-12-03):** zrealizowany —
10 formularzy komend modów = 10 rejestracji, testy rdzenia 271/0, panelu 234/0, `POMIAR_E6.md` 4/4
ZGODNY z zamkniętym przywróceniem; zmiany E6 w `relai-panel` (bez podbicia numeru — rozstrzyga raport).

## Co przeczytać na start (w tej kolejności, nic więcej)

| Plik | Po co |
|---|---|
| wyjście `node .claude/relai/tools/start-digest.js` | rytuał startu: stan, ryzyka, indeks „Zasad aktywnych” |
| `docs/plany/POPRAWKI_MODOW/STATUS.md` | tabela etapów, **trzy otwarte bramki E5** |
| `docs/plany/POPRAWKI_MODOW/PLAN.html` — sekcje 6 (wiersz E5), 7 (R1, R2, R6), 8, 9 (H2), 10 (Aneksy A–C) | zakres, ryzyka pomiaru, numery jako decyzja człowieka |
| `docs/plany/POPRAWKI_MODOW/POMIAR_E1.md` i `POMIAR_E2.md` | wzór pomiaru: kopia w dev-mods, wyłączenie instalacji, tabela przywrócenia (L-0340), `count-handback.cjs` |
| `docs/DZIENNIK.md` — wyłącznie wpisy „POPRAWKI_MODOW E1” … „E4” z 2026-12-02 | co dowiózł każdy etap, co odłożył do E5 |
| `docs/LEKCJE.md` | wyłącznie pełne brzmienie zasad 2, 4, 5, 13 oraz wpisy L-0340, L-0343, L-0346 |
| `.claude/commands/relai-release.md` (cała, czytana zakresami < 100 linii) | procedura wydania — wykonujesz ją dosłownie, każdy krok ⚑ po osobnym „tak” |
| `docs/PULAPKI.md` — P-005, P-024, P-078 | restart aplikacji, binarka `$CLAUDE_CODE_EXECPATH`, `agent.report` od 2.1.332 |
| `.claude/relai/templates/SPEC_PULAPKI.md` — tylko gdy pomiar ujawni nową pułapkę | format wpisu |

Pliki duże czytasz zakresami poniżej 100 linii. Polecenia Bash bez `cd` (L-0298, L-0342, L-0345);
wyrażenie regularne, ścieżka z backslashem, tekst z backtickiem — wyłącznie Write/Edit (L-0116,
L-0198); `python3` z Bash nie wołasz (L-0344). Pełny `release-check.js` ~2,5 min (FAKT
2026-12-02: 136–140 s) — Bash z `timeout: 600000`.

## Decyzje już podjęte — nie otwierasz ich ponownie

- Plan zaakceptowany 2026-12-02 (D-33): pięć etapów, **jedno** wydanie — w tym etapie.
- H1 rozstrzygnięta 2026-12-02: `relai-browser` wymaga Claude Code 2.1.332 (wariant A1).
- Aneks B: stopka Effort tylko przy realnym nadpisaniu — kod w E2, **pomiar na żywo tutaj**.
- E4: Krok 1 i warunek Kroku 6 `/relai-release` czytają `release-check.js --json --skrot`
  (budżet 20 000 znaków wyjścia, `| wc -m`); pełny `--json` tylko do diagnozy, zawężony.
- H2 (numery wersji) to decyzja Łukasza: raport proponuje, człowiek potwierdza; major tylko jego
  decyzją. Każdy krok zewnętrzny (commit, tag, push, `gh release`, marketplace, `plugin update`,
  zmiana w `~/.claude/…`) — osobne pytanie i osobne „tak”.
- Pomiar przed wydaniem robisz na **kopiach w dev-mods** jak w E1 (instalacja wyłączona na czas
  pomiaru, wiersz przywrócenia w dokumencie pomiaru, L-0340); wydanie dopiero przy macierzy
  bez wiersza niezgodnego.
- Granica: kod modów i rdzenia jest zamknięty — **wiersz macierzy niezgodny nie jest poprawiany
  „przy okazji”**: zatrzymujesz się i pytasz (aneks z poprawką albo świadomie odłożone). Numer
  silnika w opisach `input-router`, `model-router`, `effort` („measured on 2.1.325”) — poza
  zakresem (odłożone w E3); zmiana tylko aneksem. Nowy render filmu i uwagi ścisłego TypeScriptu
  — poza planem.

## Stan wyjściowy (co realnie zastajesz po E4)

Wydany RelAI 3.9.1 (2026-12-02). Zmiany E1–E4 niewydane, w commitach na `main` (E1 `fe14667`,
E2 `0b8e812`, E3 `4a3a80a`, E4 — commit z rytuału E4, jeśli Łukasz go przyjął; sprawdź `git log`).
Claude Code aplikacji: 2.1.332. W tym repo włączone lokalnie (`.claude/settings.local.json`)
m.in. `relai-browser`, `relai-effort`, `relai-research` w wersjach 3.9.1.

Raport `node core/tools/release-check.js --json --skrot` na drzewie po E4 (FAKT 2026-12-02,
przed commitem E4): `czerwone` 0, `kod` 0, testy rdzenia 775/775, `plugin-test` 6 modów;
propozycje (wszystkie `patch`, `do podbicia`):

```
relai               3.9.1  -> 3.9.2
relai-panel         0.23.0 -> 0.23.1   (E3: zakładka „Oszczędności”, dwie przyczyny braku ceny)
relai-browser       0.1.0  -> 0.1.1    (E1: agent.report; E3: README, wymaganie 2.1.332)
relai-input-router  0.1.0  -> 0.1.1    (E2: „gotowe” jak „tak”; E3: README)
relai-model-router  0.1.0  -> 0.1.1    (E3: README)
relai-effort        0.2.0  -> 0.2.1    (E2: `from` bazowe, Aneks B; E3: README, Aneks C)
relai-research      0.1.1  -> 0.1.2    (E3: readUrls, test kontraktu)
```

Nie zmieniły się: `relai-progress`, `relai-cache-keeper`, `relai-mods`. `docs/plany/POPRAWKI_MODOW/`:
`POMIAR_E1.md`, `POMIAR_E2.md` (+ dwa zrzuty), `count-handback.cjs` (licznik hand-back po
kopercie, P-078).

**Czego jeszcze nie ma:** pomiaru na żywo zmian E1–E4 w jednej macierzy (`POMIAR_E5.md`),
pomiaru stopki po Aneksie B, pomiaru zakładki „Oszczędności” z rekordem Routera bez ceny,
podbitych numerów, tagów, wydania GitHub, aktualizacji marketplace i instalacji u Łukasza;
zamknięcia planu.

**Zasady do doczytania z `docs/LEKCJE.md` (pełne brzmienie):** 2, 4, 5, 13.
**Ryzyka etapu:** R1, R2, R6 (plan, sekcja 7).

## Zakres etapu

> **Katalog roboczy tego etapu: `.claude/relai/work/POPRAWKI_MODOW/E5/`.** Wszystko tymczasowe —
> kopie transkryptów do liczenia, wyjścia `plugin validate`, notatki wydania EN
> (`.claude/relai/work/WYDANIE/<wersja>/NOTATKI_EN.md` wg komendy) — powstaje tam albo w miejscu,
> które każe komenda. Artefakt, który musi leżeć poza projektem (kopie w `~/.claude/dev-mods/`,
> pliki MP4 — tu ich nie ma), wpisujesz do wpisu dziennika **z nazwy**.

1. **`docs/plany/POPRAWKI_MODOW/POMIAR_E5.md`** — macierz pomiaru na żywo, jeden wiersz na
   zmianę, każdy z oczekiwaniem, wynikiem, dowodem (zrzut człowieka, licznik, rekord) i werdyktem
   ZGODNY / NIEZGODNY; tabela przywrócenia instalacji (L-0340). Wiersze co najmniej:
   - E1 Browser: zrzut w trybie opisu → **0** hand-back (`count-handback.cjs`), rekord opisu raz;
   - E2 Input Router: odpowiedź „gotowe” po notatkach traktowana jak „tak”, a „gotowe, a teraz
     dodaj X” — nie (L-0343: tura, w której zachowanie ma **nie** wystąpić);
   - Aneks B Effort: `keep` przy poziomie bazowym → **brak** stopki i nadpisania; nadpisanie na
     inny poziom → stopka (bramka E5);
   - E3 panel: zakładka „Oszczędności” z rekordem Routera bez ceny — przyczyny „bez ceny modelu”
     i „bez podziału cache” osobno, każda z liczbą (bramka E5);
   - E4: Krok 1 `/relai-release` — skrót przeczytany jednym wynikiem Bash, bez obcięcia.
2. **Wydanie** — `/relai-release` od Kroku 1 dosłownie: raport, naprawy bezpieczne po jednej zgodzie
   (podbicia numerów w plikach z tabeli komendy), lista dla człowieka, Krok 6 krok po kroku
   z osobnym „tak” na każdy ⚑. Numery: propozycje raportu, potwierdzone przez Łukasza (H2).
3. **Weryfikacja instalacji** — `release-verify.js --plugin … --wersja … --sesja` dla rdzenia
   i każdego wydanego modu zaraz po `plugin update`; instalacja jednego modu linią z README
   (`--scope local`) w projekcie wskazanym przez Łukasza albo zapis, dlaczego nie.
4. **`docs/ARTEFAKTY.md`, `README.md`, `docs/KOMENDY.md`, `docs/STATE.md`** — tylko to, czego
   wymaga raport `release-check` (kontrole `artefakty`, `stary-numer`, `readme-mody`, `historia`).

## Weryfikacja (wszystkie punkty muszą przejść)

Każdy punkt Weryfikacji, który przeszedł, odhaczasz w `PROMPT_ETAP_5.md` (`- [ ]` → `- [x]`)
zaraz po jego sprawdzeniu, nie na końcu etapu; punkt, który nie przeszedł, zostaje pusty.

- [x] Model sesji to Opus 5.5; commit E4 jest w `git log`, `git status --short` przed pracą pokazuje
      tylko `.claude/launch.json` (inaczej — zatrzymaj się, R5).
- [x] `POMIAR_E5.md`: każdy wiersz macierzy z punktu zakresu 1 ma wynik, dowód i werdykt; wszystkie
      ZGODNE (wiersz NIEZGODNY → zatrzymanie i pytanie przed wydaniem); tabela przywrócenia
      zamknięta — instalacja jak przed pomiarem, kopie w dev-mods usunięte.
- [ ] Krok 1 `/relai-release` na skrócie: jeden wynik bez „characters truncated”, długość
      (`| wc -m`) poniżej 20 000 znaków; `czerwone` 0 i `kod` 0 w trybie `--wydanie` przed tagiem.
- [ ] `claude plugin validate` (binarką `$CLAUDE_CODE_EXECPATH`, P-024) rdzenia i każdego wydanego
      modu: „Validation passed”; ostrzeżenia wypisane.
- [ ] Każdy krok ⚑ wykonany dopiero po osobnym „tak” Łukasza (cytat odpowiedzi we wpisie);
      hook `pre-push` przepuścił tagi (albo odmowa → powrót do Kroku 1, bez obejścia).
- [ ] `gh release view v<X.Y.Z>` istnieje; `release-verify.js --sesja` kod 0 dla rdzenia i każdego
      wydanego modu; wydanie z modem zamknięte odpowiedzią „ok” na pytanie o `/reload-plugins`.
- [ ] Bez spadku po podbiciach: `node core/tools/validate-adapters.js` → „spojne”;
      `node --test core/process/tests/release-check.test.js` 64/64.
- [ ] Bramki E5 w `STATUS.md`: trzy pozycje `ROZSTRZYGNIĘTA <data> — <jak>`.
- [ ] Katalog roboczy `.claude/relai/work/POPRAWKI_MODOW/E5/` przejrzany
      (`node .claude/relai/tools/clean-work.js raport`; katalog otwartego etapu raport pomija —
      wtedy `find`/`du`), skasowany po „tak”, liczby przed i po we wpisie; artefakty spoza
      katalogu (kopie w `~/.claude/dev-mods/`, worktree `relai-release-check-*` w `%TEMP%`)
      wypisane z nazwy z tym, co się z nimi stało.

Najtwardszy jest pomiar na żywo: wiersz niezgodny po wydaniu oznaczałby kolejne wydanie. Dlatego
macierz idzie przed tagiem, a każdy wiersz niezgodny zatrzymuje etap i idzie do Łukasza.

## Na koniec (rytuał obowiązkowy — bez niego etap nie jest ukończony)

E5 jest **ostatnim etapem planu** — numeracja zostaje, punkty 2–5 wykonujesz raz, w sekwencji
zamknięcia planu (D-36) ze skilla `relai-planning` (`plan-closing.md`, wczytany narzędziem Skill).

1. `docs/plany/POPRAWKI_MODOW/STATUS.md`: E5 → `ZREALIZOWANY <data>`, linia w dzienniku wdrożenia.
1a. Katalog roboczy `.claude/relai/work/POPRAWKI_MODOW/E5/` — raport, „tak”, kasowanie; liczby
   przed i po do wpisu zamykającego, artefakty spoza katalogu z nazwy.
2. Wpis dziennika — **raz, w sekwencji zamknięcia planu**: wpis zamykający „dowiezione vs plan”
   z częścią etapową E5 (cztery sekcje szablonu, liczby z 1a, lekcje, przegląd ryzyk), podpis
   `Autor: RelAI (Opus 5.5) + Lukasz`.
3. Bramki manualne — **w sekwencji zamknięcia planu**, punkt 1 (blokujący): każda otwarta pozycja
   rozstrzygnięta albo świadomie zostawiona z przeniesieniem do `STATE.md`.
4. `docs/STATE.md` — **raz, w sekwencji zamknięcia planu** (punkt 3), razem z odnogami (punkt 2),
   archiwum planu, przepięciem linków i linią „Aktywny plan” w `CLAUDE.md` i `AGENTS.md`.
5. Następnego promptu nie ma — w jego miejscu **sekwencja zamknięcia planu** kroki 1–9 (z 7a),
   zakończona podsumowaniem i jednym pytaniem o następcę planu po wpisaniu poprawnej linii.
6. Commit — propozycja, conventional po angielsku, raz na końcu całości; `git push origin main`
   wyłącznie jako krok ⚑ komendy wydania.
