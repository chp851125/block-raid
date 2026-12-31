import {COLS, HIDDEN, ROWS, type Grid} from '../core/board'
import {layoutGrid} from '../core/layout'
import {SHAPES, type Piece} from '../core/pieces'
import type {LayoutId} from '../data/layouts'
import {drawCell} from '../render/cellArt'
import {finished, sheet} from '../render/finish'
import {HERO_H, HERO_W, heroSheet} from '../render/heroes'
import {BOSS_ART, BOSS_H, BOSS_W} from '../render/bosses'

/** 選單上的實際顯示不超過這個大小，兩倍是給高解析螢幕 */
const DENSE = 2

const shrink = (from: HTMLCanvasElement, w: number, h: number, className: string) => {
  const cv = sheet(w * DENSE, h * DENSE)
  cv.className = className
  const c = cv.getContext('2d')!
  c.imageSmoothingQuality = 'high'
  c.drawImage(from, 0, 0, cv.width, cv.height)
  return cv
}

const bosses = new Map<string, HTMLCanvasElement>()
function bossSheet(id: string) {
  let cv = bosses.get(id)
  if (cv) return cv
  cv = sheet(BOSS_W, BOSS_H)
  const c = cv.getContext('2d')!
  const {back, body, front, glow} = BOSS_ART[id]
  for (const layer of [back, body, front]) if (layer) c.drawImage(finished(BOSS_W, BOSS_H, 1, layer), 0, 0)
  c.globalCompositeOperation = 'lighter'
  glow?.(c)
  bosses.set(id, cv)
  return cv
}

/** 選單用的 BOSS 立繪；每隻只畫一次 */
export const bossPortrait = (id: string, width: number, className = 'portrait') =>
  shrink(bossSheet(id), width, (BOSS_H * width) / BOSS_W, className)

export const heroPortrait = (id: string, skin = 0, width = 130) =>
  shrink(heroSheet(id, skin), width, (HERO_H * width) / HERO_W, 'hero')

/** 初始方塊的小圖，只畫有方塊的高度再多留兩列 */
export const layoutPicture = (id: LayoutId) => gridPicture(layoutGrid(id))

export function gridPicture(grid: Grid) {
  const size = 32
  const from = Math.max(HIDDEN, grid.findIndex(r => r.some(Boolean)) - 2)
  const cv = sheet(COLS * size, (ROWS - from) * size)
  cv.className = 'map'
  const c = cv.getContext('2d')!
  grid.slice(from).forEach((r, y) => r.forEach((v, x) => v && drawCell(c, x * size, y * size, size, v)))
  return cv
}

/** 一塊小方塊 */
export function pieceIcon(p: Piece) {
  const size = 24
  const cells = SHAPES[p][0]
  const top = Math.min(...cells.map(c => c[1]))
  const cv = sheet((Math.max(...cells.map(c => c[0])) + 1) * size, (Math.max(...cells.map(c => c[1])) - top + 1) * size)
  const c = cv.getContext('2d')!
  for (const [x, y] of cells) drawCell(c, x * size, (y - top) * size, size, p)
  return cv
}
