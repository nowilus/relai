---
name: relai-handover
description: "Assembles a project handover package in one HTML file — state, document map, plans and stages, open risks, where to start. Use when the project goes to someone else — „przekazanie projektu”, „pakiet przekazania”, „handover”."
---


# /relai-handover — pakiet przekazania projektu

Argument (opcjonalny): tekst podany przez użytkownika po nazwie skilla w wiadomości, która go wywołała (brak tekstu = brak argumentu)

Odbiorcą jest **człowiek**, który dostaje projekt i nie zna go — nowy programista, klient,
współpracownik na zastępstwie. Twoje zadanie: zostawić jeden plik HTML, który otwiera się
dwuklikiem, działa bez internetu i odpowiada na pytanie „co ja właściwie dostałem i od czego mam
zacząć".

Ta komenda **niczego nie migruje i nie adoptuje**. Wytwarza dokument i tyle. Adopcja projektu
przez RelAI to osobna sprawa (`/relai-adopt`, D-70).

---

## Krok 0 — czy to projekt RelAI

Marker `Wersja RelAI:` w `docs/USTAWIENIA.md` (albo odpowiedniku). Brak → jedno zdanie i koniec:
pakiet przekazania powstaje z dokumentów RelAI, więc bez nich nie ma z czego go złożyć.

## Krok 1 — materiał

Czytasz **w tej kolejności** i tylko to:

| Źródło | Co z niego bierzesz |
|---|---|
| `docs/STATE.md` | cały — to jest rdzeń sekcji 1 |
| `CLAUDE.md` | reguły procesu, linia „Aktywny plan" |
| `README.md` | jak to uruchomić, mapa `docs/` |
| `docs/DZIENNIK.md` | tabela „Stan otwartych ryzyk" + **trzy ostatnie** wpisy (nie więcej) |
| `docs/plany/*/STATUS.md` | plany otwarte: etapy zrealizowane, etap następny, model wykonawczy |
| `docs/DECYZJE.md` | wyłącznie te decyzje, których nieznajomość zaboli nowego (zamrożone zakazy) |
| `docs/USTAWIENIA.md` | preferencje, które nowy ma respektować |
| `docs/LEKCJE.md` | wyłącznie sekcja „Zasady aktywne" |
| `git log --oneline -15`, `git status` | tempo prac, niezacommitowane zmiany |

Czego **nie** robisz: nie czytasz kodu w poszukiwaniu architektury i nie opisujesz modułów, których
nie ma w dokumentach. Pakiet przekazania mówi to, co projekt o sobie zapisał — jeśli czegoś nie
zapisał, to też jest informacja i piszesz o niej wprost.

## Krok 2 — skąd szablon (kolejność wiążąca)

Korzystasz z **tego samego szablonu co plany HTML** — nie piszesz drugiego:

1. `docs/zasoby/HTML_PLAN/` — nadpisanie lokalne projektu (D-62). Istnieje → używasz i nie
   zaglądasz dalej.
2. `.claude/relai/templates/HTML_PLAN/` — kopia z pluginu utrzymywana przez hook `session-context`.
3. Nie ma ani jednego → powiedz o tym wprost i poproś o sesję z `--add-dir` na katalog pluginu.
   **Nie improwizuj własnego HTML-a** — pakiet ma wyglądać jak reszta dokumentów projektu.

`komponenty.html` i `zbuduj.js` bierzesz z **tej samej** lokalizacji co szablon. Lokalny szablon może
być starszy: rzeczy, której w nim nie ma (rysunki, szlak), nie dodajesz.

## Krok 3 — złożenie pliku

1. **Skopiuj** `szablon.html` do `docs/zasoby/PRZEKAZANIE_RRRR-MM-DD.html` (data z kontekstu sesji;
   data w nazwie jest tu dozwolona — to snapshot, nie dokument bieżący, D-12). Argument komendy
   nadpisuje ścieżkę.
2. **Przerób nagłówek dokumentu:**
   - `<title>PLAN — {{TYTUL}}` → `<title>PRZEKAZANIE — {{TYTUL}}`,
   - `<span> · plan</span>` w spisie → `<span> · przekazanie</span>`, `aria-label="Sekcje planu"` →
     `aria-label="Sekcje pakietu"`,
   - `<p class="nadpis">plan wdrożenia · {{DATA}}` → `pakiet przekazania · {{DATA}}`,
   - `{{TYTUL}}` = nazwa projektu, `{{PODTYTUL}}` = jedno zdanie, czym ten projekt jest,
   - `{{STATUS}}` = stan projektu jednym słowem (np. „w budowie", „utrzymanie", „wstrzymany").
3. **Metki w szyldzie** — szablon ma cztery, przeznaczone dla planu. Zmieniasz ich słowa, liczbę
   i rysunek (`<use href="#r-…"/>`), po kolei: `stan` + `{{STATUS}}` (`r-medal`), `dokumentów` + liczba
   plików w `docs/` (`r-ksiegi`), `otwartych ryzyk` + liczba (`r-ostrzezenie`), `aktywny plan` + nazwa
   albo „brak” (`r-mapa`). Znaczników `{{LICZBA_ETAPOW}}`, `{{PRACOCHLONNOSC}}` i `{{MODEL_WYKONAWCZY}}`
   oraz etykiety SZACUNEK w pakiecie nie ma.
   **Szlak etapów** (komponent 13) w miejsce `<!--{{SZLAK_ETAPOW}}-->`: etapy aktywnego planu ze stanami
   z jego `STATUS.md` (`zrobiony`, `teraz`, `gotowy`), stan także słowem w `<small>`; przystanki
   prowadzą do `#s4`, bo tabeli etapów tu nie ma. Projekt bez aktywnego planu → zostawiasz znacznik,
   builder go usunie.
4. **Sekcje.** Szablon ma dziesięć bloków `<section id="sN">`. Zostawiasz **sześć pierwszych**
   i zmieniasz ich tytuły; bloki `s7`–`s10` **usuwasz w całości** (od `<section` do `</section>`)
   razem z odpowiadającymi im pozycjami w `<nav>`. Zostawionym pozycjom `<nav>` dajesz krótkie nazwy
   nowych sekcji, a kamieniom milowym rysunek z tabeli. `{{SZEPT_1}}`…`{{SZEPT_6}}` to półzdanie
   obok nagłówka: po co ta sekcja jest albo ile w niej pozycji („2 wysokie, 1 średnie”):

   | # | Tytuł sekcji | Rysunek | Czym wypełniasz |
   |---|---|---|---|
   | 1 | Co to za projekt | `r-skrzynia` | dwa–trzy akapity z `STATE.md` i `README.md`: po co to jest, komu służy, w jakim jest stanie |
   | 2 | Mapa dokumentów | `r-ksiegi` | tabela (komponent 4): plik · po co jest · kiedy do niego zajrzeć |
   | 3 | Gdzie jesteśmy | `r-kompas` | co działa, co jest w toku, co ostatnio zamknięto — z trzech ostatnich wpisów dziennika |
   | 4 | Plany i etapy | `r-mapa` | tabela planów: temat · status · etap ostatni · etap następny · model wykonawczy. Brak planów → jedno zdanie |
   | 5 | Otwarte ryzyka | `r-ostrzezenie` | tabela z dziennika 1:1, kolumny w tej samej kolejności, bez skracania mitygacji; naklejki poziomu i statusu (komponent 5); wierszy tyle, ile mówi metka w szyldzie |
   | 6 | Od czego zacząć | `r-cel` | **najważniejsza sekcja** — 3–5 ponumerowanych kroków dla nowej osoby, pierwszy wykonalny w pierwszej godzinie |

5. **Uwagi na boku** (komponent 1) — po jednej w sekcjach 1, 5 i 6. To jest miejsce na
   zdanie, którego nie ma w żadnym dokumencie: „tego się nie da uruchomić bez dostępu X",
   „ten moduł jest najstarszy i najbardziej kruchy". Znaki `&`, `<` i `>` z cudzego tekstu zapisujesz
   w całym pakiecie jako `&amp;`, `&lt;` i `&gt;`, a cudzysłów prosty w atrybucie jako `&quot;`.
   Odnośnik Markdown zamieniasz na `<a href>` ze ścieżką liczoną od `docs/zasoby/`, a `**` i backticki
   na `<b>` i `<code>`.
6. **Symulator** — pakiet przekazania go nie ma. Znacznik `/*{{SKRYPT_SYMULATORA}}*/` zostawiasz
   nietknięty, builder usunie go po cichu.
7. **Stopka:** `{{PODPIS}}` = `RelAI (<model>) + <autor z git config>` (D-63),
   `{{TEMAT_PLANU}}` = nazwa projektu.
8. **Uruchom builder:**
   `node .claude/relai/templates/HTML_PLAN/zbuduj.js docs/zasoby/PRZEKAZANIE_RRRR-MM-DD.html`
   (albo z `docs/zasoby/HTML_PLAN/`, jeśli stamtąd wziąłeś szablon). Kod 1 znaczy
   niewypełniony znacznik albo nieznaną nazwę rysunku — **to błąd, nie ostrzeżenie**; kod 2 to złe
   wywołanie albo niepełna kopia szablonu.

## Krok 4 — weryfikacja

Sprawdzasz na powstałym pliku, nie z pamięci:

1. Zero wystąpień `{{` w pliku.
2. Zero `http://` i `https://` w atrybutach `src`, `href` i w `url()` — pakiet ma działać bez sieci.
   Linki do dokumentów projektu są **względne** (`docs/STATE.md`) i to jest w porządku.
3. Sześć bloków `<section`, tyle samo pozycji w `<nav>`.
4. Builder skończył kodem 0, a w pliku jest reguła `@font-face` z `data:`.
5. Otwierasz plik i sprawdzasz, że spis prowadzi do sekcji, rysunki widać, a strona nie przewija się
   w poziomie.

## Krok 5 — wpis w dzienniku i podsumowanie

Powstanie pakietu to zmiana funkcjonalna → wpis w `docs/DZIENNIK.md` w tej samej turze (D-44),
wg `SPEC_DZIENNIK.md`. W sekcji „Zweryfikowane" wypisujesz wynik pięciu kontroli z Kroku 4.

Podsumowanie dla użytkownika: gdzie leży plik, ile waży, co zawiera i **czego w nim celowo nie ma**
(sekretów, dostępów, wartości haseł — D-42). Plus jedno zdanie: pakiet jest zdjęciem stanu na dziś,
więc po większej zmianie generuje się go ponownie.

---

## Zakazy tej komendy

- Nie wpisujesz do pakietu żadnych sekretów, tokenów, haseł ani zawartości `.env`. Wskazujesz
  **nazwy** zmiennych i miejsce, gdzie sekret ma być ustawiony (D-42).
- Nie piszesz własnego szablonu HTML ani nie dokładasz reguł CSS pod ten jeden dokument — wygląd
  zmienia się wyłącznie przez tokeny w `:root`.
- Nie opisujesz architektury, której nie ma w dokumentach; brak dokumentu odnotowujesz jako brak.
- Nie migrujesz, nie adoptujesz i nie „porządkujesz przy okazji" — to jest `/relai-adopt` (D-70)
  i `/relai-audit` (D-45).
- Nie nadpisujesz wcześniejszego pakietu z tego samego dnia — dokładasz `_2`.
