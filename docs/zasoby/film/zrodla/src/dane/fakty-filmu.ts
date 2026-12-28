// The figures the film's own words may use, each with its source: the repository's and the day's.
import { faktyFilmu } from '../fakty';
import { FAKTY } from './dzien.mjs';
import manifest from './manifest.json';

export const FAKTY_FILMU = faktyFilmu(manifest, FAKTY);
