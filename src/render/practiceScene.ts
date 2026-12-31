import Phaser from 'phaser'
import {sound} from '../audio/sound'
import {VIEW} from '../config/app'
import {HIDDEN} from '../core/board'
import type {Cells} from '../core/path'
import type {Training} from '../core/practice'
import {clock, SpeedRun} from '../core/speed'
import type {Look} from '../core/shop'
import {keyHint, settings} from '../game/settings'
import {BoardView} from './boardView'
import {drawHazard, drawRush} from './hazard'
import {TRAP_NAMES, type Trap} from '../data/speed'
import {frame, label, PieceIcon} from './hud'
import {praise} from './praise'
import {CELL, MARGIN, paintCells, RES} from './textures'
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
  private next!: PieceIcon
  private marks!: Phaser.GameObjects.Graphics
  private shown: Training | null = null
  /** 速度挑戰：背景的危險、左側數字、倒數與結果 */
  private danger!: Phaser.GameObjects.Graphics
  private gauges: Phaser.GameObjects.GameObject[] = []
  private level!: Phaser.GameObjects.Text
  private lines!: Phaser.GameObjects.Text
  private timer!: Phaser.GameObjects.Text
  private banner!: Phaser.GameObjects.Text
  private lastLevel = 0
  /** 限時逃離的干擾：預告、還剩多久、蓋住下一塊與暫存 */
  private warn!: Phaser.GameObjects.Text
  private ills!: Phaser.GameObjects.Text
  private curtain!: Phaser.GameObjects.Text
  private lockMark!: Phaser.GameObjects.Text

  constructor(private model: PracticeModel) {
    super({key: 'practice', active: true})
  }

  create() {
    this.cameras.main.setOrigin(0).setZoom(RES)
    paintCells(this)
    this.danger = this.add.graphics()
    this.board = new BoardView(this, 560, 104)
    this.holdBox = [frame(this, 420, 104, 118, 120), label(this, 479, 126, '暫存', 17, COLOR.sub, 0.5)]
    this.hold = new PieceIcon(this, 479, 170)
    this.holdKey = label(this, 479, 210, '', 15, COLOR.bright, 0.5)
    frame(this, 952, 104, 112, 120)
    label(this, 1008, 126, '下一塊', 17, COLOR.sub, 0.5)
    this.next = new PieceIcon(this, 1008, 176)
    this.marks = this.add.graphics().setDepth(2)
    const gauge = (y: number, title: string, size: number) => {
      this.gauges.push(frame(this, 420, y, 118, 92), label(this, 479, y + 22, title, 17, COLOR.sub, 0.5))
      const t = label(this, 479, y + 58, '', size, COLOR.text, 0.5)
      this.gauges.push(t)
      return t
    }
    this.level = gauge(236, 'LEVEL', 38).setColor('#7dffb4')
    this.lines = gauge(344, '消行', 26)
    this.timer = gauge(452, '時間', 26)
    this.warn = label(this, 745, 868, '', 22, '#ffc060', 0.5).setBackgroundColor('rgba(16, 8, 18, 0.85)').setPadding(16, 5)
    this.ills = label(this, 1008, 240, '', 18, '#d9a0ff', 0.5).setOrigin(0.5, 0).setAlign('center').setStroke('#0b0a18', 6).setLineSpacing(5)
    this.curtain = label(this, 1008, 179, '遮住了', 22, '#ff8a6a', 0.5)
    this.lockMark = label(this, 479, 170, '鎖住', 24, '#ff8a6a', 0.5).setStroke('#000000', 6)
    this.banner = label(this, 745, 400, '', 72, COLOR.bright, 0.5).setStroke('#1a0a12', 12).setDepth(5)
  }

  update() {
    const t = this.model.training
    this.scene.setVisible(!!t)
    if (!t) return void (this.shown = null)
    if (t !== this.shown) {
      this.shown = t
      this.lastLevel = 0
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
    const run = t instanceof SpeedRun ? t : null
    this.drawSpeed(run)
    this.board.draw(e, !run?.remains('haze'))
    this.hold.show(t.canHold ? e.hold : null, e.holdUsed || e.holdLocked)
    this.lockMark.setVisible(e.holdLocked)
    for (const o of this.holdBox) (o as Phaser.GameObjects.Image).setVisible(t.canHold)
    this.holdKey.setText(t.canHold ? keyHint('hold') : '')
    const blind = !!run?.remains('blind')
    this.next.show(blind ? null : t.next[0] ?? null)
    this.curtain.setVisible(blind)
    const n = Math.min(20, e.pending.length)
    this.marks.clear().fillStyle(0xff5130).fillRect(552, 104 + this.board.h - n * CELL, 6, n * CELL)
    if (t.target) this.outline(t.target)
  }

  private drawSpeed(t: SpeedRun | null) {
    // 危險要淹滿整個視窗，不只 16:9 的範圍
    this.danger.clear().setPosition(-MARGIN.x, -MARGIN.y).setScale(1 + (MARGIN.x * 2) / VIEW.w, 1 + (MARGIN.y * 2) / VIEW.h)
    for (const o of this.gauges) (o as Phaser.GameObjects.Image).setVisible(!!t)
    if (!t) {
      for (const o of [this.banner, this.warn, this.ills]) o.setText('')
      this.warn.setVisible(false)
      return
    }
    const w = t.warning
    this.warn.setVisible(!!w).setText(w ? `▼ ${TRAP_NAMES[w.trap]}　${(w.ms / 1000).toFixed(1)} 秒` : '')
    this.ills.setText((['haze', 'lock', 'weight', 'blind'] as Trap[]).filter(k => t.remains(k) && t.result === 'none').map(k => `${TRAP_NAMES[k]}\n${Math.ceil(t.remains(k) / 1000)} 秒`).join('\n'))
    const {escape} = t
    const now = this.time.now
    const k = escape ? t.ms / escape.ms : 0
    if (escape) drawHazard(this.danger, escape.hazard, k, now)
    else drawRush(this.danger, t.level, now)
    // 升級時才慶祝，重新開始不算
    if (t.level > Math.max(t.start, this.lastLevel)) this.cheer(t.level)
    this.lastLevel = t.level
    this.level.setText(`${t.level}`)
    this.lines.setText(escape ? `${Math.min(t.lines, escape.lines)} / ${escape.lines}` : `${t.lines}`)
    const late = t.left < 15_000
    this.timer.setText(clock(escape ? t.left : t.ms)).setColor(late ? '#ff6a50' : COLOR.text)
    // 時間快到：盤面外框閃紅
    if (late && t.result === 'none') this.marks.lineStyle(10, 0xff3040, settings.flash ? 0.45 + 0.4 * Math.sin(now / 130) : 0.6).strokeRect(546, 90, this.board.w + 28, this.board.h + 28)
    this.banner.setText(t.wait > 0 ? `${Math.ceil(t.wait / 1000)}` : t.result === 'none' ? (t.ms < 700 ? '開始！' : '') : t.result === 'won' ? '逃出來了！' : t.result === 'late' ? '來不及了' : '堆滿了')
  }

  private cheer(level: number) {
    sound.levelUp()
    const t = label(this, 745, 560, `LEVEL ${level}`, 56, '#7dffb4', 0.5).setStroke('#0a1a12', 10).setDepth(4)
    this.tweens.add({targets: t.setScale(0.6), scale: 1, duration: 200, ease: 'Back.easeOut'})
    this.tweens.add({targets: t, alpha: 0, y: 520, delay: 800, duration: 350, onComplete: () => t.destroy()})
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
