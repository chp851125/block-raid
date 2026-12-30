import Phaser from 'phaser'
import {sound} from '../audio/sound'
import {FEEL} from '../config/feel'
import {HIDDEN} from '../core/board'
import type {Cells} from '../core/path'
import type {Training} from '../core/practice'
import type {Look} from '../core/shop'
import {keyHint} from '../game/settings'
import {BoardView} from './boardView'
import {frame, label, PieceIcon} from './hud'
import {praise} from './praise'
import {CELL, paintCells, RES} from './textures'
import {COLOR} from './theme'

export interface PracticeModel {
  training: Training | null
  look: Look | null
}

/** 練習畫面：和戰鬥同位置的盤面，少了 BOSS 與隊友；說明由右側的 DOM 面板負責 */
export class PracticeScene extends Phaser.Scene {
  private board!: BoardView
  private hold!: PieceIcon
  private holdBox: Phaser.GameObjects.GameObject[] = []
  private holdKey!: Phaser.GameObjects.Text
  private next: PieceIcon[] = []
  private marks!: Phaser.GameObjects.Graphics
  private shown: Training | null = null

  constructor(private model: PracticeModel) {
    super({key: 'practice', active: true})
  }

  create() {
    this.cameras.main.setOrigin(0).setZoom(RES)
    paintCells(this)
    this.board = new BoardView(this, 560, 104)
    this.holdBox = [frame(this, 420, 104, 118, 120), label(this, 479, 126, '暫存', 17, COLOR.sub, 0.5)]
    this.hold = new PieceIcon(this, 479, 170)
    this.holdKey = label(this, 479, 210, '', 15, COLOR.bright, 0.5)
    frame(this, 952, 104, 112, 400)
    label(this, 1008, 126, '接下來', 17, COLOR.sub, 0.5)
    this.next = Array.from({length: FEEL.preview}, (_, i) => new PieceIcon(this, 1008, 176 + i * 72))
    this.marks = this.add.graphics().setDepth(2)
  }

  update() {
    const t = this.model.training
    this.scene.setVisible(!!t)
    if (!t) return void (this.shown = null)
    if (t !== this.shown) {
      this.shown = t
      const look = this.model.look
      paintCells(this, look?.cell)
      this.board.dress(look?.frame ?? 'plain', look?.clear ?? 'spark')
    }
    const e = t.engine
    for (const fx of e.fx.splice(0)) {
      this.board.play(fx)
      if (fx.t === 'clear') praise(this, fx.result, fx.combo)
      sound.fx(fx)
    }
    this.board.draw(e)
    this.hold.show(t.canHold ? e.hold : null, e.holdUsed)
    for (const o of this.holdBox) (o as Phaser.GameObjects.Image).setVisible(t.canHold)
    this.holdKey.setText(t.canHold ? keyHint('hold') : '')
    const queue = t.next
    this.next.forEach((n, i) => n.show(queue[i] ?? null))
    const n = Math.min(20, e.pending.length)
    this.marks.clear().fillStyle(0xff5130).fillRect(552, 104 + this.board.h - n * CELL, 6, n * CELL)
    if (t.target) this.outline(t.target)
  }

  /** 目標位置：只描外緣的金框，蓋在盤面上也看得清楚 */
  private outline(cells: Cells) {
    const has = (x: number, y: number) => cells.some(c => c[0] === x && c[1] === y)
    const g = this.marks
    const pulse = 0.85 + 0.15 * Math.sin(this.time.now / 260)
    for (const [cx, cy] of cells) {
      if (cy < HIDDEN) continue
      const x = this.board.x + cx * CELL
      const y = this.board.y + (cy - HIDDEN) * CELL
      g.fillStyle(0xf5d684, 0.14 * pulse).fillRect(x, y, CELL, CELL)
      g.lineStyle(4, 0xffe08a, pulse)
      if (!has(cx, cy - 1)) g.lineBetween(x, y, x + CELL, y)
      if (!has(cx, cy + 1)) g.lineBetween(x, y + CELL, x + CELL, y + CELL)
      if (!has(cx - 1, cy)) g.lineBetween(x, y, x, y + CELL)
      if (!has(cx + 1, cy)) g.lineBetween(x + CELL, y, x + CELL, y + CELL)
    }
  }
}
