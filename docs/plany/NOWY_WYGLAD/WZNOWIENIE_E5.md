# Wznowienie E5 — stan na 2026-12-25

Etap E5 („Logo, README i wydanie”) jest `W TOKU`. Zakres i weryfikacja: [PROMPT_ETAP_5.md](PROMPT_ETAP_5.md). Ta notatka mówi, co już jest
i od czego zacząć. Historia rund logo: wpis roboczy „NOWY_WYGLAD E5 w toku” w [dzienniku](../../DZIENNIK.md). Nic nie jest zacommitowane
(ostatni commit `29b58c6`), nic nie wyszło na zewnątrz.

## Logo zatwierdzone przez Łukasza 2026-12-25

„Zatwierdzam” na pytanie „Czy zatwierdzasz to logo razem z ikoną?”, po obejrzeniu planszy `logo-15.html`. Potem jeszcze raz: „zatwierdzam, ale
zapisz sobie wszystko i odłóżmy tą sesję do jutra”.

| Co | Plik (przezroczyste tło, bez strat) | Arkusz i zlecenie | Gdzie używać |
|---|---|---|---|
| Logo z napisem | [logo-zatwierdzone.webp](../../zasoby/PANEL_RELAI/GRAFIKI/logo-zatwierdzone.webp), 1172 × 1200 | `znak-51` | od ok. 90 px wzwyż |
| Ikona | [ikona-zatwierdzona.webp](../../zasoby/PANEL_RELAI/GRAFIKI/ikona-zatwierdzona.webp), 1208 × 1240 | `znak-53` | 32–60 px, także duża, gdy napis stoi obok |
| Najmniejsza ikona | [ikona-najmniejsza.webp](../../zasoby/PANEL_RELAI/GRAFIKI/ikona-najmniejsza.webp) | `znak-27` | 16 i 24 px |

**Co przedstawia.** Nawigator, górski przewodnik, któremu się ufa: RelAI bezpiecznie prowadzi od początku do końca trudnej trasy. Widać go z profilu,
patrzy na cel i pokazuje palcem chorągiewkę na szczycie. W dłoni trzyma mały terenowy tablet zwrócony do siebie, a na nim drogę etapów z paska planu.
Na plecach, bokiem do nas, ma plecak ze słoikiem kontekstu i stoperem z paska cache, na nim w poprzek leży mata. Trasa to jedna góra: droga, mostek,
wodospad, przecięte drzewo, skała, chorągiewka. Napis RelAI: „Rel” kremowe, „AI” pomarańczowe; nigdy „relay”.

**Czego nie robić** (uwagi Łukasza z rund): nie zasłaniać liter, nie ucinać dłoni ani chorągiewki w ikonie, nie obracać tabletu do nas, nie rysować plecaka od
tyłu ani na ręce, nie naklejać przeszkód osobno, nie upraszczać rysunku.

**Metoda, która zadziałała:** osobne duże studium każdej części, szkic rozmieszczenia, złożenie na `gpt-6.3-astra` ze wzorami; jedno logo na obraz, dwie lub trzy próby
naraz, świeża sesja. Sześć logo na arkuszu i dokładanie elementów z rundy na rundę psuły jakość.

## Co jest gotowe

- Wykres „W czasie” w stylu Szlaku, sprawdzony w aplikacji. Nowe panele i paski przyjęte przez Łukasza 2026-12-25 („przyjmuje”).
- Pliki marki z nowym logo (`docs/zasoby/branding/`), baner i cztery zrzuty w `README.md`, akapit w `docs/PRZEWODNIK.md`, §8.1 w `DESIGN.md`.
- Poprawiony panel agentów: droga idzie pod postaciami, a każda stoi u góry swojego wiersza.
- Ocena wpływu, tester i recenzent; ich znaleziska poprawione.

## Od czego zacząć

1. `/relai-release`: 4.0.0 i dziewięć modów z numerami z raportu. Numery, commit, tagi, push, wydanie i kasowanie: każde po osobnym „tak”.
2. Pytania do Łukasza: angielski panel w Bookshop, słowo „Ramka: rysunek”, skasowanie `docs/zasoby/branding/zrodla/` i `banner.svg`.
3. Zdjęcie próbnych modów i marketplace, wiadomość na Teams, rytuał „Na koniec” z `PROMPT_ETAP_6.md`.

## Co leży poza repo i czeka

- Narzędzia i oryginały PNG: `.claude/relai/work/NOWY_WYGLAD/E5/` (`znak/`, `znak/wyciete/nawigator*.png`, `wytnij.mjs`, `makiety.mjs`, `zrzut.mjs`,
  `proba/logo-15.html`). Katalog jest poza gitem: nie czyścić przed zamknięciem etapu.
- Projekty pokazowe `%TEMP%/relai-pokaz/Ksiegarnia` i `Bookshop`, lokalny marketplace `relai-proba` z dziewięcioma modami w tych folderach, jego kopia
  w `~/.claude/plugins/cache/relai-proba`. Do zdjęcia po oglądaniu; stan sprzed instalacji w `przed-*.json` w katalogu roboczym.
- `%TEMP%/relai-grafiki` i oryginały Codeksa w `~/.codex/generated_images/`. Do sprzątnięcia po „tak”.
- `.claude/launch.json` nie jest z tego etapu: nie ruszać i nie commitować.
