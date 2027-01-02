import type Phaser from 'phaser'
import type {Battle} from '../core/battle'
import {describeMove} from '../core/describe'
import {clock} from '../core/speed'
import {frame, label} from './hud'
import {COLOR} from './theme'

const X = 420
const W = 640
/** 下一招的右緣與最大寬度；再右邊留給右上角的設定與音量鈕 */
const NEXT_RIGHT = 1424
const NEXT_MAX = 350

/** 上方：BOSS 名稱、血條、下一招預告 */
export class TopBar {
  private bars: Phaser.GameObjects.Graphics
  private name: Phaser.GameObjects.Text
  private place: Phaser.GameObjects.Text
  private hp: Phaser.GameObjects.Text
  private next: Phaser.GameObjects.Text
  private trail = 1

  constructor(s: Phaser.Scene) {
    frame(s, 24, 18, 1552, 66)
    this.name = label(s, 46, 52, '', 25)
    this.place = label(s, 400, 52, '', 17, COLOR.sub).setOrigin(1, 0.5)
    this.bars = s.add.graphics()
    this.hp = label(s, X + W / 2, 50, '', 19, '#ffffff', 0.5).setStroke('#000000', 4)
    this.next = label(s, NEXT_RIGHT, 51, '', 19).setOrigin(1, 0.5).setAlign('right')
  }

  draw(b: Battle, now: number, place: string) {
    const e = b.s.enemy
    const g = this.bars.clear()
    const ratio = e.hp / e.maxHp
    this.trail = Math.max(ratio, this.trail > ratio ? this.trail - 0.004 : ratio)
    g.fillStyle(0x000000, 0.5).fillRect(X, 34, W, 32)
    g.fillStyle(0xf5d684, 0.8).fillRect(X, 36, W * this.trail, 28)
    g.fillGradientStyle(0xe04450, 0x8a1628, 0x9c1e2e, 0x5c0c1c).fillRect(X, 36, W * ratio, 28)
    // 血條上緣反光與金框
    g.fillStyle(0xffffff, 0.16).fillRect(X, 37, W * ratio, 9)
    g.lineStyle(2, 0xd9a83c).strokeRect(X - 3, 33, W + 6, 34)
    g.fillStyle(0xffffff, 0.8)
    for (const p of b.def.phases) if (p.at < 1) g.fillRect(X + W * p.at - 1, 34, 3, 32)
    // 出手倒數；鎖定目標後轉紅
    const wait = Math.max(0, e.timer - Math.max(0, now - b.s.time))
    g.fillStyle(e.targets ? 0xff5130 : 0xa3824e).fillRect(X, 70, W * (1 - wait / e.total), 5)
    this.name.setText(b.def.name)
    this.place.setText(place)
    const run = b.fleeLeft(now)
    this.hp.setText(run ? `再消 ${run.lines} / ${run.total} 行逃出去　剩 ${clock(run.ms)}` : `${e.hp.toLocaleString()} / ${e.maxHp.toLocaleString()}`).setColor(run && run.ms < 15_000 ? '#ffd060' : '#ffffff')
    const [name, what, time] = [b.move.name, describeMove(b, b.move, true), `${(wait / 1000).toFixed(1)} 秒`]
    this.next.setText(`${name}　${what}　${time}`)
    // 太長就分兩行，不要縮到看不清楚
    if (this.next.width > NEXT_MAX) this.next.setText(`${name}　${time}\n${what}`)
    this.next.setColor(e.targets ? '#ff8a6a' : COLOR.text)
    this.next.setScale(Math.min(1, NEXT_MAX / this.next.width))
  }

  reset() {
    this.trail = 1
  }
}
