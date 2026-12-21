# RelAI — budowa pluginu (projekt dogfoodingowy)

> Kopia `CLAUDE.md` dla Codeksa, zsynchronizowana 2026-10-27. Od pierwszej sekcji `##` treść jest
> identyczna z `CLAUDE.md` — zmieniasz oba pliki naraz; rozjazd zgłasza hook startu sesji.

Ten folder to repo pluginu **RelAI** („Twój projekt pamięta wszystko") — frameworka dokumentacyjno-procesowego dla Claude Code. Projekt prowadzi się według zasad, które sam buduje. Trzymaj ten plik krótkim — szczegóły są w `docs/`.

## Rytuał startu sesji

Uruchom `node .claude/relai/tools/start-digest.js` i przeczytaj jego wyjście — to cały odczyt
startu: stan, ryzyka, ostatni wpis dziennika, ustawienia, aktywny plan i indeks „Zasad aktywnych”.
**Zanim pierwszy raz zmienisz plik, porównaj zadanie z wyzwalaczami indeksu; trafienie → `Read`
pełnego brzmienia tej zasady z `docs/LEKCJE.md`, dopiero potem praca.** Plików,
które skrót streszcza, nie otwierasz na starcie i nie skanujesz repo pełnotekstowo; pełne sekcje
wskazują drogowskazy na końcu skrótu. Ten plik ładuje harness — nie czytasz go drugi raz.
Rejestru decyzji **nie czytasz na starcie** — `docs/DECYZJE.md` otwierasz, gdy temat dotyka
decyzji; decyzji zamrożonych **nie proponujesz ponownie**. Aktywny plan wskazuje linia „Aktywny
plan" pod tabelą „Stan prac"; tabela ma najwyżej pięć wierszy-drogowskazów (`SPEC_CLAUDE_MD.md`),
plany zamknięte są w `docs/archiwum/plany/` i w `docs/STATE.md`.

**Frazy sesji:** „kontynuujemy pracę" → rytuał startu, akapit „gdzie jesteśmy" **i jedno zdanie
z propozycją najbliższego kroku**; „sprawdź status" → stan, plany, ryzyka, zaległości
dokumentacyjne; „kończymy na dziś" → sync dokumentów, rotacja, sprzątanie artefaktów
roboczych, wpis do dziennika, przegląd ryzyk, propozycja commita; „gotowi do wydania?” → komenda projektowa
`/relai-release` (`.claude/commands/`; w Codeksie i Cursorze sam raport
`node core/tools/release-check.js`, bez publikacji). Pełna ściąga: [docs/KOMENDY.md](docs/KOMENDY.md).
**Podpowiedź wydania:** przy „kontynuujemy pracę” (po akapicie „gdzie jesteśmy”) i w podsumowaniu
zamknięcia planu uruchom `node core/tools/release-hint.js` (~1 s). Linia na wyjściu → jedno zdanie
o gotowości wydania z jej liczbą plików i komponentami; puste wyjście → nic nie mówisz.

**Sprawa przeterminowana:** pozycja sekcji „Czeka na człowieka" starsza niż `N` dni (wiersz
`Przegląd spraw człowieka` w [docs/USTAWIENIA.md](docs/USTAWIENIA.md), domyślnie 30) wymusza
decyzję **przed** akapitem „gdzie jesteśmy": pytasz partiami po cztery — zamknąć / odroczyć
o kolejne `N` dni / rozstrzygnąć teraz. Sesja nieinteraktywna: sam raport, bez pytań — rozpoznajesz ją z kontekstu (`claude -p`, agent w tle); żaden hook jej nie sygnalizuje.
Pierwsza wiadomość sesji to komenda (zaczyna się od `/`) → najpierw komenda; rytuał startu i ten przegląd czekają na pierwszą wiadomość, która komendą nie jest.

## Stan prac

| Co | Status | Gdzie |
|---|---|---|
| Plugin RelAI — wydany, trzy adaptery | DZIAŁA (wydany w 3.11.0 z 2026-12-20 — plan TESTY_I_SPOJNOSC E1–E9; 3.11.1 z modelami 5.6 przygotowany w repo razem z podbiciem pięciu modów, czeka na wydanie; w marketplace dziewięć modów, każdy z własnym tagiem, wydane numery: relai-panel 0.24.0, relai-progress 0.8.0, relai-cache-keeper 0.14.0 („early access”), relai-mods 0.4.0, `relai-browser`, `relai-input-router`, `relai-model-router` 0.1.1, `relai-effort` 0.2.1, `relai-research` 0.1.2) | [docs/STATE.md](docs/STATE.md) |
| Plany zamknięte | 24, ostatni POPRAWKI_MODOW 2026-12-03 (wydany w 3.10.0) | [archiwum planów](docs/archiwum/plany/), [docs/STATE.md](docs/STATE.md) |
| Odnogi i wątki samodzielne | 1 otwarta: `OPIS_REPO` (od 2026-09-24); zamknięte — karty w [docs/fixy/](docs/fixy/) | [docs/STATE.md](docs/STATE.md) |

Aktywny plan: [TESTY_I_SPOJNOSC](docs/plany/TESTY_I_SPOJNOSC/STATUS.md) — ZAAKCEPTOWANY 2026-12-18, 14 etapów (Aneks D z 2026-12-21: pełna obsługa Opus 5.6 i Sonnet 5.6), od E13 Opus 5.6: zasady testowania zakresowego (mapa `docs/TESTY.md`, narzędzie `test-scope.js`, hook ostrzegający) i spójność z audytu promptów (pierwszeństwo RelAI, modele, załoga, kolizje z otoczeniem) dla Claude Code i Codeksa, E1–E9 wydane w 3.11.0, dalej wydania 3.11.1 i 3.12.0; E1–E9 zrealizowane, E13 (lista i ceny 5.6, wydanie 3.11.1) w toku — praca zrobiona, czeka na wydanie, dalej E10 → E14 → E11 → E12; zastąpił ZAKRES_TESTOW (w archiwum, zero etapów). [LEKKA_INSTALACJA](docs/plany/LEKKA_INSTALACJA/STATUS.md) — ZAAKCEPTOWANY 2026-12-03, 5 etapów — czeka na cały plan TESTY_I_SPOJNOSC (decyzja Łukasza 2026-12-18); jego E1 rusza po aneksie z nowym drzewem bazowym. Ostatni zamknięty: [POPRAWKI_MODOW](docs/archiwum/plany/POPRAWKI_MODOW/STATUS.md), 2026-12-03 (wydany w 3.10.0). [PANEL_CODEX](docs/plany/PANEL_CODEX/STATUS.md) **WSTRZYMANY 2026-10-27** decyzją Łukasza.

## Reguły procesu

- **PANEL_CODEX (wybór 2026-10-08; plan WSTRZYMANY 2026-10-27):** autor planu i wykonawca etapów — `gpt-6.1-sol` w Codeksie, w świeżych sesjach. Plan jest osobny i rusza dopiero po pełnym zamknięciu PANEL_CLAUDE oraz akceptacji PANEL_CODEX; jego E1 pozostaje `OCZEKUJE` do spełnienia bramek.
- Plan zamrożony po akceptacji; zmiany wyłącznie datowanymi aneksami. Odchylenie fundamentalne → propozycja nowego planu z linkiem do starego.
- Wykonanie etapów: świeże sesje **Opus** (D-85) wg `PROMPT_ETAP_N.md`; wyjątek E7 z 2026-09-05:
  **`gpt-5.6-terra/high` w Codeksie**. Architektura i plany: Opus w bieżącej sesji (D-84 zmieniona
  2026-10-14 — wymóg Fable odwołany). Na
  starcie etapu porównaj klasę modelu sesji z klasą z promptu (lista modeli): słabsza klasa
  zatrzymuje pracę przed zapisem, ta sama albo wyższa — praca i jedno zdanie o różnicy.
- Każdy etap kończy się rytuałem „Na koniec": aktualizacja STATUS → wpis do DZIENNIKA → wygenerowanie promptu następnego etapu. Zadanie bez tego rytuału NIE jest ukończone.
- Wątek spoza zakresu etapu → zatrzymaj się i zapytaj: odnoga (`/relai-branch`), aneks do planu czy
  „świadomie odłożone" do dziennika. Nigdy „przy okazji".
- Dokumentacja po polsku, kod i identyfikatory po angielsku, commity conventional po angielsku.
- Sekrety nigdy w plikach śledzonych; klucze wyłącznie w `.env` (gitignored).
- Nieoczywiste zachowanie narzędzia, kolejność kroków, wymóg środowiska → [docs/PULAPKI.md](docs/PULAPKI.md); zajrzyj tam, zanim uznasz, że coś jest zepsute.
- Tekst z backslashem (wyrażenie regularne, ścieżka Windows) nie idzie przez powłokę ani przez literał
  innego języka: skrypt z takim tekstem piszesz narzędziem Write/Edit, a wzorzec sprawdzasz kontrolą
  pozytywną na materiale, który musi trafić (L-0116, L-0119, L-0127, L-0130).
- Tekst dokumentu z backtickiem zmieniasz wyłącznie narzędziem Edit/Write — nigdy podmianą
  w powłoce, także „krótką” (L-0198, L-0207).
- W poleceniu Bash nigdy gołe `cd` — ścieżka w argumencie albo podpowłoka `( cd … && … )`
  (L-0298, L-0302).

## Reguły profilu (prompty)

- Pierwszy artefakt (prompt, instrukcja, szablon) → powstaje rejestr `docs/ARTEFAKTY.md`.
- Każda zmiana artefaktu podbija jego wersję w rejestrze: co się zmieniło i po co.
- Poprzednia wersja zostaje: w historii gita albo jako datowana kopia w
  `docs/archiwum/artefakty/`. Nigdy ciche nadpisanie.
- Rejestr odpowiada na pytanie „po co", dziennik na pytanie „co się działo" — nie mieszasz ich.

## Implementation guidelines (sekcja niemutowalna)

- **Think before coding**: nie zakładaj — sprawdź; niejasność → pytanie, nie domysł.
- **Simplicity first**: najprostsze działające rozwiązanie; zero spekulacyjnej generyczności (YAGNI).
- **Surgical changes**: zmieniaj minimum konieczne; nie refaktoryzuj przy okazji.
- **Goal-driven**: każda zmiana mapuje się na cel etapu; poza zakresem → do DZIENNIKA jako „świadomie odłożone".
