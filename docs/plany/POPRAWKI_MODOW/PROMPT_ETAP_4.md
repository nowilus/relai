# PROMPT_ETAP_4 — Skrót raportu wydania: tryb `--skrot` w `release-check.js`, krok 1 `/relai-release`, zamknięcie P-077

Plan: POPRAWKI_MODOW • Etap: **E4 z E5** • Wygenerowano: 2026-12-02 (autor: Opus 5.5, w rytuale „Na koniec” E3) • Wykonawca: **Opus 5.5 w Claude Code** (D-85, świeże sesje) — `/effort medium`

> **Kontrola modelu:** ten etap wykonuj wyłącznie na modelu klasy **strong**, w tym narzędziu:
> **Opus 5.5** (lista modeli claude-code z dnia 2026-11-10; wybór Łukasza 2026-12-02). Jeśli sesja
> działa na innym modelu — zatrzymaj się i poproś o przełączenie, zanim cokolwiek zapiszesz.
> Zalecany poziom `/effort`: `medium` — jeden skrypt, jedna komenda i test; ryzykiem jest ukrycie
> czerwieni, nie złożoność.

## Co przeczytać na start (w tej kolejności, nic więcej)

| Plik | Po co |
|---|---|
| wyjście `node .claude/relai/tools/start-digest.js` | rytuał startu: stan, ryzyka, indeks „Zasad aktywnych” |
| `docs/plany/POPRAWKI_MODOW/STATUS.md` | tabela etapów, bramki E5 |
| `docs/plany/POPRAWKI_MODOW/PLAN.html` — sekcja 5 (akapit E4 i „Punkty styku”), 6 (wiersz E4), 7 (R4), 8 („Skrót raportu przy kodzie 2”), 10 (Aneksy A–C) | zakres, ryzyko ukrycia czerwieni, przypadek brzegowy |
| `docs/DZIENNIK.md` — wyłącznie wpis „2026-12-02 — POPRAWKI_MODOW E3” | co dowiózł E3, co odłożył |
| `docs/PULAPKI.md` — P-077 | objaw, obejście filtrem w scratchpadzie, co zamyka ten etap |
| `docs/LEKCJE.md` | wyłącznie pełne brzmienie zasad 2, 3, 5, 6, 13 oraz wpisy L-0341 i L-0345 (L-0308 jest w `docs/archiwum/lekcje/LEKCJE_L-0273_L-0308.md`) |
| `.claude/relai/templates/SPEC_PULAPKI.md` — linie 78–125 | jak pułapka zmienia status na `NIEAKTUALNA` i dokąd idzie |
| `core/tools/release-check.js` — linie 1–60 (flagi, `argumenty`) i 330–459 (`raportTekst`, `sprawdz`, `main`) | kształt raportu, kod wyjścia, ścieżka błędu `{ kod: 2, blad }` |
| `core/process/tests/release-check.test.js` — początek pliku i jeden test z `--json` | jak testy wołają skrypt na fiksturze (`release-fixture.js`) |
| `.claude/commands/relai-release.md` — Krok 1 i Krok 2 (linie 18–50) | które pola raportu komenda czyta; zdanie „~10–15 KB” do poprawy |
| `docs/ARTEFAKTY.md` — wiersz `/relai-release` (wersja 3) | podbicie wersji artefaktu przy zmianie komendy |

Pliki duże czytasz zakresami poniżej 100 linii. Polecenia Bash bez `cd` — także bez `cd <repo> &&`
na początku łańcucha (L-0298, L-0345); ścieżka w argumencie. Wyrażenie regularne, ścieżka
z backslashem i tekst z backtickiem — wyłącznie Write/Edit (L-0116, L-0198); `python3` z Bash nie
wołasz (L-0344). Pełny przebieg `release-check.js` trwa ~2 min (FAKT 3.9.0), `node --test
core/process/tests/release-check.test.js` ~103 s (FAKT 2026-12-02) — Bash z `timeout: 600000`.

## Decyzje już podjęte — nie otwierasz ich ponownie

- Plan zaakceptowany 2026-12-02 (D-33): pięć etapów, jedno wydanie w E5, wykonawca Opus 5.5.
- Wariant z planu (sekcja 5, E4): **tryb skrótu w `release-check.js`** z polami, które czyta
  Krok 2 komendy, i z **pełnymi `bledy`**; test porównuje skrót z pełnym JSON-em; Krok 1
  `/relai-release` używa skrótu; P-077 zamknięta. Filtr w scratchpadzie nie jest rozwiązaniem —
  to obecne obejście.
- R4 (plan): skrót nie może ukryć czerwieni — **każdy** wpis `bledy` z pełnego JSON-u jest w skrócie,
  a `czerwone` i `kod` są równe.
- Przypadek brzegowy (plan, sekcja 8): przy kodzie 2 skrót wypisuje pole `blad` bez zmian i kończy
  się tym samym kodem.
- Pełny `--json` zostaje bez zmian (czyta go hook `pre-push` przez `--rev … --wydanie` i testy);
  skrót jest dodatkowym trybem, nie zamiennikiem.
- Aneks C (2026-12-02) zrobiony w E3; w E4 opisów modów nie ruszasz.
- Granica: wersji modów i rdzenia nie podbijasz, nie tagujesz i nie publikujesz — pomiar na żywo
  całości (w tym stopka Effort po Aneksie B i zakładka „Oszczędności”), `/relai-release` z numerami
  (H2) i instalacja z marketplace to **E5**. Kodu modów (`browser/`, `input-router/`, `effort/`,
  `model-router/`, `research/`, `panel/`, `core/panel/`) w E4 nie dotykasz.

## Stan wyjściowy (co realnie zastajesz po E3)

E3 zrealizowany 2026-12-02; jeśli `git log` nie pokazuje commita E3, a `git status` pokazuje
pliki E3 (`core/panel/`, `research/`, README modów) — zatrzymaj się i zapytaj (R5). Wydane:
RelAI 3.9.1; zmiany E1–E3 niewydane. Claude Code aplikacji: 2.1.332.

```
core/tools/release-check.js            459 linii; flagi --json --szybko --tylko --mapa --repo --wydanie --komponent --rev;
                                       kod 0 gotowe / 1 czerwone / 2 nie da się (JSON: { kod: 2, blad })
core/tools/release-checks.js           kontrole (KONTROLE) — bez zmian w E4
core/process/tests/release-check.test.js   61 testów, 61 zielonych (FAKT 2026-12-02, ~103 s)
core/process/tests/release-fixture.js  fikstura repo dla testów
.claude/commands/relai-release.md      Krok 1: `node core/tools/release-check.js --json $ARGUMENTS`, zdanie „cały JSON (~10–15 KB)”
docs/PULAPKI.md                        P-077 AKTYWNA: raport z dziesięcioma komponentami > ~30 000 znaków wyniku Bash (FAKT 3.9.0)
docs/ARTEFAKTY.md                      `/relai-release` wersja 3 (2026-10-26)
```

Raport pełny przy 3.9.0 miał ponad 30 000 znaków (FAKT, obcięty „[20010 characters truncated]”);
rozmiar na dziś zmierz sam przed zmianą (jeden przebieg z `--szybko`, długość wyjścia filtrem
w tym samym poleceniu — L-0308), zanim przyjmiesz budżet skrótu.

**Czego jeszcze nie ma:** trybu skrótu w `release-check.js`; testu „skrót nie gubi czerwieni”;
Kroku 1 komendy na skrócie; zamknięcia P-077.

**Zasady do doczytania z `docs/LEKCJE.md` (pełne brzmienie):** 2, 3, 5, 6, 13.
**Ryzyka etapu:** R4, R5 (plan, sekcja 7).

## Zakres etapu

> **Katalog roboczy tego etapu: `.claude/relai/work/POPRAWKI_MODOW/E4/`.** Wszystko tymczasowe —
> zmierzone raporty, skrypty pomiaru długości — powstaje tam. Artefakt, który musi leżeć poza
> projektem (`%TEMP%`, scratchpad, worktree), wpisujesz do wpisu dziennika **z nazwy**, a jego
> nazwę zaczynasz od slugu projektu.

1. **`core/tools/release-check.js`** — flaga skrótu (nazwa po polsku jak pozostałe, np. `--skrot`;
   działa razem z `--json`, `--wydanie`, `--rev`, `--komponent`). Skrót niesie pola Kroku 2
   komendy: rewizja, wersja, tryb wydania, bazy (rdzeń; mody **tylko ze zmianami**), propozycje
   (komponent, baza, propozycja, poziom, stan, **pierwszy** powód), `zmiany` jako liczby (plików,
   typów, osobnych) zamiast list, kontrole (`id`, **pełne** `bledy`, `ostrzezenia`, `licznik`;
   `info` skrócone albo pominięte — uzasadnij), `pominiete`, `czerwone`, `kod`. Kod wyjścia taki
   sam jak bez skrótu; przy kodzie 2 wyjście `{ kod: 2, blad }` bez zmian. Komentarz nagłówka
   pliku wymienia nową flagę.
2. **`core/process/tests/release-check.test.js`** — testy najpierw (czerwone z asercji przed kodem):
   na tej samej fiksturze pełny JSON i skrót — każdy wpis `bledy` każdej kontroli pełnego jest
   w skrócie, `czerwone` i `kod` równe, pola Kroku 2 obecne; przypadek kodu 2 (np. `--rev` bez
   rewizji) daje `blad` identyczny; mutacja, która gubi choć jeden błąd, wywraca test (zasada 3).
   Budżet długości skrótu (próg — zasada 6): liczba z pomiaru, w jednostce „znaki wyjścia”, z komendą,
   która go sprawdza.
3. **`.claude/commands/relai-release.md`** — Krok 1 woła skrót (`--json --skrot $ARGUMENTS`),
   zdanie o rozmiarze z liczbą zmierzoną w tym etapie (nie „~10–15 KB”); lista pól czytanych
   w Kroku 1 zgodna ze skrótem; Krok 6 (warunek wejścia `--json --wydanie`) — rozstrzygnij, czy też
   skrót, i powiedz dlaczego. Pełny JSON zostaje opisany jako tryb dla diagnozy.
4. **`docs/ARTEFAKTY.md`** — wiersz `/relai-release`: wersja 4 z datą, co i po co (profil
   „prompty”: zmiana artefaktu podbija wersję; poprzednia w historii gita).
5. **`docs/PULAPKI.md`** — P-077 → `NIEAKTUALNA <data> — <powód>` i przeniesienie do sekcji
   „Nieaktualne” wg `SPEC_PULAPKI.md` (sekcja powstaje, jeśli jej nie ma).

## Weryfikacja (wszystkie punkty muszą przejść)

Każdy punkt Weryfikacji, który przeszedł, odhaczasz w `PROMPT_ETAP_4.md` (`- [ ]` → `- [x]`)
zaraz po jego sprawdzeniu, nie na końcu etapu; punkt, który nie przeszedł, zostaje pusty.

- [ ] Model sesji to Opus 5.5; commit E3 jest w `git log`, a `git status --short` przed pracą
      pokazuje tylko `.claude/launch.json` (inaczej — zatrzymaj się, R5).
- [ ] Liczba wyjściowa: `node --test core/process/tests/release-check.test.js` 61/61 (inna liczba →
      zatrzymaj się i zapytaj); rozmiar pełnego raportu na dziś zmierzony i wpisany do dziennika.
- [ ] Nowe testy czerwone z asercji przed kodem, zielone po; całość bez spadku (61 + nowe, 0 fail);
      mutacja gubiąca jeden błąd w skrócie wywraca test, przywrócona.
- [ ] Prawdziwe repo: `node core/tools/release-check.js --json --skrot` (pełny przebieg, bez
      `--szybko`) mieści się w budżecie z punktu zakresu 2 i czyta się **jednym** wynikiem Bash bez
      „characters truncated”; `czerwone` i `kod` równe przebiegowi pełnemu tej samej rewizji.
- [ ] Kod 2: `node core/tools/release-check.js --json --skrot --rev` (bez rewizji) → `{ kod: 2, blad }`,
      kod wyjścia 2.
- [ ] Komenda: Krok 1 `relai-release.md` woła skrót; `git grep -n "10–15 KB" -- .claude/commands` → 0;
      wiersz `/relai-release` w `ARTEFAKTY.md` ma wersję 4.
- [ ] P-077 ma status `NIEAKTUALNA` z powodem i stoi w sekcji „Nieaktualne”; wpis nie skasowany
      (dowód: `git diff` pokazuje przeniesienie, nie usunięcie treści).
- [ ] Bez spadku: `node core/tools/validate-adapters.js` → „spojne”; testy hooka
      `core/process/tests/release-pre-push.test.js` zielone.
- [ ] Granica: `git status --short` pokazuje wyłącznie `core/tools/release-check.js`,
      `core/process/tests/release-check.test.js`, `.claude/commands/relai-release.md`,
      `docs/ARTEFAKTY.md`, `docs/PULAPKI.md`, `docs/plany/POPRAWKI_MODOW/**` i dokumenty rytuału.
- [ ] Katalog roboczy `.claude/relai/work/POPRAWKI_MODOW/E4/` przejrzany
      (`node .claude/relai/tools/clean-work.js raport`; katalog otwartego etapu raport pomija —
      wtedy `find`/`du`), skasowany po „tak”, liczby przed i po we wpisie; artefakty spoza katalogu
      (worktree, pliki w `$TMPDIR` albo scratchpadzie) wypisane z nazwy z tym, co się z nimi stało.

Najtwardszy punkt to pełny przebieg na prawdziwym repo: skrót musi zmieścić się w jednym wyniku
i nie zgubić żadnej czerwieni. Gdy nie mieści się mimo skrócenia pól z Kroku 2 — zatrzymaj się
i pokaż liczby, zamiast obcinać `bledy`.

## Na koniec (rytuał obowiązkowy — bez niego etap nie jest ukończony)

1. `docs/plany/POPRAWKI_MODOW/STATUS.md`: E4 → `ZREALIZOWANY <data>`, E5 → `GOTOWY DO STARTU`,
   linia w dzienniku wdrożenia; link do `PROMPT_ETAP_5.md` w kolumnie `Prompt` po kroku 5.
1a. Katalog roboczy `.claude/relai/work/POPRAWKI_MODOW/E4/` — raport, „tak”, kasowanie; liczby
   przed i po do wpisu z kroku 2, artefakty spoza katalogu z nazwy.
2. `docs/DZIENNIK.md` — wpis wg `SPEC_DZIENNIK.md` na końcu sekcji „Wpisy”, podpis
   `Autor: RelAI (Opus 5.5) + Lukasz`; przegląd tabeli ryzyk; lekcje do `docs/LEKCJE.md`,
   pułapki do `docs/PULAPKI.md`.
3. Bramki manualne w `STATUS.md` — pozycje „Do zrobienia przez człowieka” jako `OTWARTA` albo
   `ROZSTRZYGNIĘTA <data> — <jak>`.
4. `docs/STATE.md` (sekcja „Nad czym pracujemy teraz”) i linia „Aktywny plan” w `CLAUDE.md`
   i `AGENTS.md`.
5. **Wygeneruj `PROMPT_ETAP_5.md`** wg `SPEC_PROMPT_ETAPU.md` i `stage-prompts.md` — z `PLAN.html`
   sekcja 6 (wiersz E5: macierz POMIAR na żywo dla E1–E4, `/relai-release`, weryfikacja instalacji),
   bramek E5 w `STATUS.md`, realnego stanu repo po E4 i lekcji z E4. E5 jest ostatnim etapem —
   prompt niesie sekwencję zamknięcia planu (D-36).
6. Propozycja commita: jeden, conventional, po angielsku. Bez `git push`.
