import type Phaser from 'phaser'
import {VIEW} from '../config/app'
import {drawCell} from './cellArt'
import {HERO_H, HERO_W, heroSheet} from './heroes'
import type {Ctx} from './paint'

/** 畫布實際像素是邏輯尺寸的幾倍；依開啟時的視窗決定，大螢幕才不會糊 */
export const RES = Math.min(2, Math.max(1, Math.min(innerWidth / VIEW.w, innerHeight / VIEW.h) * (devicePixelRatio || 1)))

/** 視窗不是 16:9 時，畫面左右（或上下）各多出多少邏輯尺寸 */
export const MARGIN = {x: 0, y: 0}
const EXTRA_MAX = 500

/** 畫布鋪滿整個視窗，介面仍置中在 16:9 的範圍 */
export function fillWindow(game: Phaser.Game) {
  const wide = innerWidth / innerHeight
  MARGIN.x = Math.min(EXTRA_MAX, Math.max(0, (VIEW.h * wide - VIEW.w) / 2))
  MARGIN.y = Math.min(EXTRA_MAX, Math.max(0, (VIEW.w / wide - VIEW.h) / 2))
  game.scale.setGameSize(Math.round((VIEW.w + MARGIN.x * 2) * RES), Math.round((VIEW.h + MARGIN.y * 2) * RES))
  for (const s of game.scene.scenes) s.cameras.main?.setScroll(-MARGIN.x, -MARGIN.y)
}

/** 用 Canvas 畫一張圖並登記成 Phaser 貼圖；重複呼叫會重畫。w、h 是邏輯尺寸。 */
export function paintTexture(scene: Phaser.Scene, key: string, w: number, h: number, draw: (c: Ctx) => void) {
  if (scene.textures.exists(key)) scene.textures.remove(key)
  const tex = scene.textures.createCanvas(key, Math.round(w * RES), Math.round(h * RES))!
  const c = tex.getContext()
  c.scale(tex.width / w, tex.height / h)
  draw(c)
  tex.refresh()
  return key
}

/** 角色半身像貼圖，畫過就重用；先縮到接近顯示大小才不會有鋸齒 */
export function heroKey(scene: Phaser.Scene, id: string, skin = 0) {
  const key = `hero-${id}-${skin}`
  if (scene.textures.exists(key)) return key
  return paintTexture(scene, key, HERO_W / 2, HERO_H / 2, c => {
    c.imageSmoothingQuality = 'high'
    c.drawImage(heroSheet(id, skin), 0, 0, HERO_W / 2, HERO_H / 2)
  })
}

export const CELL = 37
export const MINI = 24
/** 目前穿的方塊材質 */
let style = 'gem'
export const cellKey = (value: number, mini = false) => `cell${mini ? 'm' : ''}-${style}-${value}`

/** 換材質；每種材質各有一組貼圖，畫過就重用 */
export function paintCells(scene: Phaser.Scene, use = 'gem') {
  style = use
  if (scene.textures.exists(cellKey(1))) return
  for (let v = 1; v <= 9; v++) {
    paintTexture(scene, cellKey(v), CELL, CELL, c => drawCell(c, 0, 0, CELL, v, use))
    paintTexture(scene, cellKey(v, true), MINI, MINI, c => drawCell(c, 0, 0, MINI, v, use))
  }
}
