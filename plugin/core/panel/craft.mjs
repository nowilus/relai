// RelAI core / panel: craft — the craft vocabulary (the optional skill `craft-anchors`) as "Pomoc" shows and switches it
// (plan SLOWNIK_RZEMIOSLA, E3). The project's tool does the work: it writes the settings row and makes or removes the
// copy (core/process/craft-vocabulary.js). Here: its fixed argv, its answer read, the card and the words. No `$`, no file.

import { language, pl, translator } from './lang.mjs';
import { EN } from './words-craft.mjs';
import { makeCard } from './decisions.mjs';

/**
 * @typedef {{ kind: 'on' | 'off' | 'unset' | 'unrecognised', isGlobal: boolean } | { kind: 'missing' } | { kind: 'failed', reason: string }} CraftState
 *   unset: nobody has answered yet; missing: the project has no tool for it (RelAI older than 4.2.0)
 * @typedef {{ exitCode: number | null, stdout: string, stderr: string }} Ran
 * @typedef {{ text: string, kind: 'ok' | 'info' | 'error', next?: string }} CraftSaid
 */

const tr = translator(EN);

export const CRAFT_TOOL = '.claude/relai/tools/craft-vocabulary.js';
export const CRAFT_STATUS = Object.freeze(['node', CRAFT_TOOL, 'status']);
const CRAFT_ON = Object.freeze(['node', CRAFT_TOOL, 'on', '--narzedzie', 'claude-code']); // the panel lives in Claude Code only
const CRAFT_OFF = Object.freeze(['node', CRAFT_TOOL, 'off']);

/** The closed argv of a switch; nothing typed enters it. @param {boolean} isOn */
export const craftArgv = (isOn) => (isOn ? CRAFT_ON : CRAFT_OFF);

/** The tool's JSON, or null when it said anything else. @param {string} stdout @returns {Record<string, any> | null} */
function answerOf(stdout) {
  try {
    const x = JSON.parse(stdout);
    return x && typeof x === 'object' && !Array.isArray(x) ? x : null;
  } catch {
    return null; // not JSON: the caller says the tool's own words
  }
}

/** Why the tool did not do it, in its own words. @param {Ran} ran @param {Record<string, any> | null} said */
const reasonOf = (ran, said) => (typeof said?.blad === 'string' ? said.blad : ran.stderr.trim().split(/\r?\n/)[0]?.slice(0, 160) || tr`kod wyjścia ${ran.exitCode}`);

/** The state the tool's `status` gave. @param {Ran} ran @returns {CraftState} */
export function craftState(ran) {
  const said = answerOf(ran.stdout);
  if (ran.exitCode !== 0 || !said || !('zrodlo' in said)) return { kind: 'failed', reason: reasonOf(ran, said) };
  const isGlobal = said.zrodlo === 'globalnie';
  if (said.nierozpoznany) return { kind: 'unrecognised', isGlobal };
  if (said.stan === null) return { kind: 'unset', isGlobal: false };
  return { kind: said.stan === true ? 'on' : 'off', isGlobal };
}

/** The state as a sentence. @param {CraftState} s */
export function craftWords(s) {
  if (s.kind === 'missing') return tr`Ten projekt nie ma jeszcze narzędzia słownika. Zaktualizuj plugin RelAI i otwórz nową sesję, a potem wróć tutaj.`;
  if (s.kind === 'failed') return tr`Nie odczytano stanu słownika: ${s.reason}`;
  if (s.kind === 'on') return s.isGlobal ? tr`✓ Włączony w ustawieniach globalnych, więc działa też w tym projekcie.` : tr`✓ Włączony w tym projekcie.`;
  if (s.kind === 'off') return s.isGlobal ? tr`○ Wyłączony w ustawieniach globalnych.` : tr`○ Wyłączony w tym projekcie.`;
  if (s.kind === 'unset') return tr`○ Jeszcze nie wybrano. W tym projekcie słownika nie ma.`;
  return tr`Wiersz słownika w ustawieniach ma nieznaną wartość, więc RelAI niczego nie zmienia. Przycisk zapisze poprawną.`;
}

/** What the button would turn it to; null: there is nothing to press. @param {CraftState} s @returns {boolean | null} */
export const craftNext = (s) => (s.kind === 'missing' || s.kind === 'failed' ? null : s.kind !== 'on');

/** The card of a switch: what is written, what happens to the copy, what stays. @param {string} id @param {boolean} isOn */
export function craftCard(id, isOn) {
  const row = isOn ? tr`docs/USTAWIENIA.md: Słownik rzemiosła = włączony` : tr`docs/USTAWIENIA.md: Słownik rzemiosła = wyłączony`;
  return makeCard({
    id,
    title: isOn ? pl('Włącz słownik rzemiosła') : pl('Wyłącz słownik rzemiosła'),
    facts: [
      { label: tr`Ustawienie`, value: row },
      { label: tr`Skill`, value: isOn ? tr`kopia craft-anchors w .claude/skills, poza gitem` : tr`kopie craft-anchors zrobione przez RelAI znikają z projektu` },
      { label: tr`Bez zmian`, value: tr`Twój własny skill o tej nazwie, jeśli go masz` },
    ],
    question: isOn ? tr`Włączyć słownik?` : tr`Wyłączyć słownik?`,
    actions: [{ kind: 'craft', isOn }],
  });
}

// The hints of the tool, which speaks plain ASCII; one it does not know yet is said as it came
const HINTS = Object.freeze({
  'nowy katalog .claude/skills: skill widoczny po /reload-skills albo w nowej sesji': pl('Skill będzie widoczny po wpisaniu /reload-skills albo w nowej sesji.'),
  'skill widoczny od nastepnej tury': pl('Claude zobaczy skill od następnej wiadomości.'),
});

/** @param {unknown} hint @returns {{ next?: string }} */
const nextOf = (hint) => (typeof hint === 'string' ? { next: tr(HINTS[/** @type {keyof typeof HINTS} */ (hint)] ?? hint) } : {});

/** The line of .worktreeinclude a switch changed: git sees that file, so the person hears of it. @param {Record<string, any>} said */
function lineOf(said) {
  if (said.worktree === 'dopisana') return ' ' + tr`Doszła jedna linia w .worktreeinclude, dla nowych worktree. Czeka na Twój commit.`;
  if (said.worktree === 'usunieta') return ' ' + tr`Zniknęła jedna linia z .worktreeinclude. Ta zmiana czeka na Twój commit.`;
  if (said.worktree === 'blad') return ' ' + tr`Pliku .worktreeinclude nie udało się zmienić: ${String(said.worktreeBlad)}`;
  return '';
}

/** What a switch did, in words for the sent line. @param {boolean} isOn @param {Ran} ran @returns {CraftSaid} */
export function craftSaid(isOn, ran) {
  const said = answerOf(ran.stdout);
  if (ran.exitCode !== 0 || !said) return craftFailed(isOn, reasonOf(ran, said));
  if (!isOn) {
    const gone = Array.isArray(said.usuniete) ? said.usuniete : [];
    if (!gone.length) return { kind: 'ok', text: tr`Słownik rzemiosła wyłączony. Kopii RelAI w projekcie nie było.` + lineOf(said) };
    return { kind: 'ok', text: tr`Słownik rzemiosła wyłączony. Usunięto: ${gone.join(', ')}` + lineOf(said), next: tr`W tej sesji skill może jeszcze być na liście. W nowej już go nie będzie.` };
  }
  if (said.kopia?.co === 'cudzy-katalog') return { kind: 'info', text: tr`Zapisano „włączony”, ale ${said.kopia.katalog} to Twój własny skill i RelAI go nie rusza.` };
  return { kind: 'ok', text: tr`Słownik rzemiosła włączony.` + lineOf(said), ...nextOf(said.wskazowka) };
}

/** @param {boolean} isOn @param {string} reason @returns {CraftSaid} */
export const craftFailed = (isOn, reason) => ({ kind: 'error', text: isOn ? tr`Nie włączono słownika rzemiosła: ${reason}` : tr`Nie wyłączono słownika rzemiosła: ${reason}` });

/** Does the section stand while the person searches? Every word in its title, its phrases or what it is. @param {string} query */
export function isCraftSought(query) {
  const hay = [tr`Słownik rzemiosła`, tr(CRAFT_ABOUT), 'craft-anchors', tr('Włącz słownik rzemiosła'), tr('Wyłącz słownik rzemiosła')].join(' ').toLocaleLowerCase(language());
  return query.toLocaleLowerCase(language()).split(/\s+/).filter(Boolean).every((w) => hay.includes(w));
}

export const CRAFT_ABOUT = pl('Skill z fachowymi zwrotami i kontrolami do grafik, filmów i ekranów aplikacji. Claude sięga po niego, gdy prosisz o coś do oglądania.');
