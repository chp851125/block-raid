import type Phaser from 'phaser'
import {drawCell} from './cellArt'
import {drawHero, HERO_H, HERO_W} from './heroes'
import type {Ctx} from './paint'

/** 用 Canvas 畫一張圖並登記成 Phaser 貼圖；重複呼叫會重畫。 */
export function paintTexture(scene: Phaser.Scene, key: string, w: number, h: number, draw: (c: Ctx) => void) {
  if (scene.textures.exists(key)) scene.textures.remove(key)
  const tex = scene.textures.createCanvas(key, w, h)!
  draw(tex.getContext())
  tex.refresh()
  return key
}

/** 角色半身像貼圖，畫過就重用 */
export function heroKey(scene: Phaser.Scene, id: string, skin = 0) {
  const key = `hero-${id}-${skin}`
  return scene.textures.exists(key) ? key : paintTexture(scene, key, HERO_W, HERO_H, c => drawHero(c, id, skin))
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
