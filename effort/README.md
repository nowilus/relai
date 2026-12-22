# RelAI Effort

Mod Claude Code. Wymaga Claude Code z modami (zmierzono na 2.1.353 i 2.1.354, aplikacja desktopowa na Windows).

Instalacja w projekcie: `claude plugin install relai-effort@relai --scope local`.

## Co robi

Przy długim poleceniu i na starcie etapu planu model pomocniczy ocenia, jakiego effortu wymaga praca. Gdy poziom powinien być inny niż obecny, przed odpowiedzią pojawia się karta. Krótkie wiadomości („Commit”, „Dalej”) nie są oceniane.

- **Długie polecenie:** od 600 znaków. Próg zmienisz w panelu na 300 albo 1000.
- **Start etapu:** po komendzie `/relai:relai-stage` pierwsza wiadomość, choćby „Zaczynamy”, uruchamia jedną ocenę całego promptu etapu. Karta podaje numer etapu i poziom zalecany w prompcie. Etap startujący z karty panelu RelAI jest oceniany od razu przy komendzie.
- **Wiadomość wysłana w trakcie odpowiedzi** nie daje karty.

Ocenia model poziomu `balanced` z listy modeli projektu (`.claude/relai/MODELE-claude-code.md`); w pomiarze był to `claude-sonnet-5-6`.

## Karta

| Odpowiedź | Co się dzieje |
|---|---|
| Przełącz na tę odpowiedź | poziom działa przez jedną odpowiedź |
| Przełącz na całą sesję | poziom działa do końca sesji, także po krótkich wiadomościach, komendach i kompakcji |
| Zostaw jak jest | bez zmian; zamknięcie karty znaczy to samo |
| Nie pytaj w tej sesji | koniec ocen i kart do końca sesji; w panelu można to cofnąć |

W polu na własny tekst możesz napisać, czego chcesz, po swojemu: „ustaw niski”, „na wysoki do końca sesji”, „lower please”. Mod ustawi wskazany poziom, także inny niż proponowany. Gdy nie zrozumie, zostawia poziom bez zmian i mówi o tym.

Karta czeka 3 minuty. Bez odpowiedzi znika, a praca rusza na dotychczasowym poziomie. W panelu wybierzesz 1, 3 albo 5 minut lub brak limitu.

Poziom na całą sesję kończy: zmiana `/effort`, nowa przyjęta karta, przycisk „Wróć do ustawionego” w panelu, wyłączenie moda, `/clear` i koniec sesji.

Karta, panel i powód oceny są po polsku, gdy wiersz „Język projektu” w `docs/USTAWIENIA.md` mówi „Polski”. W pozostałych projektach są po angielsku.

## Panel i polecenia

Wszystkie ustawienia mają przyciski w panelu: `/relai-effort pane`. Próg, limit czasu i wyłącznik zostają między sesjami. Te same ustawienia z klawiatury:

- `/relai-effort` albo `stats` — stan i ostatnia ocena,
- `on` / `off` — wyłącznik moda,
- `ask` / `auto` — karta albo zmiana bez pytania,
- `mute` / `unmute` — cisza w tej sesji i jej cofnięcie,
- `back` — powrót do poziomu ustawionego przez `/effort`,
- `threshold 300|600|1000`, `timeout 1|3|5|0` (0 to brak limitu).

Tryb `auto` stosuje ten sam próg i nie zmienia poziomu w etapie, którego prompt zaleca effort.

## Stopka

Gdy mod zmienia poziom, pasek statusu pod polem wpisywania pokazuje na przykład `effort low (mod; ustawiony high)` albo `effort low do końca sesji (mod; ustawiony high)`. Wskaźnik aplikacji obok dalej pokazuje poziom z `/effort`, bo mod nie zmienia ustawienia sesji.

## Kiedy mod milczy

- W projekcie nie ma zgody: wiersz „Mody oszczędzania” w `docs/USTAWIENIA.md`. Pytanie o zgodę pada raz, przy pierwszym długim poleceniu albo starcie etapu.
- Sesję prowadzi program, a nie człowiek (`claude -p`, zadania w tle).
- Tekst wygląda, jakby zawierał sekret. Nic nie trafia wtedy do modelu pomocniczego.
- Działa bliźniak BenAI `effort-optimizer@token-saving-mods`.
- Nie da się ustalić, który etap startuje (brak promptu, dwa otwarte etapy, brak aktywnego planu). Długie polecenia są wtedy oceniane jak zwykle.

## Rejestr

Każda ocena zapisuje rekord w `~/.claude/relai/oszczednosci/rejestr/`: skąd była ocena (`source`: `prompt` albo `stage`), długość tekstu, poziom proponowany, czy karta się pokazała, co wybrano (także `timeout` i `dismissed`), poziom ustawiony przez `/effort` (`from`), poziom po ocenie (`to`), powód i koszt modelu pomocniczego. Treści polecenia ani własnego tekstu z karty w rejestrze nie ma. Rekord nie deklaruje oszczędności tokenów; w bilansie odejmuje się tylko koszt oceny.

## Znane ograniczenia

- Przy pierwszej wiadomości w sesji mod nie zna jeszcze ustawionego poziomu, więc karta może zaproponować ten, który już jest ustawiony.
- Gdy ocena się nie uda, poziom zostaje bez zmian, a powód widać w panelu.
