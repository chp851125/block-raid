import type Phaser from 'phaser'
import {SHAPES, type Piece} from '../core/pieces'
import {cellKey, MINI} from './textures'
import {COLOR, FONT} from './theme'

export function label(s: Phaser.Scene, x: number, y: number, text: string, size: number, color = COLOR.text, origin = 0) {
  return s.add
    .text(x, y, text, {fontFamily: FONT, fontSize: `${size}px`, fontStyle: 'bold', color, resolution: Math.min(2, devicePixelRatio || 1)})
    .setOrigin(origin, 0.5)
}

export function frame(g: Phaser.GameObjects.Graphics, x: number, y: number, w: number, h: number, edge = COLOR.gold, width = 2) {
  g.fillStyle(COLOR.panel, 0.92).fillRoundedRect(x, y, w, h, 5)
  g.lineStyle(width, edge).strokeRoundedRect(x, y, w, h, 5)
  g.lineStyle(1, COLOR.gold, 0.35).strokeRect(x + 5, y + 5, w - 10, h - 10)
}

/** 以中心點畫一塊小方塊 */
export class PieceIcon {
  private cells: Phaser.GameObjects.Image[]
  constructor(s: Phaser.Scene, private x: number, private y: number) {
    this.cells = Array.from({length: 4}, () => s.add.image(0, 0, cellKey(1, true)).setOrigin(0).setVisible(false))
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
