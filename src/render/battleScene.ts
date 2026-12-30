import Phaser from 'phaser'
import {FEEL} from '../config/feel'
import {VIEW} from '../config/app'
import type {Engine} from '../core/engine'
import {drawBackdrop} from './backdrop'
import {BoardView} from './boardView'
import {frame, label, PieceIcon} from './hud'
import {paintCells, paintTexture} from './textures'
import {COLOR} from './theme'

/** 畫面要顯示的東西；場景只讀不改。 */
export interface BattleModel {
  engine: Engine | null
  update(dt: number): void
}

export class BattleScene extends Phaser.Scene {
  private board!: BoardView
  private hold!: PieceIcon
  private next: PieceIcon[] = []

  constructor(private model: BattleModel) {
    super('battle')
  }

  create() {
    paintCells(this)
    paintTexture(this, 'backdrop', VIEW.w, VIEW.h, drawBackdrop)
    this.add.image(0, 0, 'backdrop').setOrigin(0)
    this.board = new BoardView(this, 560, 104)
    const g = this.add.graphics()
    frame(g, 420, 104, 118, 120)
    label(this, 479, 126, '暫存', 17, COLOR.sub, 0.5)
    this.hold = new PieceIcon(this, 479, 176)
    frame(g, 952, 104, 112, 400)
    label(this, 1008, 126, '接下來', 17, COLOR.sub, 0.5)
    this.next = Array.from({length: FEEL.preview}, (_, i) => new PieceIcon(this, 1008, 176 + i * 72))
  }

  update(_time: number, dt: number) {
    this.model.update(Math.min(dt, 100))
    const e = this.model.engine
    if (!e) return
    for (const fx of e.fx.splice(0)) this.board.play(fx)
    this.board.draw(e)
    this.hold.show(e.hold, e.holdUsed)
    const queue = e.preview
    this.next.forEach((n, i) => n.show(queue[i]))
  }
}
