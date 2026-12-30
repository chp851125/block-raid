import {drawHero, HERO_H, HERO_W} from '../render/heroes'
import {BOSS_ART, BOSS_H, BOSS_W} from '../render/bosses'

/** 選單用的 BOSS 立繪，直接畫在 DOM 畫布上 */
export function bossPortrait(id: string, width: number, className = 'portrait') {
  const cv = document.createElement('canvas')
  const k = width / BOSS_W
  cv.width = width
  cv.height = Math.round(BOSS_H * k)
  cv.className = className
  const c = cv.getContext('2d')!
  c.scale(k, k)
  const art = BOSS_ART[id]
  for (const layer of [art.back, art.body, art.front, art.glow]) if (layer) {
    c.save()
    layer(c)
    c.restore()
  }
  return cv
}

export function heroPortrait(id: string, skin = 0, width = 130) {
  const cv = document.createElement('canvas')
  const k = width / HERO_W
  cv.width = width
  cv.height = Math.round(HERO_H * k)
  cv.className = 'hero'
  const c = cv.getContext('2d')!
  c.scale(k, k)
  drawHero(c, id, skin)
  return cv
}
