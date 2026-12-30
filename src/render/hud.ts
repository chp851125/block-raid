import type Phaser from 'phaser'
import {SHAPES, type Piece} from '../core/pieces'
import {drawPanel, PANEL_PAD} from './panelArt'
import {cellKey, MINI, paintTexture, RES} from './textures'
import {COLOR, FONT} from './theme'

export function label(s: Phaser.Scene, x: number, y: number, text: string, size: number, color = COLOR.text, origin = 0) {
  return s.add
    .text(x, y, text, {fontFamily: FONT, fontSize: `${size}px`, fontStyle: 'bold', color, resolution: RES})
    .setOrigin(origin, 0.5)
}

/** 雕花面板；同尺寸共用一張貼圖 */
export function panelKey(s: Phaser.Scene, w: number, h: number) {
  const key = `panel-${Math.round(w)}x${Math.round(h)}`
  return s.textures.exists(key) ? key : paintTexture(s, key, w + PANEL_PAD * 2, h + PANEL_PAD * 2, c => drawPanel(c, PANEL_PAD, PANEL_PAD, w, h))
}
export const placePanel = (im: Phaser.GameObjects.Image, x: number, y: number, w: number, h: number) =>
  im.setTexture(panelKey(im.scene, w, h)).setOrigin(0).setPosition(x - PANEL_PAD, y - PANEL_PAD).setDisplaySize(w + PANEL_PAD * 2, h + PANEL_PAD * 2)
export const frame = (s: Phaser.Scene, x: number, y: number, w: number, h: number) => placePanel(s.add.image(0, 0, panelKey(s, w, h)), x, y, w, h)

/** 以中心點畫一塊小方塊 */
export class PieceIcon {
  private cells: Phaser.GameObjects.Image[]
  constructor(s: Phaser.Scene, private x: number, private y: number) {
    this.cells = Array.from({length: 4}, () => s.add.image(0, 0, cellKey(1, true)).setOrigin(0).setDisplaySize(MINI, MINI).setVisible(false))
  }
  show(p: Piece | null, dim = false) {
    const cells = p ? SHAPES[p][0] : []
    const w = Math.max(...cells.map(c => c[0])) + 1
    const top = Math.min(...cells.map(c => c[1]))
    const h = Math.max(...cells.map(c => c[1])) - top + 1
    this.cells.forEach((im, i) => {
      im.setVisible(!!p)
      if (!p) return
      const [cx, cy] = cells[i]
      im.setTexture(cellKey(p, true)).setAlpha(dim ? 0.35 : 1)
        .setPosition(this.x + (cx - w / 2) * MINI, this.y + (cy - top - h / 2) * MINI)
    })
  }
}
