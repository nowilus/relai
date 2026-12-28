import { Composition } from 'remotion';
import { dlugosc } from './scenariusz';
import { Film } from './sceny/Film';
import { FILM } from './tokeny';

const wspolne = { component: Film, width: FILM.width, height: FILM.height, fps: FILM.fps, durationInFrames: dlugosc(FILM.fps) } as const;

export const Root = () => (
  <>
    <Composition id="FilmPL" {...wspolne} defaultProps={{ jezyk: 'pl' as const }} />
    <Composition id="FilmEN" {...wspolne} defaultProps={{ jezyk: 'en' as const }} />
  </>
);
