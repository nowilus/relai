# POMIAR_E2 — stopka `relai-effort` na żywo

Plan: POPRAWKI_MODOW • Etap: E2 • Data: 2026-12-02 • Mierzył: RelAI (Opus 5.5) + Lukasz (zrzuty)

## Warunki

- Claude Code aplikacji desktopowej 2.1.332, Windows, sesja `e5337060-aa4b-44ed-a2a1-8e3cc63dd109`
  (ta sama, w której wykonywano E2), `/effort` sesji: **medium**, tryb modu `ask`.
- Mierzony kod: **zainstalowany** `relai-effort` 0.2.0 (`installed_plugins.json`, scope `local` tego
  repo, commit `25bf6d8`). Kod stopki (`footer`, `footerText`, wywołania w `turn.step`) jest
  identyczny z HEAD `fe14667` (`diff` wierszy z `footer` pusty), a zmiana E2 w `from` stopki nie
  dotyka — dlatego bez kopii w dev-mods i **bez przełączania instalacji** (wiersza przywrócenia
  nie ma, bo nic nie wyłączano).
- Zrzuty robił Łukasz po każdej turze; rekordy z
  `~/.claude/relai/oszczednosci/rejestr/2026-12-02-e5337060-…relai-effort.jsonl`.

## Przebieg

| # | Tura człowieka | Werdykt / karta | Rekord rejestru (0.2.0) | Stopka (pasek statusu) |
|---|---|---|---|---|
| 1 | „Policz pliki w katalogu effort/hooks.” | `low`, karta → „Switch” | `effort-7`: `medium` → `low` | **`relai-effort` · `effort low (mod; base medium)`**, widoczna po zakończeniu tury, przy pustym polu ([zrzut 1](POMIAR_E2-stopka-1.png)); obok wskaźnik aplikacji „Opus 5.5 Medium” |
| 2 | sam obraz (zrzut 1), bez tekstu | sędzia nie wołany (pusty tekst) | brak rekordu | **brak** — Łukasz: „przed wysłaniem … tak, nic nie było w stopce” |
| 3 | „tak” | `keep` („User replied 'tak' as approval”) | `effort-11`: `medium` → `medium` | **`relai-effort` · `effort medium (mod; base medium)`** ([zrzut 2](POMIAR_E2-stopka-2.png)) — **niezgodne**: mod niczego nie nadpisał |

## Wniosek

- Zgodne z kodem i testem: tekst stopki, pojawienie się w turze z nadpisaniem, pozostanie po
  zakończeniu tury, zniknięcie w następnej turze głównego czatu bez nadpisania.
- **Niezgodne:** po `keep` przy poziomie zastosowanym równym bazowemu 0.2.0 zapisuje to jako
  nadpisanie (`selected`) i rysuje stopkę „mod”. Test stopki pokrywał tylko „low”. Decyzja Łukasza
  „Aneks: poprawka w E2” → **Aneks B** planu: nadpisanie i stopka tylko dla poziomu różnego od
  bazowego (`register.tsx`, test „no override and no footer when the chosen level equals the base
  effort”, czerwony przed kodem, 38/0 po).
- Nie mierzono na żywo: zniknięcia po `/relai-effort off` (tylko test) i stopki **po** poprawce
  Aneksu B — kod niewydany; pomiar w E5 na kopii albo po wydaniu. README opisuje stopkę po
  poprawce zgodnie z Aneksem B.
