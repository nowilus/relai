# A. Możliwości silnika modów a `relai-panel` 0.25.0 (rozpoznanie, 2026-12-22)

## Jak czytać ten raport

- **[SPR]** oznacza rzecz sprawdzoną w typach, dokumentacji, changelogu, zgłoszeniu albo w kodzie panelu.
- **[PRZ]** oznacza mój wniosek lub przypuszczenie, niepotwierdzone na żywo.
- „Typy” to `ROZPOZNANIE/typy-2.1.353.d.ts`. „Stare typy” to `panel/.claude-plugin/types/claude-code/index.d.ts`.
- Wersja „od 2.1.x” pochodzi z changelogu albo z dokumentacji. Gdy źródła jej nie podają, piszę „wersja nieustalona”.

## Stan wyjściowy

- [SPR] Na kopii panelu w katalogu roboczym `claude plugin test` (CLI 2.1.355) dał **234 zaliczone, 0 błędów** w 20 plikach. Niczego w repo nie zmieniłem.
- [SPR] `claude plugin validate` na tej samej kopii przechodzi z ostrzeżeniami typów. 136 wierszy to TS7016 (brak deklaracji dla `core/*.mjs`), reszta to m.in. TS2345, TS2339 i TS7006. Sprawdzanie typów weszło w 2.1.323, a `--strict` na tych ostrzeżeniach pada.
- [SPR] Porównanie nazw w typach pokazało, że z API modów nic istotnego dla panelu nie zniknęło. Z usuniętych nazw widać głównie narzędzia wbudowane (`ProposeGoal`, `SendFeedback`, `ClaudeDesign`). Porównanie jest przybliżone (parser po wcięciach).
- [SPR] Wydania: 2.1.299 (2026-10-14), 2.1.326 (11-16), 2.1.333 (11-30), 2.1.337 (12-04), 2.1.339 (12-07), 2.1.353 (12-18), 2.1.355 (12-22). Źródło: `gh api repos/anthropics/claude-code/releases`.
- [SPR] Manifest panelu nie deklaruje minimalnej wersji silnika; w opisie stoi „measured on 2.1.295”.

## Zasada dla starszych wersji

[SPR] Starszy silnik odrzuca **całe drzewo** z nieznanym propem lub elementem (`reference.md` l. 211; dokumentacja `interface.md`: „On an earlier release, a tree that uses one doesn't draw”). Każdy nowy prop wymaga więc jednego z dwóch: bramki po `$.session.version()` (metoda jest już w starych typach, l. 3014) albo `.catch` / drugiego przebiegu rysującego bez nowości. Panel ma już taki schemat (`isDrawable` i `.catch` w `register.tsx:974-1006`).

## A1. Nowe i niewykorzystane możliwości

### A1a. Nowe od czasu budowy panelu

| Co | Od | Dowód | Co poprawi w panelu | Min. wersja i starsi |
|---|---|---|---|---|
| `$` wolno przekazać do funkcji `export function` z innego pliku | 2.1.299 | dokumentacja mods, „Pass `$` to your functions” | Rozbicie `register.tsx` (1157 linii, reguła projektu: maks. 800) i usunięcie domknięć `ioOf`/`actsOf`. Zysk dla utrzymania, nie dla użytkownika. | 2.1.299. Na starszych moduł **nie ładuje się**, więc nie ma łagodnego zejścia. |
| `Text`: `size`, `weight`, `tabular`, `mono`; odstępy `xs`–`xl` | 2.1.299 | typy l. 13885-13915; changelog | Równe kolumny kwot w „Kosztach” i „Oszczędnościach” (`tabular`), hierarchia bez rysowania nagłówków w `Svg`. Terminal i VS Code ignorują `size`, `tabular`, `mono`. | 2.1.299; bramka wersji. |
| `Text maxLines`, `wrap="clip"`, `Box overflowX="scroll"` | 2.1.326 | typy l. 19969 i 1457 | Opisy komend i dokumentów ucięte po 2 wierszach zamiast jednego (`truncate`); wiersze diffu przewijane w poziomie zamiast łamanych albo ciętych. Terminal tnie, nie przewija. | 2.1.326; bramka. |
| `Button` z dziećmi `Box`/`Svg` („karta”) | 2.1.337 | typy `ButtonProps` l. 1600+; changelog | Cały kafel dokumentu, wiersz komendy i karta rekomendowana klikalne w całości. VS Code rysuje tylko etykietę. | 2.1.337; bramka. |
| Element `Progress` (desktop i terminal) | 2.1.323–2.1.337 [PRZ], dokładna nieustalona | typy l. 13012; brak w starych `Elements` | Natywny pasek postępu etapu i progów limitu, z czytnikiem ekranu, lżejszy od `Svg`. Nie ma segmentów ani kształtów stanu, więc nie zastąpi paska „Teraz” [PRZ]. | bramka. |
| `$.fs.remove`, `rename`, `copy`, `write` z `ifVersion` | 2.1.333 | typy l. 10630-10668; changelog | Kasowanie zużytych plików zgody i przekazania (`register.tsx:630-717`); zapis bez wyścigu dwóch sesji. | `.catch` i obecne zachowanie. |
| Zdarzenie `session.load` (`/clear`, `/resume`, `/branch`, `/rewind`) i `$.session.load` | 2.1.333 | typy l. 17672-17712; `reference.md` l. 329 | Jeden hook zamiast `carried` + `session.end` + `syncSession` (`register.tsx:765-792`, `1072`). `$.session.load` działa tylko w terminalu. | Stare obejście musi zostać. |
| `$.session.info()`: `platform`, `isScreenReader`, `isWorkspaceRemote`, `state` | wersja nieustalona (brak w starych typach) | typy l. 17580-17665 | Zastępuje `$.env.get('OS')` i `uname` (`register.tsx:621-626`); przy sesji zdalnej można uprzedzić, że link otworzy się na innej maszynie. | `.catch` i stare wykrywanie. |
| `$.state` silnika: `{plugin:'engine', key:'plugins'}` (oraz `mode`, `servers`) | 2.1.333 | typy l. 7373-7432; changelog | Szary wpis brakującego moda rozróżni „nie zainstalowany”, „wyłączony” i „błąd ładowania”. `mode` pozwala przed kliknięciem powiedzieć, że w trybie auto „nowa sesja” pójdzie linkiem. | zostaje `$.command.list()`. |
| `$.ui.toast` z `place:'bar'`, `key`, `priority` | 2.1.333 | changelog; `reference.md` l. 243 | Potwierdzenie „Wysłano…” widoczne także przy przewiniętym albo zamkniętym panelu. | starszy odrzuca opcje; zostaje `say`. |
| `$.prompt.submit` z `consent` i `wait:false` | 2.1.333 | typy l. 14245-14276 | Fraza wysłana przyciskiem liczy się jako tura rozpoczęta przez człowieka (`register.tsx:556`, `runStep:583`); `wait:false` wsuwa ją w trwającą turę. Czy pomaga w trybie auto, wymaga próby. | bramka wersji. |
| `$.ui.open` z `placement:'full'`, `wait` | 2.1.334 / 2.1.333 | typy l. 11252-11285 | „Dokumenty” i diff na całą szerokość na życzenie. | starszy ignoruje `placement`; `wait` przez bramkę. |
| `$.http.fetch` z `timeoutMs` i `redirect` | 2.1.333 | changelog | `fetchPricingPage` (`register.tsx:334`) dostaje własny limit czasu. | opcje ignorowane (P-070). |
| Budżet hooka 40 s zamiast 10 s | 2.1.339 | `docs/reference.md`, tabela limitów | Mniej pustych zakładek przy wolnym `git` (`runGit`, 8 s). | na starszych zostaje 10 s. |
| `isPromptCovered`, `isFocused` pasma | 2.1.323; wersja `isFocused` nieustalona | typy l. 16378, 15986 | Ukrycie podpowiedzi klawiszy, gdy okno dialogowe zasłania prompt. Mały zysk. | prop po prostu nieobecny. |
| `usage({breakdown})`: `messageBreakdown`, `systemTools`, `modelLabel`; `promptCache` | 2.1.333 (`promptCache`), reszta nieustalona | typy l. 17271-17298, 18612 | Sekcja „Kontekst” w „Kosztach”. Aplikacja przeniosła kartę Context ([#117146](https://github.com/anthropics/claude-code/issues/117146)), więc to realna luka. Cache pilnuje `relai-cache-keeper`, nie dublować. | ukryć sekcję. |
| `BesidePrompt`, `ContextMenu` | 2.1.331 / nieustalona | `docs/reference.md`, „Render sites” | Menu pod prawym przyciskiem („Otwórz w panelu RelAI”). `BesidePrompt` to opcja, nie potrzeba. | starszy nie zna miejsca; hook się nie odpala [PRZ]. |

Świadomie pomijam jako nieprzydatne dla panelu: `$.theme.set`, tła, shadery, dźwięk, `Underlay`, `vcs.*`, `$.wasm`, `agent.report` (przydatne innym modom).

### A1b. Dostępne już wtedy, a niewykorzystane

Te pozycje nie wymagają podnoszenia wersji i dają największy zysk UX.

| Co | Dowód | Co poprawi |
|---|---|---|
| `immediate: true` przy rejestracji komendy | stare typy l. 1962; panel rejestruje bez niego (`register.tsx:835`) | `/relai-panel` wpisane w trakcie tury otworzy panel od razu, a nie po jej końcu. Hook komendy nie może wtedy zakładać stanu tury. |
| `return {}` albo `isTextDisplayOnly` z `command.run` | `register.tsx:846-855` zwraca tekst; dokumentacja: „The `text` you return … Claude reads it” | „Panel RelAI otwarty.” przestaje trafiać do kontekstu modelu. `isTextDisplayOnly` działa od 2.1.326. |
| `hotkey` i `autoFocus` na przyciskach | w `panel/hooks/*.tsx` brak trafień | W terminalu karta „Tak/Nie” i zakładki obsługiwane jednym klawiszem. VS Code ignoruje oba. |
| `focus`, `closeOnEscape`, `columns`, `rows` w `$.ui.open` | `register.tsx:442` podaje tylko `id` i `title` | Terminal: panel otwarty komendą dostaje klawiaturę, a w układzie nad promptem właściwą wysokość. |
| `$.ui.scroll` | stare typy (22 wystąpienia); panel nie woła | Karta potwierdzenia rysuje się na górze (`register.tsx:953-958`). Po kliknięciu nisko w długiej zakładce może być poza widokiem [PRZ]. Przewinięcie na górę rozwiązuje to jednym wywołaniem. Uwaga na [#106256](https://github.com/anthropics/claude-code/issues/106256). |

## A2. Rzeczy przestarzałe lub ryzykowne

1. [SPR] **Kopiowanie zgłasza sukces zawsze.** `register.tsx:909` ignoruje wynik `$.ui.copy`, który może być `{ isCopied: false, reason }` (stare typy l. 2654). Człowiek widzi „Wysłano do schowka”, choć schowek może być pusty.
2. [SPR] **Własne limity drzewa są dużo niższe od udokumentowanych.** `pane-parts.tsx:44,58` trzyma `DRAW_LIMIT = 1200` i `DRAW_CHARS = 280000` z pomiaru na 2.1.295. Dzisiejsza dokumentacja podaje 20 000 elementów, 32 poziomy i 100 000 znaków tekstu. Przez te limity panel usuwa wypełnienie arkusza albo pokazuje „Zwiń wszystko”. Nie wiadomo, czy desktop rzeczywiście rysuje więcej: próba S1.
3. [SPR] **`bold` jest wycofywany** na rzecz `weight` (changelog 2.1.299). Panel używa `bold` w kilkudziesięciu miejscach, m.in. `band.tsx:45-104`, `pane-commands.tsx:122-251`, `pane-docs.tsx:87-232`. Nadal działa; zamiana tylko za bramką wersji.
4. [SPR] **Hooki bramkujące bez `.catch`:** `command.run` (dla każdej komendy, `register.tsx:813`), `agent.spawn` (1047), `prompt.submit` (1060). Walidator wypisuje je wprost. Silnik pomija hook, który padł, więc ryzyko to głównie cicha utrata funkcji [PRZ].
5. [SPR] **Panel nie czyta `e.props.placement`.** Widżet na desktopie dostałby pełny widok. Dziś to nie szkodzi, bo aplikacja gubi `widget` ([#110908](https://github.com/anthropics/claude-code/issues/110908), otwarte).
6. [SPR] **136 ostrzeżeń TS7016** z braku deklaracji dla `core/*.mjs`, plus błędy typów w testach i kilka `any` w `card-answer.ts:75-77`. Zasłaniają prawdziwe błędy po zmianie API.
7. [PRZ] **Opis w manifeście** mówi „Early access … measured on 2.1.295”, a mody są od 2.1.287 włączone domyślnie i mają publiczną dokumentację. Manifest nie ma też `README.md` w folderze panelu (walidator katalogu zgłasza `README_MISSING` na kopii bez korzenia repo; w repo wystarczy README korzenia).
8. [SPR] **`$.mcp.call(start_session)` w trybie auto** (`register.tsx:649-668`) nadal polega na dopasowaniu tekstu odmowy klasyfikatora. Changelog nie zapowiada zmiany; `asApp` z 2.1.353 dotyczy innej rzeczy (narzędzia „app-only”).

## A3. Przegląd pułapek

| Nr | Werdykt dla panelu | Dowód |
|---|---|---|
| P-017 | Pkt 3 (jedna instancja pasma): **zastąpione** od 2.1.323 (wiersz na plugin). Pkt 5 (`$` przez import): **zastąpione** od 2.1.299. Pkt 1 (tylko pliki pluginu, ESM): **aktualne**. Pkt 2 i 4: **wymaga próby**. | dokumentacja mods; `reference.md` l. 16 |
| P-018 | Pkt 1 (brak rozmiaru i grubości tekstu): **zastąpione** 2.1.299. Brak `onPress` na `Box`: **aktualne**, ale `Button`-karta (2.1.337) to obchodzi. Białe tło `Svg`, odwracanie `plain`, `undefined` w propsie: **wymaga próby**. `Code` z `source`: aktualne. | typy l. 13885+, 1600+ |
| P-020 | Brak dopisywania do pliku: **aktualne** (jest za to `ifVersion`). `/clear` bez `session.start`: aktualne, ale jest `session.load`. Liczenie tokenów i cache: **nie da się rozstrzygnąć bez próby**. | typy l. 10630, 17672 |
| P-021 | `cwd` idzie za `cd`: **aktualne** (brak w typach korzenia projektu; `configRoot` to co innego). Brak tooltipa: **aktualne**, `<title>` w interaktywnym `Svg` działa. `key` tylko na `Box`, szerokość ~380 px, wysokość natywnego przycisku: **wymaga próby**. | typy l. 17580+ |
| P-022 | Własny `command.run` nie przechodzi przez hook modu: **aktualne** (pomijanie rekurencji). `/clear` z przycisku kasuje rozmowę: aktualne. | P-075; `reference.md` |
| P-023 | Pkt 7 (próg ~1200 elementów): **wymaga próby**, dokumentacja mówi 20 000. Pkt 7a (link w `Markdown` gubi kliki): **wymaga próby**; 2.1.304 i 2.1.337 naprawiały inne utraty kliknięć. Pkt 8 (`Link` tylko https): **aktualne**; format diffu na desktopie: wymaga próby. Pkt 9 (klikalne tylko `Button` i `Link`): częściowo zastąpione kartami. Pkt 10 (`$` tylko lokalnie): **zastąpione** 2.1.299. | dokumentacja, „Link in the Desktop app” |
| P-024 | Binarka 2.1.280 na PATH: **nieaktualne** (PATH daje 2.1.355). Centrowanie interaktywnego `Svg`, pusty `alt`, komórka 9,8 px: **wymaga próby** (typy wymagają teraz niepustego opisu: `alt` „required”). | `claude --version`; `SvgProps` |
| P-026 | Nagłówek 12 znaków: panel nie używa `$.ui.ask`, **nie dotyczy**. Brak kasowania plików: **naprawione** 2.1.333. Id sesji po `/clear`: aktualne, `session.load` daje czystszy sygnał. | typy l. 10640 |
| P-038 | **Aktualne** (zachowanie SVG w przeglądarce, nie silnika). | — |
| P-039 | **Aktualne** (JavaScript). | — |
| P-040 | Rozwiązane już 2026-10-14. | PULAPKI |
| P-041 | **Wymaga próby** (zachowanie aplikacji; dokumentacja ani changelog o tym nie piszą). | — |
| P-042 | Mod nie zna motywu: **aktualne** (w `EngineState` nie ma motywu). `Svg` może czytać `prefers-color-scheme`. | typy l. 7373+; `look.md` |
| P-043, P-044 | Układ jak CSS i surowe kolory: **wymaga próby**; źródła nie zapowiadają zmiany. | — |
| P-045 | `hover`/`press` na węźle: **wymaga próby** (od 2.1.299 drzewa w teście mają też `part`). | changelog 2.1.299 |
| P-047 | Narzędzie zrzutu, **nie dotyczy silnika**. | — |
| P-050 | **Wymaga próby**. | — |
| P-051 | **Aktualne**: `variant` to nadal tylko `primary` i `secondary`, `plain` osobno. | typy `ButtonProps` |
| P-052, P-053 | Dotyczą `relai-mods`, **nie panelu**. | — |
| P-057 | **Wymaga próby**; od 2.1.321 wywołania z modu nie pytają o zgodę, ale o klasyfikatorze auto źródła milczą. | changelog 2.1.321 |
| P-063 | `turn.step` tylko jako generator: **aktualne** (panel tak robi). Brak dopisywania: aktualne. | `register.tsx:1011` |
| P-064 | `h` w `.tsx`: **aktualne** [PRZ]. Reszta nie dotyczy panelu. | — |
| P-065, P-066, P-067 | **Nie dotyczą panelu.** | — |
| P-068 | Budżet 10 s: **zastąpione** (40 s od 2.1.339). Reszta nie dotyczy panelu. | tabela limitów |
| P-070 | `timeoutMs`/`redirect` w `fetch`: **naprawione** 2.1.333. | changelog |
| P-074 | Dotyczy pomiarów; **wymaga próby**. | — |
| P-075 | **Aktualne** (pomijanie rekurencji). Panel tylko obserwuje cudze agenty. | `reference.md` |
| P-076 | **Aktualne**, tak działa silnik od 2.1.323; panel ma właściwe obejście (`register.tsx:1149`). | dokumentacja mods |
| P-078, P-082 | **Nie dotyczą panelu** (brak `$.agent.spawn` i `$.ui.ask` w kodzie panelu poza testami). | grep |

## A4. Zgłoszenia i zmiany, które nas dotyczą

### Zgłoszenia w anthropics/claude-code (stan z 2026-12-22)

| Zgłoszenie | Data, stan | Znaczenie |
|---|---|---|
| [#119233](https://github.com/anthropics/claude-code/issues/119233) | 2026-12-21, otwarte | Windows, desktop, 2.1.353: wiersze `AbovePrompt` się nie rysują, `Pane` działa. Autor pisze, że wróciły w nowym procesie sesji. Pasmo nie może być jedynym miejscem karty. |
| [#106118](https://github.com/anthropics/claude-code/issues/106118) | 2026-10-30, otwarte (oznaczone jako stale) | Desktop: pasmo pojawia się dopiero po pierwszej wiadomości. |
| [#106256](https://github.com/anthropics/claude-code/issues/106256) | 2026-10-30, otwarte | Po naciśnięciu przycisku przewijanie długiego panelu przeskakuje (potwierdzone na 2.1.351, macOS). |
| [#106595](https://github.com/anthropics/claude-code/issues/106595) | 2026-11-01, otwarte | Rozwinięcie lub zwinięcie panelu odbiera mu klawiaturę bez sygnału. |
| [#103086](https://github.com/anthropics/claude-code/issues/103086) | 2026-10-17, otwarte | Windows: przyciski panelu nie zgłaszają naciśnięć. U nas działają. |
| [#107029](https://github.com/anthropics/claude-code/issues/107029) | 2026-11-03, otwarte | Desktop: panel pusty, `surfaces()` puste przez całą sesję. |
| [#110908](https://github.com/anthropics/claude-code/issues/110908) | 2026-11-18, otwarte | Desktop gubi `placement:'widget'`. |
| [#111244](https://github.com/anthropics/claude-code/issues/111244) | 2026-11-19, otwarte | Ostatni panel nie dawał się zamknąć; komentarz mówi o naprawie w aplikacji 18.19841.1. |
| [#104903](https://github.com/anthropics/claude-code/issues/104903) | 2026-10-24, otwarte | Panel moda nie zostaje otwarty między sesjami (prośba). |
| [#99217](https://github.com/anthropics/claude-code/issues/99217), [#119142](https://github.com/anthropics/claude-code/issues/119142) | 10-03 i 12-21, otwarte | Remote Control nie rysuje UI modów. |
| [#100797](https://github.com/anthropics/claude-code/issues/100797) | zamknięte 2026-12-17 | Desktop 19.9903.1 nie przebudowuje już niezmienionych `Svg`. |
| [#104259](https://github.com/anthropics/claude-code/issues/104259), [#103814](https://github.com/anthropics/claude-code/issues/103814) | zamknięte 11-02 | Szare tło pasma (zamknięte; z treści nie wynika, czy coś zmieniono) i odrzucane naciśnięcia po zmianie propsów. |

PR-y w repo dotyczące modów to głównie wbudowane mody `diff` i `sec-default` (np. #99141: panel otwarty zanim da się go narysować jest zachowywany). Nie znalazłem PR-a zmieniającego coś, co panel obchodzi.

### Changelog ([CHANGELOG.md](https://github.com/anthropics/claude-code/blob/main/CHANGELOG.md))

- Poprawki pomagające panelowi bez zmian w kodzie [SPR]: 2.1.299 (`$.ui.open` nie udaje sukcesu tam, gdzie nic nie rysuje), 2.1.304 (ginące kliki przy przyciskach bez `key`), 2.1.323 (`isPromptCovered`), 2.1.333 (migotanie przy szybkim rysowaniu, zawieszenie przy `Code` w wierszu), 2.1.336 (drugi klik w terminalu), 2.1.337 (ginące naciśnięcia, gdy hook jeszcze liczy, a mod przerysowuje; zakładki paneli zachowują przewinięcie).
- Zmiany mogące łamać zgodność [SPR]: 2.1.299 (drzewa w `plugin test` mają `part: { plugin }`), 2.1.299 (`turn.start` słyszy też subagentów; panel go nie hakuje), 2.1.323 (pasmo po wierszu na plugin; już obsłużone), 2.1.326 (`$.ui.backdrop`/`engine.create` — panel nie używa), 2.1.333 (nowe zdarzenia `session.*` trafiają do hooków z `*`; panel takich nie ma).
- W 2.1.354 doszły Opus 5.6 i Sonnet 5.6 z nowymi cenami; to sprawa cennika w panelu, nie API modów.

## A5. Co wymaga próby na żywo

Wszystkie sondy to mały mod w `dev-mods`, desktop na Windows, jasny i ciemny wygląd.

| Nr | Pytanie | Najprostsza sonda |
|---|---|---|
| S1 | Ile naprawdę narysuje panel | Przycisk „+500 wierszy” i drugi „+50 `Svg`”; zapisać liczbę elementów i znaków w chwili, gdy panel pustoszeje albo stoi linia `refused`. |
| S2 | `Button`-karta na desktopie | Jeden `Button plain` z `Box`, ikoną `Svg` (nieinteraktywną) i dwoma `Text`; sprawdzić klik w każdym miejscu, hover, układ w wąskim panelu i to samo w terminalu. |
| S3 | Czy karta potwierdzenia ginie poza widokiem i czy `$.ui.scroll` ją przywraca | Długi panel, przycisk na dole ustawia kartę na górze i woła `$.ui.scroll`; przy okazji powtórzyć #106256. |
| S4 | `immediate: true` | Zarejestrować komendę otwierającą panel, wpisać ją w trakcie długiej tury. |
| S5 | Tryb auto: `mcp.call(start_session)` i `prompt.submit({consent})` | Dwa przyciski w sesji auto; zapisać odpowiedź silnika. Sesję zakładać tylko za zgodą człowieka. |
| S6 | `session.load` na desktopie | Hook logujący do panelu; `/clear`, wznowienie, cofnięcie; porównać `$.session.id()`. |
| S7 | `Text size/weight/tabular`, `maxLines`, `overflowX`, `Progress` | Jedna zakładka z każdym z nich; zrzut człowieka w obu wyglądach. |
| S8 | Stare obejścia układu (P-021 pkt 2–3 i 6, P-024, P-043, P-044, P-050) | Powtórzyć istniejącą sondę układu: interaktywny `Svg` w wierszu, pusty `alt`, kolumna rozciągająca wiersze, surowy kolor w `Box`. |
| S9 | Link w `Markdown` (P-023 pkt 7a) i `Code format:'diff'` (pkt 8) | Dwa linki klikane na przemian z przyciskiem; jeden hunk diffu w `Code`. |
| S10 | Pasmo w nowej i długiej sesji (#106118, #119233, P-041) | Obserwacja bez kodu: nowa sesja przed pierwszą wiadomością, potem z polem „następny krok”. |

## Czego nie sprawdziłem

- Nie czytałem w całości obu plików typów ani całej dokumentacji; porównanie typów jest po nazwach.
- Nie przeczytałem w całości `panel/hooks/pane-*.tsx`; widziałem trafienia wyszukiwania i streszczenia `register.tsx` oraz jego fragmenty 857-891 i 966-1007.
- Nie przeczytałem `examples/` poza `look.md` i `reference.md`.
- Nie robiłem żadnej próby na żywo w aplikacji.
- Ocena UI/UX z perspektywy użytkownika nie wchodziła w to zadanie.
