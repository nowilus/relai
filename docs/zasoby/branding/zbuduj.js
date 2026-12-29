// Buduje rysunki identyfikacji RelAI z kształtów: logo.svg (ikona), logo-maly.svg (ikona 16–24 px), diagram.svg i 16 ikon
// komend w ikony/. Logo z napisem i baner to obrazy: robi je obrazy.mjs.
//
//   node docs/zasoby/branding/zbuduj.js            — zapisuje wszystkie pliki obok tego skryptu
//   node docs/zasoby/branding/zbuduj.js --check    — niczego nie zapisuje; kod 1, gdy plik różni się od rysunku
//
// Ikona leży w znak.mjs (kształty z GRAFIKI/ikona-zatwierdzona.webp i ikona-najmniejsza.webp), rysunki w grafiki.mjs, a ikony komend to te same
// kształty, które rysuje panel (core/panel/icons-commands.mjs). Napisy są konturami liter Nunito, więc żaden plik
// nie osadza pisma. Drugie uruchomienie daje te same pliki. Node 18+, zero zależności.

const fs = require('fs');
const path = require('path');

const PANEL = '../../../plugin/core/panel/';

/** Icon of one command: the panel's drawing, with its name for a screen reader. */
function iconFile(svg, name) {
  return svg.replace(/^<svg /, "<svg role='img' ").replace('>', '><title>' + name + '</title>') + '\n';
}

async function files() {
  const [{ COMMAND_ICONS }, { iconSvg }, theme, { MARK, MARK_SMALL }, drawings] = await Promise.all([
    import(PANEL + 'icons-commands.mjs'), import(PANEL + 'trailkit.mjs'), import(PANEL + 'theme.mjs'),
    import('./znak.mjs'), import('./grafiki.mjs'),
  ]);
  const icons = Object.entries(COMMAND_ICONS)
    .map(([key, icon]) => ['ikony/' + key + '.svg', iconFile(iconSvg(icon, 48).svg, theme.NAMES['relai-' + key][0])]);
  return [
    ['logo.svg', drawings.logo(MARK, 'Ikona RelAI: przewodnik z planem na tablecie pokazuje chorągiewkę na szczycie.')], ['logo-maly.svg', drawings.logo(MARK_SMALL, 'Ikona RelAI: głowa przewodnika w kapeluszu i chorągiewka.')], ['diagram.svg', drawings.diagram()], ...icons,
  ];
}

async function main() {
  const isCheck = process.argv.includes('--check');
  const read = (name) => { try { return fs.readFileSync(path.join(__dirname, name), 'utf8').replace(/\r\n/g, '\n'); } catch { return null; } };
  const stale = (await files()).filter(([name, text]) => read(name) !== text);
  if (!isCheck) for (const [name, text] of stale) fs.writeFileSync(path.join(__dirname, name), text);
  process.stdout.write(stale.length
    ? stale.map(([name]) => name + (isCheck ? ' — rozni sie od rysunku' : ' — zapisany')).join('\n') + '\n'
    : 'Wszystkie pliki aktualne.\n');
  process.exitCode = isCheck && stale.length ? 1 : 0;
}

main().catch((e) => { process.stderr.write(String(e && e.stack || e) + '\n'); process.exitCode = 2; });
