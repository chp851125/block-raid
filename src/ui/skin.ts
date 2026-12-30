import {VIEW} from '../config/app'
import {drawBackdrop} from '../render/backdrop'
import {sheet} from '../render/finish'
import type {Ctx} from '../render/paint'
import {drawBorder, drawButton, PANEL_PAD} from '../render/panelArt'

const image = (w: number, h: number, draw: (c: Ctx) => void) => {
  const cv = sheet(w * 2, h * 2)
  const c = cv.getContext('2d')!
  c.scale(2, 2)
  draw(c)
  return `url(${cv.toDataURL()})`
}

/** 把程式畫的背景、金框與按鈕交給 CSS；選單和戰鬥畫面用同一套圖。 */
export function installSkin() {
  const root = document.documentElement.style
  root.setProperty('--frame', image(160 + PANEL_PAD * 2, 160 + PANEL_PAD * 2, c => drawBorder(c, PANEL_PAD, PANEL_PAD, 160, 160)))
  root.setProperty('--btn', image(60, 40, c => drawButton(c, 60, 40)))
  // 背景鋪滿整個視窗，不受遊戲畫面 16:9 限制
  const k = Math.min(2, Math.max(1, (Math.max(innerWidth / VIEW.w, innerHeight / VIEW.h)) * (devicePixelRatio || 1)))
  const sky = sheet(VIEW.w * k, VIEW.h * k)
  sky.id = 'sky'
  const c = sky.getContext('2d')!
  c.scale(k, k)
  drawBackdrop(c)
  document.body.prepend(sky)
}
