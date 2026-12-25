// Buduje obrazy identyfikacji RelAI: logo.webp (logo z napisem, przezroczyste tło) i banner.webp (baner README, 2400 × 880).
//
//   node docs/zasoby/branding/obrazy.mjs
//
// Logo jest obrazem, bo przerysowane na kształty traciło szwy, twarz i znaki na tablecie. Źródło bez strat:
// GRAFIKI/logo-zatwierdzone.webp. Potrzebny ImageMagick i Microsoft Edge (ścieżka w RELAI_EDGE, gdy inna niż zwykła);
// pliki robocze zostają w katalogu tymczasowym systemu, w relai-branding.
import { execFileSync } from 'node:child_process'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { banner } from './grafiki.mjs'

const HERE = import.meta.dirname
const SOURCE = join(HERE, '..', 'PANEL_RELAI', 'GRAFIKI', 'logo-zatwierdzone.webp')
const EDGE = process.env.RELAI_EDGE ?? 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'
const TMP = join(tmpdir(), 'relai-branding')
const [WIDTH, HEIGHT, SCALE] = [1200, 440, 2]

mkdirSync(TMP, { recursive: true })
const magick = (...args) => execFileSync('magick', args).toString()
const [w, h] = magick('identify', '-format', '%w %h', SOURCE).split(' ').map(Number)
magick(SOURCE, '-quality', '93', '-define', 'webp:alpha-quality=100', '-define', 'webp:method=6', join(HERE, 'logo.webp'))

const page = join(TMP, 'baner.html')
const shot = join(TMP, 'baner.png')
const logo = `data:image/webp;base64,${readFileSync(SOURCE).toString('base64')}`
writeFileSync(page, `<!doctype html><meta charset="utf-8"><body style="margin:0">${banner(logo, w / h)}`)
execFileSync(EDGE, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--default-background-color=00000000', `--force-device-scale-factor=${SCALE}`,
  `--user-data-dir=${join(TMP, 'profil')}`, `--window-size=${WIDTH},${HEIGHT}`, `--screenshot=${shot}`, pathToFileURL(page).href], { stdio: 'ignore', timeout: 40000 })
magick(shot, '-quality', '92', '-define', 'webp:alpha-quality=100', '-define', 'webp:method=6', join(HERE, 'banner.webp'))
process.stdout.write(`logo.webp ${w} × ${h}, banner.webp ${WIDTH * SCALE} × ${HEIGHT * SCALE}\n`)
