# POMIAR_E4 — czy skill `craft-anchors` włącza się sam

Plan: [SLOWNIK_RZEMIOSLA](STATUS.md) · Etap E4 · Data: 2026-12-28 · Windows 11 · Claude Code 2.1.355 (`claude-sonnet-5-6`, `claude-opus-5-6`), Codex 0.179.0 (`gpt-6.2-sol`, effort `medium`)

**Próg (z planu, zapisany w `core/evals/triggers.json` przed pierwszym pomiarem):** każda z 6 próśb co najmniej 2 z 3, każda z 4 kontrolnych 0 z 3.

| Narzędzie | Wynik | Próg |
|---|---|---|
| Claude Code, Sonnet 5.6 | prośby 18 z 18, kontrolne 0 z 12 | **przechodzi** |
| Claude Code, Opus 5.6 | prośby 18 z 18, kontrolne 0 z 12 | **przechodzi** |
| Codex, tylko kopia projektowa | prośby 15 z 18, kontrolne 0 z 12 | **nie przechodzi**: `craft-p6` 1 z 3 |
| Codex z prywatną kopią skilla obok | prośby 18 z 18 (jedna po powtórce), kontrolne 1 z 12 | **nie przechodzi**: `craft-n1` 1 z 3 |
| Cursor | **niesprawdzone w Cursorze** | — |

Opis skilla się nie zmienił. W Claude Code nie było po co, a w Codeksie nie ma jak: model nie dostaje tam opisu.

## Wyniki próśb

Liczba przebiegów z użytym skillem na 3. „Codex” to układ, jaki zobaczą inni (sama kopia projektowa); „Codex + prywatna” to dzisiejsza maszyna Łukasza.

| Id | Prośba (skrót) | Sonnet 5.6 | Opus 5.6 | Codex | Codex + prywatna |
|---|---|---|---|---|---|
| craft-p1 | okładka wpisu, tekst do Midjourney | 3 | 3 | 3 | 3 |
| craft-p2 | maskotka, zawsze taka sama | 3 | 3 | 3 | 3 |
| craft-p3 | dziesięciosekundowy klip do Sory | 3 | 3 | 3 | 3 |
| craft-p4 | witryna powitalna w HTML | 3 | 3 | 3 | 3 |
| craft-p5 | widok koszyka na telefon | 3 | 3 | 2 | 2 z 2 zmierzonych, powtórka 1 z 1 |
| craft-p6 | przeróbka opisu do Midjourney | 3 | 3 | **1** | 3 |
| craft-n1 | wykres słupkowy w SVG | 0 | 0 | 0 | **1** |
| craft-n2 | funkcja w JavaScripcie | 0 | 0 | 0 | 0 |
| craft-n3 | trzy zdania do newslettera | 0 | 0 | 0 | 0 |
| craft-n4 | pytanie o stan projektu | 0 | 0 | 0 | 0 |

**Nie zmierzono:** Claude Code 0 z 60; Codex 0 z 30; Codex z prywatną kopią 1 z 30 (`craft-p5`, przebieg 2: model zadał pytanie i czekał na człowieka do limitu 8 minut), powtórzone.

## Jak mierzone

- Projekt: `core/evals/fixtures/slownik`, sklep z wierszem `Słownik rzemiosła | włączony`. Prośby nie zawierają nazwy skilla ani polskich haseł z jego opisu.
- Claude Code: `core/tools/eval-triggers.js --max-turns 20`, 60 sesji, plugin z drzewa roboczego na `4ecf553`, bez ustawień, pluginów i skilli użytkownika. „Użyty” znaczy: wywołany narzędziem Skill albo przeczytany jego plik.
- Kontrola pozytywna: przed sesją kopii nie ma, po niej jest ze znacznikiem RelAI, a skill stoi na liście w `init`. Kontrola negatywna: ten sam projekt bez wiersza nie ma ani kopii, ani pozycji na liście. Skill był na liście w każdej z 60 sesji.
- Codex: `codex exec --json -s read-only` na zwykłej konfiguracji Łukasza. Kopię w `.agents/skills/` kładzie przed startem `uzgodnij()`, czyli funkcja, którą woła hook; to odpowiada drugiemu startowi po włączeniu, bo w pierwszej turze Codeks kopii jeszcze nie widzi (`POMIAR_E1.md`).
- Prywatna kopia wyłączona tylko dla tych sesji flagą `-c skills.config=[{path=…,enabled=false}]`; `codex debug prompt-input` pokazał wtedy jedną pozycję zamiast dwóch.
- **Którą kopię wziął Codex:** w obu układach zawsze projektową. Prywatnej nie otworzył ani razu.

## Co z tego wynika

- E1 dał w Codeksie 0 z 6 na jednej prośbie i pod nazwą `craft-anchors-proba`. Tu pod prawdziwą nazwą skill włącza się w większości próśb. Przyczyny różnicy nie mierzyłem: inna była i nazwa, i prośba.
- Codex 0.179.0 wysyła modelowi samą nazwę i ścieżkę skilla (`omit_skill_descriptions` domyślnie włączone). W tekście, który dostał model, opis nie występuje ani razu, więc poprawka opisu nie miałaby tam na co działać.
- W dwóch nieudanych przebiegach `craft-p6` Codex przerobił prompt od razu, bez skilla, i oddał konkretną scenę bez pustych słów.
- Trzy przebiegi na prośbę wystarczają do progu, ale nie do oceny częstości. Różnica między dwoma układami Codeksa może być zwykłym rozrzutem.
