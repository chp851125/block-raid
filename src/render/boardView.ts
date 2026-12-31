import Phaser from 'phaser'
import {cellsOf, COLS, HIDDEN, VISIBLE} from '../core/board'
import type {Engine, Fx} from '../core/engine'
import {settings} from '../game/settings'
import {drawFrame, PAD} from './frameArt'
import {CELL, cellKey, paintTexture} from './textures'
import {CELL_COLORS, COLOR, hex} from './theme'

/** 自己的大盤面 */
export class BoardView {
  readonly w = COLS * CELL
  readonly h = VISIBLE * CELL
  root: Phaser.GameObjects.Container
  private cells: Phaser.GameObjects.Image[] = []
  private effects: Phaser.GameObjects.Container
  private border: Phaser.GameObjects.Image
  private clearStyle = 'spark'

  constructor(private scene: Phaser.Scene, readonly x: number, readonly y: number) {
    this.root = scene.add.container(x, y)
    const g = scene.add.graphics()
    g.fillStyle(COLOR.well, 0.92).fillRect(0, 0, this.w, this.h)
    g.lineStyle(1, 0xffdcaa, 0.06)
    for (let i = 1; i < COLS; i++) g.lineBetween(i * CELL, 0, i * CELL, this.h)
    for (let i = 1; i < VISIBLE; i++) g.lineBetween(0, i * CELL, this.w, i * CELL)
    this.border = scene.add.image(-PAD, -PAD, this.borderKey('plain')).setOrigin(0).setDisplaySize(this.w + PAD * 2, this.h + PAD * 2)
    this.root.add([this.border, g])
    for (let i = 0; i < COLS * (VISIBLE + 1); i++) {
      const im = scene.add.image((i % COLS) * CELL, (Math.floor(i / COLS) - 1) * CELL, cellKey(1)).setOrigin(0).setDisplaySize(CELL, CELL).setVisible(false)
      this.cells.push(im)
      this.root.add(im)
    }
    this.effects = scene.add.container()
    this.root.add(this.effects)
  }

  private borderKey(style: string) {
    const key = `border-${style}`
    return this.scene.textures.exists(key) ? key : paintTexture(this.scene, key, this.w + PAD * 2, this.h + PAD * 2, c => drawFrame(c, this.w, this.h, style))
  }

  /** 換上邊框與消行特效 */
  dress(frame: string, clear: string) {
    this.border.setTexture(this.borderKey(frame))
    this.clearStyle = clear
  }

  private put(x: number, y: number, value: number, alpha = 1) {
    // 只多畫看不見區的最下面一列，讓剛出生的方塊露頭
    const row = y - HIDDEN + 1
    if (row < 0 || row > VISIBLE) return
    this.cells[row * COLS + x].setTexture(cellKey(value)).setVisible(true).setAlpha(alpha)
  }

  clear() {
    for (const im of this.cells) im.setVisible(false)
  }

  /** ghost：要不要畫落點的影子 */
  draw(e: Engine, ghost = true) {
    this.clear()
    e.grid.forEach((r, y) => r.forEach((v, x) => v && this.put(x, y, v, e.over ? 0.45 : 1)))
    if (!e.active) return
    if (ghost) for (const [x, y] of cellsOf(e.ghost!)) this.put(x, y, e.active.piece, 0.28)
    for (const [x, y] of cellsOf(e.active)) this.put(x, y, e.active.piece)
  }

  play(fx: Fx) {
    if (fx.t === 'hard') this.trail(fx.cells, fx.from)
    else if (fx.t === 'lock') this.flash(fx.cells)
    else if (fx.t === 'rocks') for (const [x, y] of fx.cells) this.burst((x + 0.5) * CELL, (y - HIDDEN + 0.5) * CELL, hex(CELL_COLORS[8]))
    else if (fx.t === 'clear' || fx.t === 'sweep') for (const r of fx.rows) this.shatter(r.y, r.cells)
    if (fx.t === 'clear' && fx.result.perfect) this.radiance()
  }

  /** 全消：盤面從底部湧出金光、光環往外擴，光點上升。閃光關掉時只留光點 */
  private radiance() {
    const {scene: s, w, h} = this
    const glow = Phaser.BlendModes.ADD
    const k = settings.flash / 2
    if (k) {
      this.fade(s.add.rectangle(w / 2, h, w, h, 0xffc860, 0.55 * k).setOrigin(0.5, 1).setBlendMode(glow), {alpha: 0}, 1300)
      for (let i = 0; i < 7; i++) {
        const beam = s.add.rectangle((i + 0.5) * (w / 7), h, 16 + (i % 3) * 14, h, 0xffe9a8, 0.5 * k).setOrigin(0.5, 1).setBlendMode(glow).setScale(1, 0.05)
        this.effects.add(beam)
        s.tweens.add({targets: beam, scaleY: 1, duration: 320, delay: i * 45, ease: 'Cubic.easeOut'})
        s.tweens.add({targets: beam, alpha: 0, scaleX: 0.2, duration: 800, delay: 420 + i * 45, onComplete: () => beam.destroy()})
      }
      for (let i = 0; i < 3; i++) {
        const ring = s.add.circle(w / 2, h / 2, 60).setStrokeStyle(10 - i * 3, 0xffe08a, 0.9 * k).setBlendMode(glow)
        this.fade(ring, {scale: 5 + i * 1.5, alpha: 0}, 900 + i * 250)
      }
    }
    for (let i = 0; i < 46; i++) {
      const x = Phaser.Math.Between(0, w)
      const y = Phaser.Math.Between(h * 0.35, h)
      this.fade(s.add.star(x, y, 4, 3, Phaser.Math.Between(9, 18), i % 3 ? 0xffd870 : 0xffffff).setBlendMode(glow), {y: y - Phaser.Math.Between(180, 460), angle: 180, scale: 0.2, alpha: 0}, Phaser.Math.Between(900, 1700))
    }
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
    cells.forEach((v, i) => this.burst((i + 0.5) * CELL, y, hex(CELL_COLORS[v || 8])))
  }

  /** 四種消行特效：火星四散、鴉羽飄落、霜晶綻開、魂火上升 */
  private burst(x: number, y: number, color: number) {
    const {scene: s} = this
    const rnd = Phaser.Math.Between
    if (this.clearStyle === 'feather') {
      for (let k = 0; k < 2; k++)
        this.fade(s.add.ellipse(x + rnd(-10, 10), y, 7, 24, k ? 0x2a2234 : 0x54466a).setStrokeStyle(1, 0x9a86b8).setAngle(rnd(-80, 80)),
          {x: x + rnd(-80, 80), y: y + rnd(60, 190), angle: rnd(-260, 260), alpha: 0}, rnd(700, 1200))
    } else if (this.clearStyle === 'frost') {
      for (let k = 0; k < 3; k++)
        this.fade(s.add.star(x, y, 6, 2, rnd(7, 14), k ? 0xc8f0ff : 0xffffff), {x: x + rnd(-45, 45), y: y + rnd(-45, 45), angle: rnd(60, 180), scale: 1.5, alpha: 0}, rnd(420, 760))
    } else if (this.clearStyle === 'soul') {
      this.fade(s.add.circle(x, y, 13, 0x40ffb0, 0.4).setBlendMode(Phaser.BlendModes.ADD), {y: y - rnd(110, 230), x: x + rnd(-24, 24), scaleX: 0.3, scaleY: 1.9, alpha: 0}, rnd(700, 1100))
      this.fade(s.add.circle(x, y, 6, 0xd8fff0).setBlendMode(Phaser.BlendModes.ADD), {y: y - rnd(90, 200), alpha: 0}, rnd(600, 900))
    } else {
      for (let k = 0; k < 3; k++) {
        const z = rnd(5, 12)
        this.fade(s.add.rectangle(x, y, z, z, color), {x: x + rnd(-70, 70), y: y + rnd(-60, 90), angle: rnd(-200, 200), alpha: 0}, rnd(320, 620))
      }
    }
  }
}
