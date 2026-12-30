import Phaser from 'phaser'
import {cellsOf, COLS, HIDDEN, VISIBLE} from '../core/board'
import type {Engine, Fx} from '../core/engine'
import {settings} from '../game/settings'
import {CELL, cellKey} from './textures'
import {CELL_COLORS, COLOR, hex} from './theme'

/** 自己的大盤面 */
export class BoardView {
  readonly w = COLS * CELL
  readonly h = VISIBLE * CELL
  root: Phaser.GameObjects.Container
  private cells: Phaser.GameObjects.Image[] = []
  private effects: Phaser.GameObjects.Container

  constructor(private scene: Phaser.Scene, readonly x: number, readonly y: number) {
    this.root = scene.add.container(x, y)
    const g = scene.add.graphics()
    g.fillStyle(COLOR.panel, 0.92).fillRect(-10, -8, this.w + 20, this.h + 18)
    g.lineStyle(2, COLOR.gold).strokeRect(-10, -8, this.w + 20, this.h + 18)
    g.lineStyle(1, COLOR.gold, 0.35).strokeRect(-5, -3, this.w + 10, this.h + 8)
    g.fillStyle(COLOR.well, 0.92).fillRect(0, 0, this.w, this.h)
    g.lineStyle(1, 0xffdcaa, 0.06)
    for (let i = 1; i < COLS; i++) g.lineBetween(i * CELL, 0, i * CELL, this.h)
    for (let i = 1; i < VISIBLE; i++) g.lineBetween(0, i * CELL, this.w, i * CELL)
    this.root.add(g)
    for (let i = 0; i < COLS * (VISIBLE + 1); i++) {
      const im = scene.add.image((i % COLS) * CELL, (Math.floor(i / COLS) - 1) * CELL, cellKey(1)).setOrigin(0).setVisible(false)
      this.cells.push(im)
      this.root.add(im)
    }
    this.effects = scene.add.container()
    this.root.add(this.effects)
  }

  private put(x: number, y: number, value: number, alpha = 1) {
    // 只多畫看不見區的最下面一列，讓剛出生的方塊露頭
    const row = y - HIDDEN + 1
    if (row < 0 || row > VISIBLE) return
    this.cells[row * COLS + x].setTexture(cellKey(value)).setVisible(true).setAlpha(alpha)
  }

  draw(e: Engine) {
    for (const im of this.cells) im.setVisible(false)
    e.grid.forEach((r, y) => r.forEach((v, x) => v && this.put(x, y, v, e.over ? 0.45 : 1)))
    if (!e.active) return
    for (const [x, y] of cellsOf(e.ghost!)) this.put(x, y, e.active.piece, 0.28)
    for (const [x, y] of cellsOf(e.active)) this.put(x, y, e.active.piece)
  }

  play(fx: Fx) {
    if (fx.t === 'hard') this.trail(fx.cells, fx.from)
    else if (fx.t === 'lock') this.flash(fx.cells)
    else if (fx.t === 'clear') for (const r of fx.rows) this.shatter(r.y, r.cells)
  }

  private fade(o: Phaser.GameObjects.GameObject, props: object, duration: number) {
    this.effects.add(o)
    this.scene.tweens.add({targets: o, ...props, duration, ease: 'Quad.easeOut', onComplete: () => o.destroy()})
  }

  private trail(cells: (readonly [number, number])[], from: number) {
    if (!settings.flash || from < 2) return
    for (const x of new Set(cells.map(c => c[0]))) {
      const y = Math.min(...cells.filter(c => c[0] === x).map(c => c[1])) - HIDDEN
      const len = Math.min(from, y) * CELL
      if (len > 0) this.fade(this.scene.add.rectangle(x * CELL, y * CELL - len, CELL, len, 0xffe9c0, 0.14).setOrigin(0), {alpha: 0}, 220)
    }
  }

  private flash(cells: (readonly [number, number])[]) {
    if (!settings.flash) return
    for (const [x, y] of cells)
      if (y >= HIDDEN) this.fade(this.scene.add.rectangle(x * CELL, (y - HIDDEN) * CELL, CELL, CELL, 0xffffff, 0.35).setOrigin(0), {alpha: 0}, 160)
  }

  /** 消掉的磚碎成火星 */
  private shatter(row: number, cells: number[]) {
    const y = (row - HIDDEN + 0.5) * CELL
    if (settings.flash) this.fade(this.scene.add.rectangle(this.w / 2, y, this.w, CELL, 0xfff0c8, settings.flash * 0.35), {alpha: 0, scaleY: 0.1}, 260)
    cells.forEach((v, i) => {
      for (let k = 0; k < 3; k++) {
        const s = Phaser.Math.Between(5, 12)
        const x = (i + 0.5) * CELL
        this.fade(
          this.scene.add.rectangle(x, y, s, s, hex(CELL_COLORS[v || 8])),
          {x: x + Phaser.Math.Between(-70, 70), y: y + Phaser.Math.Between(-60, 90), angle: Phaser.Math.Between(-200, 200), alpha: 0},
          Phaser.Math.Between(320, 620)
        )
      }
    })
  }
}
