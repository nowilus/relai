// RelAI film: a checked copy of files into public/, for the scripts that bring the font and the pictures.
import { copyFileSync, mkdirSync, readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join } from 'node:path';

const sha = (/** @type {string} */ p) => createHash('sha256').update(readFileSync(p)).digest('hex');

/** @param {string} z @param {string} doFolderu @param {readonly string[]} pliki @returns {number} how many */
export function kopiuj(z, doFolderu, pliki) {
  mkdirSync(doFolderu, { recursive: true });
  for (const name of pliki) {
    const [src, dst] = [join(z, name), join(doFolderu, name)];
    copyFileSync(src, dst);
    if (sha(src) !== sha(dst)) throw new Error(`the copy differs from its source: ${name}`);
  }
  return pliki.length;
}
