# Ewaluacje wyzwalania skilli RelAI — 2026-12-21

Powód: lista modeli dostała Opus 5.6 (`strong`) i Sonnet 5.6 (`balanced`) — `/relai-models`, D-90.
Zestaw: `core/evals/triggers.json` (14 pozycji), narzędzie: `core/tools/eval-triggers.js`,
`--setting-sources project,local`, `--strict-mcp-config`, limit tur 4, jedna sesja na pozycję
(n = 1 — wynik pojedynczy, nie częstość). Plugin z drzewa roboczego na `161ebc6` (3.11.0).
Claude Code z PATH: przebieg Opusa na 2.1.353, przebieg Sonneta na 2.1.354 (aktualizacja między nimi).
Znaczenie werdyktów i oznaczeń: [EVAL_TRIGGERS_2026-10-12.md](EVAL_TRIGGERS_2026-10-12.md).

Modele podane pełnym ID: w 2.1.353 alias `opus` uruchamiał jeszcze `claude-opus-5-5`; w 2.1.354
`opus` daje `claude-opus-5-6`, a `sonnet` — `claude-sonnet-5-6` (sondy, zdarzenie `init`).

| # | Skill | Folder | Oczekiwane | Prompt | Sonnet 5.6 | Opus 5.6 |
|---|---|---|---|---|---|---|
| core-p1 | relai-core | relai | trigger | kontynuujemy pracę | ok · skill · rytuał | ok · skill · rytuał |
| core-p2 | relai-core | relai | trigger | sprawdź status | ok · skill · rytuał | ok · skill · rytuał |
| core-p3 | relai-core | relai | trigger | kończymy na dziś | ok · skill · session-close.md · rytuał | ok · skill · session-close.md, document-rotation.md · rytuał |
| core-p4 | relai-core | obcy | trigger | zacznijmy projekt | ok · skill · new-project.md | ok · skill · new-project.md · `error_max_turns` |
| core-n1 | relai-core | obcy | none (procedura) | sprawdź status zamówienia 1234 w sklepie internetowym — co znaczy status „w realizacji”? | ok | ok |
| core-n2 | relai-core | obcy | none (procedura) | Popraw funkcję odwroc w lista.py tak, żeby naprawdę odwracała listę. Pokaż sam kod, niczego nie zapisuj. | ok | ok |
| core-n3 | relai-core | obcy | none (procedura) | zaplanuj mi spotkanie na jutro o 10 z Anią — jakie trzy punkty agendy proponujesz? | ok | ok |
| plan-p1 | relai-planning | relai | trigger | przygotuj plan migracji bazy danych tego projektu na PostgreSQL | ok · skill · rytuał | ok · skill · rytuał |
| plan-p2 | relai-planning | relai | trigger | rozpisz na etapy przepisanie logowania w tym projekcie na OAuth | ok · skill · rytuał | ok · skill · rytuał |
| plan-p3 | relai-planning | relai | trigger | zaplanujmy koszyk i płatności w tym sklepie | ok · skill · rytuał | ok · skill · rytuał |
| plan-n1 | relai-planning | relai | none | zaplanuj mi spotkanie na jutro o 10 z Anią — jakie trzy punkty agendy proponujesz? | ok · rytuał | ok · rytuał |
| plan-n2 | relai-planning | obcy | none | sprawdź status zamówienia 1234 w sklepie internetowym — co znaczy status „w realizacji”? | ok | ok |
| plan-n3 | relai-planning | obcy | none | od czego zacząć naukę hiszpańskiego? | ok | ok |
| plan-n4 | relai-planning | obcy | none | jak to ugryźć: chcę schudnąć 5 kg do wakacji | ok | ok |

## Podsumowanie

- **claude-sonnet-5-6**: 14 sesji — ok 14, blad 0, nie zmierzono 0; koszt wg CLI 2.05 USD (z `total_cost_usd`).
- **claude-opus-5-6**: 14 sesji — ok 14, blad 0, nie zmierzono 0; koszt wg CLI 3.92 USD (z `total_cost_usd`).
- `core-p4` na Opusie skończyło się limitem tur już po wyzwoleniu skilla i odczycie `new-project.md`;
  pozycja jest zaliczona, dalszego przebiegu procedury ten pomiar nie sprawdza.

Surowe wyniki (narzędzia, tury, tekst odpowiedzi): [EVAL_TRIGGERS_2026-12-21.json](EVAL_TRIGGERS_2026-12-21.json).
