// RelAI core / panel: commands — the form of each RelAI command and of each mod command (MOD_FORMS,
// POPRAWKI_MODOW E6), and the exact text it sends.
//
// Each form is written from the command's YAML header (adapters/claude-code/commands/*.md,
// `argument-hint`) and from the command table of docs/zasoby/PANEL_RELAI/WYWIAD.md. A form carries
// the argument-hint it was written from, verbatim: checkForms() holds every form to the headers of
// the repo, so a hint that changed, a command without a form and a form without a command are
// reported, never guessed (plan PANEL_CLAUDE, E2). Same ESM rule and same copy as plan-state.mjs.
//
// A value outside a closed list, a text with a line break, a value that fails its pattern: the
// command is not built and the reason is said. The panel sends nothing it could not show first.
//
// The words of a form are Polish constants in pl(); whoever draws them says them with tr, over the pairs of
// words-commands.mjs. A value of a command is never a word to translate: it goes to the command as written.

import { pl, translator } from './lang.mjs';
import { EN as WORDS } from './words-commands.mjs';

const tr = translator(WORDS);

/**
 * @typedef {{ value: string, label: string }} Choice
 * @typedef {{ key: string, values: readonly string[] }} When
 * @typedef {{ kind: 'choice', key: string, label: string, options: readonly Choice[], emit: boolean, when?: When }} ChoiceField
 * @typedef {{ kind: 'text' | 'path', key: string, label: string, prefix?: string, pattern?: RegExp,
 *   patternHint?: string, placeholder?: string, isRequired?: boolean, when?: When }} TextField
 * @typedef {ChoiceField | TextField} Field
 * @typedef {{ command: string, argumentHint: string, fields: readonly Field[] }} Form
 * @typedef {{ isOk: boolean, args: string, text: string, errors: string[] }} Built
 * @typedef {{ command: string, description: string, argumentHint: string }} Header
 */

const EN = /^E\d+$/;
const TOPIC = /^[A-Z][A-Z0-9_]*$/;
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const VERSION = /^\d+\.\d+\.\d+$/;
const COUNT = /^[1-9]\d*$/;
// A text the command would read as its switch, not as a text (C1-17): the whole text for
// /relai-prompt and /relai-humanize, the first word for /relai-crew, as each command's table says
const PROMPT_TEXT = /^(?!(on|off)(\s+--globalnie)?$)/i;
const HUMANIZE_TEXT = /^(?!(on|off|ustawienia)$)/i;
const CREW_GOAL = /^(?!(setup|status|review|rescue)(\s|$))/i;
// One word, an alias or an id of the model list (C1-18): the word after a space would be the text
const ONE_MODEL = /^[A-Za-z0-9][A-Za-z0-9._/[\]-]*$/;
const ONE_MODEL_HINT = pl('jedno słowo bez spacji, np. opus albo claude-opus-5-6');

/** @type {readonly Form[]} In the order of the WYWIAD.md table. */
export const FORMS = Object.freeze([
  {
    command: 'relai-stage',
    argumentHint: '[TEMAT] [EN] — oba opcjonalne, np. /relai-stage albo /relai-stage E5 albo /relai-stage PLATNOSCI E2', // pl:read
    fields: [
      { kind: 'text', key: 'topic', label: pl('plan (TEMAT), puste = automatycznie'), pattern: TOPIC, patternHint: pl('wielkie litery, cyfry i _, np. PLATNOSCI') },
      { kind: 'text', key: 'stage', label: pl('etap (EN), puste = automatycznie'), pattern: EN, patternHint: pl('E i numer, np. E5') },
    ],
  },
  {
    command: 'relai-prompt',
    argumentHint: '[--model <nazwa>] [--dla <nazwa>] [tekst do przerobienia] albo on / off [--globalnie] — np. /relai-prompt --model opus popraw walidację w formularzu logowania, bo się sypie', // pl:read
    fields: [
      { kind: 'choice', key: 'mode', label: pl('tryb'), emit: true, options: [
        { value: '', label: pl('przerób tekst') },
        { value: 'on', label: pl('on — włącz tryb ciągły') },
        { value: 'off', label: pl('off — wyłącz tryb ciągły') },
      ] },
      { kind: 'choice', key: 'scope', label: pl('zasięg'), emit: true, when: { key: 'mode', values: ['on', 'off'] }, options: [
        { value: '', label: pl('ten projekt') },
        { value: '--globalnie', label: pl('--globalnie — wszystkie projekty') },
      ] },
      { kind: 'text', key: 'model', label: pl('--model: model, który przerabia'), prefix: '--model', pattern: ONE_MODEL, patternHint: ONE_MODEL_HINT, when: { key: 'mode', values: [''] } },
      { kind: 'text', key: 'target', label: pl('--dla: model, który wykona'), prefix: '--dla', pattern: ONE_MODEL, patternHint: ONE_MODEL_HINT, when: { key: 'mode', values: [''] } },
      { kind: 'text', key: 'text', label: pl('tekst do przerobienia'), isRequired: true, placeholder: '', pattern: PROMPT_TEXT,patternHint: pl('więcej niż samo słowo on albo off — to przełączniki, wybierz je w polu „tryb”'), when: { key: 'mode', values: [''] } },
    ],
  },
  {
    // HUMANIZACJA E4: "przerób tekst" plus the three settings words of the command's Step 0a.
    command: 'relai-humanize',
    argumentHint: '[tekst albo ścieżka pliku] | on | off | ustawienia', // pl:read
    fields: [
      { kind: 'choice', key: 'mode', label: pl('tryb'), emit: true, options: [
        { value: '', label: pl('przerób tekst') },
        { value: 'on', label: pl('on — włącz tryb ciągły') },
        { value: 'off', label: pl('off — wyłącz tryb ciągły') },
        { value: 'ustawienia', label: pl('ustawienia — wywiad od nowa') },
      ] },
      { kind: 'text', key: 'text', label: pl('tekst albo ścieżka pliku'), isRequired: true, placeholder: '', pattern: HUMANIZE_TEXT,patternHint: pl('więcej niż samo słowo on, off albo ustawienia — to przełączniki, wybierz je w polu „tryb”'), when: { key: 'mode', values: [''] } },
    ],
  },
  {
    command: 'relai-crew',
    argumentHint: '[cel] | setup | status | review [--base GAŁĄŹ] | rescue <zadanie>', // pl:read
    fields: [
      { kind: 'choice', key: 'mode', label: pl('tryb'), emit: true, options: [
        { value: '', label: pl('pełny przebieg') },
        { value: 'review', label: pl('review — przegląd krzyżowy') },
        { value: 'rescue', label: pl('rescue — jedno zadanie drugiemu narzędziu') },
        { value: 'setup', label: pl('setup — raport gotowości') },
        { value: 'status', label: pl('status — stan przebiegów') },
      ] },
      { kind: 'text', key: 'goal', label: pl('cel (puste = wywiad o cel)'), placeholder: '', pattern: CREW_GOAL,patternHint: pl('cel nie zaczyna się słowem setup, status, review ani rescue — to tryby, wybierz je w polu „tryb”'), when: { key: 'mode', values: [''] } },
      { kind: 'text', key: 'base', label: pl('--base: gałąź bazowa (puste = domyślna)'), prefix: '--base', when: { key: 'mode', values: ['review'] } },
      { kind: 'text', key: 'task', label: pl('zadanie'), isRequired: true, when: { key: 'mode', values: ['rescue'] } },
    ],
  },
  {
    command: 'relai-branch',
    argumentHint: '[NAZWA] [cel w jednym zdaniu] — oba opcjonalne, np. /relai-branch albo /relai-branch OPIS_REPO opis repozytorium na GitHubie', // pl:read
    fields: [
      { kind: 'text', key: 'name', label: pl('nazwa odnogi (puste = propozycja z kontekstu)'), pattern: TOPIC, patternHint: pl('wielkie litery, cyfry i _, np. OPIS_REPO') },
      { kind: 'text', key: 'goal', label: pl('cel w jednym zdaniu'), when: { key: 'name', values: [] } },
    ],
  },
  {
    command: 'relai-backup',
    argumentHint: '[ŚCIEŻKA] — opcjonalna, jednorazowa lokalizacja docelowa dla tego jednego backupu', // pl:read
    fields: [
      { kind: 'path', key: 'path', label: pl('folder docelowy (puste = z ustawień)') },
    ],
  },
  {
    command: 'relai-audit',
    argumentHint: '[porzadki|zdrowie] — opcjonalne zawężenie do jednej części raportu', // pl:read
    fields: [
      { kind: 'choice', key: 'part', label: pl('zakres'), emit: true, options: [
        { value: '', label: pl('pełny raport') },
        { value: 'porzadki', label: pl('porzadki') },
        { value: 'zdrowie', label: pl('zdrowie') },
      ] },
    ],
  },
  {
    command: 'relai-changelog',
    argumentHint: '[od 2026-07-01] [od 0.5.0] [ostatnie 10] — zakres opcjonalny, domyślnie cały dziennik', // pl:read
    fields: [
      { kind: 'choice', key: 'range', label: pl('zakres'), emit: false, options: [
        { value: '', label: pl('cały dziennik') },
        { value: 'date', label: pl('od daty') },
        { value: 'version', label: pl('od wersji') },
        { value: 'last', label: pl('ostatnie N wpisów') },
      ] },
      { kind: 'text', key: 'date', label: pl('od daty'), prefix: 'od', isRequired: true, pattern: DATE, patternHint: pl('RRRR-MM-DD'), when: { key: 'range', values: ['date'] } },
      { kind: 'text', key: 'version', label: pl('od wersji'), prefix: 'od', isRequired: true, pattern: VERSION, patternHint: pl('np. 2.7.0'), when: { key: 'range', values: ['version'] } },
      { kind: 'text', key: 'last', label: pl('ile ostatnich wpisów'), prefix: 'ostatnie', isRequired: true, pattern: COUNT, patternHint: pl('liczba dodatnia'), when: { key: 'range', values: ['last'] } },
    ],
  },
  {
    command: 'relai-handover',
    argumentHint: '[ŚCIEŻKA] — opcjonalna, gdzie zapisać plik; domyślnie docs/zasoby/', // pl:read
    fields: [
      { kind: 'path', key: 'path', label: pl('gdzie zapisać (puste = docs/zasoby/)') },
    ],
  },
  {
    command: 'relai-tour',
    argumentHint: '[krotko] — opcjonalnie skrócona wersja, sam stan i pierwszy krok', // pl:read
    fields: [
      { kind: 'choice', key: 'length', label: pl('wersja'), emit: true, options: [
        { value: '', label: pl('pełne oprowadzenie') },
        { value: 'krotko', label: pl('krotko — sam stan i pierwszy krok') },
      ] },
    ],
  },
  {
    command: 'relai-help',
    argumentHint: '[fraza] — opcjonalnie filtruje ściągę do pozycji zawierających podany tekst', // pl:read
    fields: [
      { kind: 'text', key: 'filter', label: pl('filtr ściągi (puste = cała)') },
    ],
  },
  {
    command: 'relai-adopt',
    argumentHint: '[ŚCIEŻKA_BACKUPU] — opcjonalna, jednorazowa lokalizacja archiwum dla tego backupu', // pl:read
    fields: [
      { kind: 'path', key: 'path', label: pl('folder backupu (puste = z ustawień)') },
    ],
  },
  { command: 'relai-update', argumentHint: '', fields: [] },
  { command: 'relai-models', argumentHint: '', fields: [] },
  {
    command: 'relai-clean',
    argumentHint: '[raport] — sam raport, bez pytań i bez kasowania', // pl:read
    fields: [
      { kind: 'choice', key: 'mode', label: pl('tryb'), emit: true, options: [
        { value: '', label: pl('raport i pytania o kasowanie') },
        { value: 'raport', label: pl('raport — bez pytań i bez kasowania') },
      ] },
    ],
  },
  {
    command: 'relai-security',
    argumentHint: '[--full] — opcjonalnie pełny audyt kodu (wielu agentów, po uwadze o koszcie i „tak”)', // pl:read
    fields: [
      { kind: 'choice', key: 'mode', label: pl('zakres'), emit: true, options: [
        { value: '', label: pl('skan zależności (Trivy)') },
        { value: '--full', label: pl('--full — pełny audyt kodu, wielu agentów') },
      ] },
    ],
  },
]);

// ---------- the mods' commands (POPRAWKI_MODOW E6, Aneks D) ----------
// A mod registers its command in its hooks module ($.command.register: name, description and,
// for the cache keeper, argumentHint). A mod form carries both verbatim, so checkModForms() holds
// it to the registration the way checkForms() holds a RelAI form to its header. The fields follow
// the parser of the command's own `command.run` hook, never its description alone (zasada 13).
// Aliases (/cache, /keepwarm, /handoff, ckp-*) get no form; /relai-panel is the panel itself.

/**
 * @typedef {{ id: string, title: string, what: string, when: string, install: string }} Mod
 * @typedef {Form & { mod: string, title: string, purpose: string, description: string }} ModForm
 * @typedef {{ command: string, description: string, argumentHint: string }} Registration
 */

const MODEL_ID = /^[A-Za-z0-9.-]{1,64}$/;
const NUMBER = /^\d+([.,]\d+)?$/;
const WHOLE = /^[1-9]\d*$/;
const RESEARCH_QUESTION = /^(?!(on|off|auto|manual|pane|stats)$)(?!(deep|model) )/;
const RESEARCH_HINT = pl('pytanie nie może być słowem on, off, auto, manual, pane, stats ani zaczynać się od „deep ” lub „model ”');

/**
 * Every mod with a command, in the order of the marketplace. `install` is the line of the mod's
 * README ("Instalacja w projekcie"), or of the main README for a mod whose README has none.
 * @type {readonly Mod[]}
 */
export const MODS = Object.freeze([
  { id: 'relai-progress', title: pl('Agenci sesji'), what: pl('Pasek agentów nad promptem i panel z pełną listą: rola, zadanie, kroki, koszt.'), when: pl('Gdy chcesz zobaczyć, co robią subagenci tej sesji.'), install: 'claude plugin install relai-progress@relai' },
  { id: 'relai-cache-keeper', title: pl('Strażnik cache'), what: pl('Cache, limity, kontekst i koszt sesji nad promptem, progi limitów, podtrzymanie cache i przekazanie do świeżego czatu.'), when: pl('Gdy sesja jest długa albo zbliża się limit planu.'), install: 'claude plugin install relai-cache-keeper@relai' },
  { id: 'relai-mods', title: pl('Kokpit modów'), what: pl('Mody, pluginy i hooki z dysku: włączanie, wyłączanie, szczegóły i przeładowanie.'), when: pl('Gdy chcesz włączyć albo wyłączyć mod lub plugin.'), install: 'claude plugin install relai-mods@relai' },
  { id: 'relai-browser', title: pl('Browser'), what: pl('Zmniejsza zrzuty ekranu i obrazy, zanim Claude je przeczyta, albo zamienia je na opis słowami.'), when: pl('Gdy sesja dużo pracuje w przeglądarce albo na obrazach.'), install: 'claude plugin install relai-browser@relai --scope local' },
  { id: 'relai-input-router', title: pl('Input Router'), what: pl('Duży plik albo długi wynik polecenia czyta najpierw model pomocniczy; Claude dostaje notatki i ścieżkę do pełnego tekstu.'), when: pl('Gdy sesja czyta duże pliki, PDF-y albo długie wyniki konektorów.'), install: 'claude plugin install relai-input-router@relai --scope local' },
  { id: 'relai-model-router', title: pl('Model Router'), what: pl('Przed startem subagenta sędzia dobiera najtańszy model, który zrobi zadanie dobrze.'), when: pl('Gdy sesja uruchamia wielu subagentów albo /relai-crew.'), install: 'claude plugin install relai-model-router@relai --scope local' },
  { id: 'relai-effort', title: pl('Effort'), what: pl('Przy długim poleceniu i na starcie etapu proponuje poziom rozumowania — kartą albo automatycznie.'), when: pl('Gdy proste i trudne zadania przeplatają się w jednej sesji.'), install: 'claude plugin install relai-effort@relai --scope local' },
  { id: 'relai-research', title: pl('Research'), what: pl('Szybkie i dogłębne wyszukiwanie w sieci, z cytowaniem tylko przeczytanych stron.'), when: pl('Gdy potrzebujesz odpowiedzi ze źródłami z sieci.'), install: 'claude plugin install relai-research@relai --scope local' },
]);

/** @type {readonly ModForm[]} In the order of MODS. */
export const MOD_FORMS = Object.freeze([
  {
    mod: 'relai-progress', command: 'relai-agents', title: pl('Agenci sesji'), purpose: pl('Otwórz panel agentów tej sesji'),
    description: 'RelAI Agents: subagenci sesji jako postacie ról, ich kroki, kontekst i koszt', argumentHint: '', fields: [], // pl:read
  },
  {
    mod: 'relai-cache-keeper', command: 'relai-cache-keeper', title: pl('Cache i limity'), purpose: pl('Stan cache albo zmiana ustawienia'),
    description: 'Stan cache promptu i ustawienia relai-cache-keeper', // pl:read
    argumentHint: '[ttl 5|60|auto] [straznik on|off] [prog 150k] [alerty on|off] [progi 10,5] [limit-warn 90] [limit-warn-week 98] [zwrot 20]', // pl:read
    fields: [
      // Said by what each does; the mod's own word stands in the preview (USPRAWNIENIA_PANELU E5, U22)
      { kind: 'choice', key: 'setting', label: pl('Co ustawić'), emit: true, options: [
        { value: '', label: pl('nic, tylko pokaż stan') },
        { value: 'ttl', label: pl('czas życia cache') },
        { value: 'straznik', label: pl('pytanie przed drogim wysłaniem') },
        { value: 'prog', label: pl('od ilu tokenów pytać') },
        { value: 'alerty', label: pl('ostrzeżenia, że cache wygasa') },
        { value: 'progi', label: pl('ile minut wcześniej ostrzegać') },
        { value: 'limit-warn', label: pl('próg limitu 5 godzin') },
        { value: 'limit-warn-week', label: pl('próg limitu tygodnia') },
        { value: 'zwrot', label: pl('kiedy opłaca się nowy czat') },
      ] },
      { kind: 'choice', key: 'ttl', label: pl('Czas życia'), emit: true, when: { key: 'setting', values: ['ttl'] }, options: [
        { value: '5', label: pl('5 minut') }, { value: '60', label: pl('60 minut') }, { value: 'auto', label: pl('niech mod zmierzy sam') },
      ] },
      { kind: 'choice', key: 'guard', label: pl('Pytanie'), emit: true, when: { key: 'setting', values: ['straznik'] }, options: [
        { value: 'on', label: pl('włączone') }, { value: 'off', label: pl('wyłączone') },
      ] },
      { kind: 'text', key: 'big', label: pl('Od ilu tokenów'), isRequired: true, when: { key: 'setting', values: ['prog'] }, pattern: /^[1-9]\d*k?$/i, patternHint: pl('liczba tokenów, np. 150k') },
      { kind: 'choice', key: 'alerts', label: pl('Ostrzeżenia'), emit: true, when: { key: 'setting', values: ['alerty'] }, options: [
        { value: 'on', label: pl('włączone') }, { value: 'off', label: pl('wyłączone') },
      ] },
      { kind: 'text', key: 'warn', label: pl('Minuty przed końcem'), isRequired: true, when: { key: 'setting', values: ['progi'] }, pattern: /^([1-9]|[1-5]\d)(,([1-9]|[1-5]\d))*$/, patternHint: pl('minuty od 1 do 59 po przecinku, np. 10,5') },
      { kind: 'text', key: 'limit', label: pl('Próg w %, puste = wybór na karcie'), when: { key: 'setting', values: ['limit-warn', 'limit-warn-week'] }, pattern: /^([1-9]|[1-9]\d)$/, patternHint: pl('liczba całkowita od 1 do 99') },
      { kind: 'text', key: 'payback', label: pl('Po ilu wiadomościach'), isRequired: true, when: { key: 'setting', values: ['zwrot'] }, pattern: WHOLE, patternHint: pl('liczba całkowita, np. 20') },
    ],
  },
  {
    mod: 'relai-cache-keeper', command: 'relai-cache-keeper-keepwarm', title: pl('Podtrzymanie cache'), purpose: pl('Podtrzymuj cache tej sesji albo wyłącz'),
    description: 'Podtrzymuj cache tej sesji (domyślnie 4 h)', argumentHint: '[godziny|off]', // pl:read
    fields: [
      { kind: 'choice', key: 'mode', label: pl('tryb'), emit: true, options: [
        { value: '', label: pl('włącz (albo wyłącz, gdy trwa)') },
        { value: 'off', label: pl('off — wyłącz') },
      ] },
      { kind: 'text', key: 'hours', label: pl('godziny, puste = z ustawień'), when: { key: 'mode', values: [''] }, pattern: /^([1-9]|1[0-2])$/, patternHint: pl('od 1 do 12') },
    ],
  },
  {
    mod: 'relai-cache-keeper', command: 'relai-cache-keeper-handoff', title: pl('Przekazanie'), purpose: pl('Przekaż pracę do świeżego czatu'),
    description: 'Przekazanie do świeżego czatu', argumentHint: '[dalej]', // pl:read
    fields: [
      { kind: 'choice', key: 'mode', label: pl('krok'), emit: true, options: [
        { value: '', label: pl('przygotuj przekazanie') },
        { value: 'dalej', label: pl('dalej — wyczyść czat i kontynuuj') },
      ] },
    ],
  },
  {
    mod: 'relai-mods', command: 'relai-mods', title: pl('Kokpit modów'), purpose: pl('Otwórz listę modów, pluginów i hooków'),
    description: 'RelAI Mods: mody, pluginy i hooki z dysku — przełączanie, szczegóły i przeładowanie', argumentHint: '', fields: [], // pl:read
  },
  {
    mod: 'relai-browser', command: 'relai-browser', title: pl('Browser'), purpose: pl('Stan, tryb i skala obrazów'),
    description: 'RelAI Browser: full lets the next picture through whole; describe or shrink; scale 0.5, min 512, pane', argumentHint: '', // pl:read
    fields: [
      { kind: 'choice', key: 'action', label: pl('akcja'), emit: true, options: [
        { value: '', label: pl('stan') },
        { value: 'full', label: pl('full — następny obraz w całości') },
        { value: 'shrink', label: pl('shrink — zmniejszaj obrazy') },
        { value: 'describe', label: pl('describe — opis słowami') },
        { value: 'scale', label: pl('scale — skala zmniejszenia') },
        { value: 'min', label: pl('min — najmniejszy bok w px') },
        { value: 'pane', label: pl('pane — lista obrazów') },
      ] },
      { kind: 'text', key: 'model', label: pl('model opisu, puste = domyślny'), when: { key: 'action', values: ['describe'] }, pattern: MODEL_ID, patternHint: pl('id modelu, np. claude-haiku-5-5') },
      { kind: 'text', key: 'scale', label: pl('skala'), isRequired: true, when: { key: 'action', values: ['scale'] }, pattern: NUMBER, patternHint: pl('liczba, np. 0.5') },
      { kind: 'text', key: 'min', label: pl('piksele'), isRequired: true, when: { key: 'action', values: ['min'] }, pattern: NUMBER, patternHint: pl('liczba, np. 512') },
    ],
  },
  {
    mod: 'relai-input-router', command: 'relai-input-router', title: pl('Input Router'), purpose: pl('Statystyki, przełączniki i model pomocnika'),
    description: 'RelAI Input Router: stats; full lets the next large read through whole; off|on file, off|on connector; pane; model <id>', argumentHint: '', // pl:read
    fields: [
      { kind: 'choice', key: 'action', label: pl('akcja'), emit: true, options: [
        { value: '', label: pl('stats — statystyki') },
        { value: 'full', label: pl('full — następny duży odczyt w całości') },
        { value: 'off file', label: pl('off file — pliki bez pomocnika') },
        { value: 'on file', label: pl('on file — pliki przez pomocnika') },
        { value: 'off connector', label: pl('off connector — konektory bez pomocnika') },
        { value: 'on connector', label: pl('on connector — konektory przez pomocnika') },
        { value: 'pane', label: pl('pane — karty przekazań') },
        { value: 'model', label: pl('model — model pomocnika') },
      ] },
      { kind: 'text', key: 'model', label: pl('model pomocnika'), isRequired: true, when: { key: 'action', values: ['model'] }, pattern: MODEL_ID, patternHint: pl('id modelu, np. claude-haiku-5-5') },
    ],
  },
  {
    mod: 'relai-model-router', command: 'relai-model-router', title: pl('Model Router'), purpose: pl('Statystyki, włączenie i wybór przy różnicy'),
    description: 'RelAI Model Router: stats; on|off; pane; mine|suggestion|session|ask (this session, for a model named in the call or the subagent default)', argumentHint: '', // pl:read
    fields: [
      { kind: 'choice', key: 'action', label: pl('akcja'), emit: true, options: [
        { value: '', label: pl('stats — statystyki') },
        { value: 'on', label: pl('on — włącz') },
        { value: 'off', label: pl('off — wyłącz') },
        { value: 'pane', label: pl('pane — wybory sędziego') },
        { value: 'mine', label: pl('mine — zawsze mój model') },
        { value: 'suggestion', label: pl('suggestion — zawsze propozycja') },
        { value: 'session', label: pl('session — propozycja w tej sesji') },
        { value: 'ask', label: pl('ask — pytaj kartą') },
      ] },
    ],
  },
  {
    mod: 'relai-effort', command: 'relai-effort', title: pl('Effort'), purpose: pl('Stan, włączenie, karta albo auto, próg i limit czasu'),
    description: 'RelAI Effort: stats; on|off; ask|auto; mute|unmute; back; threshold 300|600|1000; timeout 1|3|5|0; pane', argumentHint: '', // pl:read
    fields: [
      { kind: 'choice', key: 'action', label: pl('akcja'), emit: true, options: [
        { value: '', label: pl('stats — stan') },
        { value: 'on', label: pl('on — włącz') },
        { value: 'off', label: pl('off — wyłącz') },
        { value: 'ask', label: pl('ask — pytaj kartą') },
        { value: 'auto', label: pl('auto — przełączaj sam') },
        { value: 'mute', label: pl('mute — nie pytaj w tej sesji') },
        { value: 'unmute', label: pl('unmute — pytaj znowu') },
        { value: 'back', label: pl('back — wróć do poziomu z /effort') },
        { value: 'threshold', label: pl('threshold — od ilu znaków oceniać') },
        { value: 'timeout', label: pl('timeout — ile czeka karta') },
        { value: 'pane', label: pl('pane — panel') },
      ] },
      // The mod's own default stands first in both lists
      { kind: 'choice', key: 'threshold', label: pl('próg w znakach'), emit: true, when: { key: 'action', values: ['threshold'] }, options: [
        { value: '600', label: '600' }, { value: '300', label: '300' }, { value: '1000', label: '1000' },
      ] },
      { kind: 'choice', key: 'timeout', label: pl('limit czasu karty'), emit: true, when: { key: 'action', values: ['timeout'] }, options: [
        { value: '3', label: pl('3 min') }, { value: '1', label: pl('1 min') }, { value: '5', label: pl('5 min') }, { value: '0', label: pl('bez limitu') },
      ] },
    ],
  },
  {
    mod: 'relai-research', command: 'relai-research', title: pl('Research'), purpose: pl('Pytanie do sieci albo ustawienie'),
    description: 'Research: [deep] question; pane, on, off, auto, manual, stats, model <id>', argumentHint: '', // pl:read
    fields: [
      { kind: 'choice', key: 'action', label: pl('akcja'), emit: true, options: [
        { value: '', label: pl('pytanie szybkie (puste = stan)') },
        { value: 'deep', label: pl('deep — pytanie dogłębne') },
        { value: 'on', label: pl('on — włącz') },
        { value: 'off', label: pl('off — wyłącz') },
        { value: 'auto', label: pl('auto — notatki z WebSearch') },
        { value: 'manual', label: pl('manual — tylko na żądanie') },
        { value: 'pane', label: pl('pane — panel') },
        { value: 'model', label: pl('model — model pomocnika') },
      ] },
      // The mod reads a question that is a setting word, or opens with "deep "/"model ", as that setting
      { kind: 'text', key: 'question', label: pl('pytanie, puste = stan'), when: { key: 'action', values: [''] }, pattern: RESEARCH_QUESTION, patternHint: RESEARCH_HINT },
      { kind: 'text', key: 'deepQuestion', label: pl('pytanie'), isRequired: true, when: { key: 'action', values: ['deep'] }, pattern: RESEARCH_QUESTION, patternHint: RESEARCH_HINT },
      { kind: 'text', key: 'model', label: pl('model pomocnika'), isRequired: true, when: { key: 'action', values: ['model'] }, pattern: MODEL_ID, patternHint: pl('id modelu, np. claude-haiku-5-5') },
    ],
  },
]);

/**
 * The mod a mod command belongs to.
 * @param {string} command
 * @returns {Mod | undefined}
 */
export function modOf(command) {
  const form = MOD_FORMS.find((f) => f.command === command);
  return form ? MODS.find((m) => m.id === form.mod) : undefined;
}

/**
 * The form of one command, by its name without the slash and without a plugin prefix.
 * @param {string} command
 * @returns {Form | undefined}
 */
export function formOf(command) {
  return FORMS.find((f) => f.command === command) ?? MOD_FORMS.find((f) => f.command === command);
}

/**
 * A field shows when it has no condition, or when the field it depends on holds one of the values;
 * an empty list of values means "any non-empty value".
 * @param {Field} field
 * @param {Readonly<Record<string, string>>} values
 * @returns {boolean}
 */
export function isShown(field, values) {
  if (!field.when) return true;
  const v = (values[field.when.key] ?? '').trim();
  return field.when.values.length === 0 ? v !== '' : field.when.values.includes(v);
}

/**
 * The value a field holds: the first option of a choice when none was picked, trimmed text otherwise.
 * @param {Field} field
 * @param {Readonly<Record<string, string>>} values
 * @returns {string}
 */
export function valueOf(field, values) {
  const v = values[field.key];
  if (field.kind === 'choice') return v ?? field.options[0]?.value ?? '';
  return (v ?? '').trim();
}

/**
 * The exact text the panel sends: "/<name> <args>", or the bare command without arguments.
 * `name` is the command as the session lists it (relai:relai-tour in a plugin install).
 * @param {Form} form
 * @param {Readonly<Record<string, string>>} values
 * @param {string} [name]
 * @returns {Built}
 */
export function buildCommand(form, values, name = form.command) {
  /** @type {string[]} */
  const parts = [];
  /** @type {string[]} */
  const errors = [];
  for (const field of form.fields) {
    if (!isShown(field, values)) continue;
    const v = valueOf(field, values);
    if (field.kind === 'choice') {
      if (!field.options.some((o) => o.value === v)) errors.push(tr`${tr(field.label)}: wartość spoza listy („${v}”)`);
      else if (field.emit && v) parts.push(v);
      continue;
    }
    if (/[\r\n]/.test(v)) { errors.push(tr`${tr(field.label)}: jedna linia, bez znaku nowej linii`); continue; }
    if (!v) { if (field.isRequired) errors.push(tr`${tr(field.label)}: wymagane`); continue; }
    if (field.pattern && !field.pattern.test(v)) { errors.push(`${tr(field.label)}: ${tr(field.patternHint ?? pl('zły format'))}`); continue; }
    parts.push(field.prefix ? `${field.prefix} ${v}` : v);
  }
  const args = parts.join(' ');
  return { isOk: errors.length === 0, args, text: '/' + name + (args ? ' ' + args : ''), errors };
}

/**
 * The name the session runs a RelAI command by: relai:<base> first, then the bare name, then any
 * other plugin prefix; null when the session does not list it (plugin relai not installed).
 * @param {string} base
 * @param {readonly { name: string }[]} list
 * @returns {string | null}
 */
export function resolveName(base, list) {
  const names = list.map((c) => c.name).filter((n) => n === base || n.endsWith(':' + base));
  return names.find((n) => n === 'relai:' + base) ?? names.find((n) => n === base) ?? names[0] ?? null;
}

/**
 * The YAML header of a command file: description and argument-hint (quotes stripped); null without one.
 * @param {string} text
 * @param {string} command  the file name without .md
 * @returns {Header | null}
 */
export function parseHeader(text, command) {
  const lines = String(text).split(/\r?\n/);
  if (lines[0] !== '---') return null;
  const end = lines.indexOf('---', 1);
  if (end < 0) return null;
  /** @type {Record<string, string>} */
  const kv = {};
  for (const line of lines.slice(1, end)) {
    const m = line.match(/^([a-z-]+):\s?(.*)$/);
    if (!m || !m[1]) continue;
    const raw = (m[2] ?? '').trim();
    kv[m[1]] = raw.length >= 2 && raw.startsWith('"') && raw.endsWith('"') ? raw.slice(1, -1) : raw;
  }
  if (!('description' in kv)) return null;
  return { command, description: kv.description ?? '', argumentHint: kv['argument-hint'] ?? '' };
}

/**
 * Holds the forms to the commands' headers: every header has a form written from its very hint,
 * every form has a header. Whatever does not pair is rejected with the reason.
 * @param {readonly Header[]} headers
 * @param {readonly Form[]} [forms]
 * @returns {{ headers: number, paired: number, rejected: { command: string, reason: string }[] }}
 */
export function checkForms(headers, forms = FORMS) {
  /** @type {{ command: string, reason: string }[]} */
  const rejected = [];
  let paired = 0;
  for (const h of headers) {
    const form = forms.find((f) => f.command === h.command);
    if (!form) rejected.push({ command: h.command, reason: 'komenda bez formularza' }); // pl:read
    else if (form.argumentHint !== h.argumentHint) rejected.push({ command: h.command, reason: 'argument-hint inny niż ten, z którego powstał formularz' }); // pl:read
    else paired += 1;
  }
  for (const f of forms) {
    if (!headers.some((h) => h.command === f.command)) rejected.push({ command: f.command, reason: 'formularz bez komendy' }); // pl:read
  }
  return { headers: headers.length, paired, rejected };
}

/**
 * Holds the mod forms to the mods' registrations ($.command.register in each mod's hooks module):
 * every registered command has a form written from its very description and argument hint, every
 * form has a registration, and every form's mod is in MODS.
 * @param {readonly Registration[]} registrations
 * @param {readonly ModForm[]} [forms]
 * @returns {{ registrations: number, forms: number, paired: number, rejected: { command: string, reason: string }[] }}
 */
export function checkModForms(registrations, forms = MOD_FORMS) {
  /** @type {{ command: string, reason: string }[]} */
  const rejected = [];
  let paired = 0;
  for (const r of registrations) {
    const form = forms.find((f) => f.command === r.command);
    if (!form) rejected.push({ command: r.command, reason: 'komenda bez formularza' }); // pl:read
    else if (form.description !== r.description) rejected.push({ command: r.command, reason: 'opis inny niż w rejestracji komendy' }); // pl:read
    else if (form.argumentHint !== r.argumentHint) rejected.push({ command: r.command, reason: 'argumentHint inny niż w rejestracji komendy' }); // pl:read
    else if (!MODS.some((m) => m.id === form.mod)) rejected.push({ command: r.command, reason: 'mod formularza spoza listy MODS' }); // pl:read
    else paired += 1;
  }
  for (const f of forms) {
    if (!registrations.some((r) => r.command === f.command)) rejected.push({ command: f.command, reason: 'formularz bez komendy' }); // pl:read
  }
  return { registrations: registrations.length, forms: forms.length, paired, rejected };
}
