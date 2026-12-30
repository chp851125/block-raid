import {finished} from '../finish'
import type {Ctx} from '../paint'
import {assassin} from './assassin'
import {berserker} from './berserker'
import {bomber} from './bomber'
import {cleric} from './cleric'
import type {Palette} from './common'
import {gambler} from './gambler'
import {knight} from './knight'
import {mage} from './mage'
import {sweeper} from './sweeper'

export type {Palette} from './common'
export const HERO_W = 260
export const HERO_H = 300
export const HERO_ART: Record<string, (c: Ctx, p: Palette) => void> = {sweeper, berserker, knight, cleric, mage, gambler, bomber, assassin}

/** 每個角色三套配色，第一套是預設 */
export const PALETTES: Record<string, Palette[]> = {
  sweeper: [{name: '爐灰', main: '#7d7480', dark: '#2c2630', trim: '#ff9a4a'}, {name: '墓苔', main: '#64805a', dark: '#1f2c20', trim: '#d8f070'}, {name: '殘燭', main: '#a85a40', dark: '#3d1a18', trim: '#ffe08a'}],
  berserker: [{name: '怒紅', main: '#b0402c', dark: '#4a1614', trim: '#e8d0a0'}, {name: '霜狼', main: '#8fa8bc', dark: '#36465a', trim: '#e05060'}, {name: '黑鬃', main: '#3d3440', dark: '#17121a', trim: '#d9a83c'}],
  knight: [{name: '鐵幕', main: '#7a7690', dark: '#2e2a3c', trim: '#c23b40'}, {name: '王衛', main: '#b8924a', dark: '#4d3618', trim: '#4a70c0'}, {name: '翠盾', main: '#4f8470', dark: '#1c342e', trim: '#e6cf80'}],
  cleric: [{name: '晨禱', main: '#e0d4b8', dark: '#7d6848', trim: '#d9a83c'}, {name: '夜禱', main: '#4c5690', dark: '#1c2044', trim: '#e6cf80'}, {name: '血誓', main: '#983440', dark: '#38101c', trim: '#f0dcb0'}],
  mage: [{name: '霜藍', main: '#4a88c0', dark: '#1a3358', trim: '#e0f4ff'}, {name: '極夜', main: '#5c4a9c', dark: '#211840', trim: '#90e0f0'}, {name: '雪原', main: '#c8d8e6', dark: '#5f7690', trim: '#4a70c0'}],
  gambler: [{name: '賭桌', main: '#3f7a52', dark: '#16301f', trim: '#c22f3e'}, {name: '紫宴', main: '#74448c', dark: '#2c1638', trim: '#e6c050'}, {name: '孤注', main: '#443c4c', dark: '#18141c', trim: '#e87030'}],
  bomber: [{name: '火藥', main: '#c08a3c', dark: '#4d3014', trim: '#c9a868'}, {name: '礦坑', main: '#5f7078', dark: '#242e34', trim: '#f0a030'}, {name: '煙火', main: '#a84470', dark: '#401428', trim: '#70d8e0'}],
  assassin: [{name: '無影', main: '#4a3f5c', dark: '#16111e', trim: '#8b3a4a'}, {name: '月下', main: '#4a6a8c', dark: '#16242e', trim: '#c8d8e6'}, {name: '毒牙', main: '#44603c', dark: '#141e14', trim: '#b8d840'}]
}

export function drawHero(c: Ctx, id: string, skin = 0) {
  const p = PALETTES[id] ?? PALETTES.sweeper
  const at = HERO_ART[id] ? id : 'sweeper'
  HERO_ART[at](c, p[skin] ?? p[0])
}

const sheets = new Map<string, HTMLCanvasElement>()
/** 畫好並打過光的角色圖，兩倍大小；每套配色只畫一次 */
export function heroSheet(id: string, skin = 0) {
  const key = `${id}:${skin}`
  let cv = sheets.get(key)
  if (!cv) sheets.set(key, (cv = finished(HERO_W, HERO_H, 2, c => drawHero(c, id, skin))))
  return cv
}
