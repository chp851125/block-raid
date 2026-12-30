import type Phaser from 'phaser'
import {COLS, VISIBLE} from '../core/board'
import type {BattleState, Fighter} from '../core/battle'
import type {Thumbnail} from '../game/room'
import {label} from './hud'
import {CELL_COLORS, COLOR, hex} from './theme'

const X = 24
const TOP = 100
const H = 780
const GAP = 9
const W = 380
const COLORS = CELL_COLORS.map(hex)

interface Card {
  g: Phaser.GameObjects.Graphics
  grid: Phaser.GameObjects.Graphics
  name: Phaser.GameObjects.Text
  state: Phaser.GameObjects.Text
  lines: Phaser.GameObjects.Text[]
  drawn: string
}

/** 左側隊友卡：盤面縮圖、狀態、傷害占比。人越少縮圖越大。 */
export class TeamView {
  private cards: Card[] = []
  /** 每張卡的範圍，點選支援對象用 */
  areas: {id: number; x: number; y: number; w: number; h: number}[] = []

  constructor(private s: Phaser.Scene) {}

  private card(i: number): Card {
    return (this.cards[i] ??= {
      g: this.s.add.graphics(),
      grid: this.s.add.graphics(),
      name: label(this.s, 0, 0, '', 23),
      state: label(this.s, 0, 0, '', 16, '#ffffff', 0.5),
      lines: [0, 1].map(() => label(this.s, 0, 0, '', 16, COLOR.sub)),
      drawn: ''
    })
  }

  private look(f: Fighter, height: number): {text: string; color: number} {
    if (f.status === 'dead') return {text: '永久陣亡', color: COLOR.dead}
    if (f.status === 'down') return {text: '倒地', color: COLOR.down}
    return height >= 15 ? {text: '危險！快滿了', color: COLOR.danger} : {text: '正常', color: COLOR.ok}
  }

  draw(state: BattleState, me: number, grids: Map<number, Thumbnail>) {
    const mates = state.fighters.filter(f => f.id !== me)
    const total = state.fighters.reduce((n, f) => n + f.stats.damage, 0)
    const h = Math.min(300, (H - GAP * (mates.length - 1)) / Math.max(1, mates.length))
    const z = (h - 20) / VISIBLE
    this.areas = []
    mates.forEach((f, i) => {
      const c = this.card(i)
      const y = TOP + i * (h + GAP)
      const {cells: grid, height} = grids.get(f.id) ?? {cells: '', height: 0}
      const look = this.look(f, height)
      this.areas.push({id: f.id, x: X, y, w: W, h})
      c.g.clear().fillStyle(COLOR.panel, 0.92).fillRoundedRect(X, y, W, h, 5)
      c.g.lineStyle(f.status === 'alive' && look.color === COLOR.ok ? 2 : 4, look.color).strokeRoundedRect(X, y, W, h, 5)
      const tx = X + 24 + z * COLS
      const tw = X + W - 12 - tx
      c.g.fillStyle(look.color).fillRoundedRect(tx, y + 44, tw, 28, 5)
      c.name.setPosition(tx, y + 25).setText(f.name).setScale(1)
      c.name.setScale(Math.min(1, tw / c.name.width))
      c.state.setPosition(tx + tw / 2, y + 58).setText(look.text)
      const share = total ? Math.round((f.stats.damage / total) * 100) : 0
      const info = [`傷害 ${share}%`, '']
      c.lines.forEach((t, k) => t.setPosition(tx, y + 92 + k * 24).setText(info[k]))
      this.drawGrid(c, grid, X + 12, y + 10, z, f.status !== 'alive')
      this.show(c, true)
    })
    this.cards.slice(mates.length).forEach(c => this.show(c, false))
  }

  private drawGrid(c: Card, grid: string, x: number, y: number, z: number, grey: boolean) {
    const sign = `${grid}${x},${y},${z}${grey}`
    if (sign === c.drawn) return
    c.drawn = sign
    const g = c.grid.clear().fillStyle(COLOR.well).fillRect(x, y, z * COLS, z * VISIBLE)
    const gap = z > 9 ? 1.5 : 1
    for (let i = 0; i < grid.length; i++) {
      const v = +grid[i]
      if (!v) continue
      g.fillStyle(grey ? 0x55505e : COLORS[v]).fillRect(x + (i % COLS) * z, y + Math.floor(i / COLS) * z, z - gap, z - gap)
    }
  }

  private show(c: Card, on: boolean) {
    for (const o of [c.g, c.grid, c.name, c.state, ...c.lines]) o.setVisible(on)
  }
}
