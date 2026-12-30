import type Phaser from 'phaser'
import {COLS, VISIBLE} from '../core/board'
import type {Battle, Fighter} from '../core/battle'
import type {Thumbnail} from '../game/room'
import {label, panelKey, placePanel} from './hud'
import {heroKey} from './textures'
import {CELL_COLORS, COLOR, hex} from './theme'

const X = 24
const TOP = 100
const H = 780
const GAP = 9
const W = 380
const COLORS = CELL_COLORS.map(hex)

interface Card {
  panel: Phaser.GameObjects.Image
  g: Phaser.GameObjects.Graphics
  grid: Phaser.GameObjects.Graphics
  name: Phaser.GameObjects.Text
  state: Phaser.GameObjects.Text
  hero: Phaser.GameObjects.Image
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
      panel: this.s.add.image(0, 0, panelKey(this.s, W, 300)),
      g: this.s.add.graphics(),
      grid: this.s.add.graphics(),
      hero: this.s.add.image(0, 0, heroKey(this.s, 'sweeper')).setOrigin(1, 1),
      name: label(this.s, 0, 0, '', 23),
      state: label(this.s, 0, 0, '', 16, '#ffffff', 0.5),
      lines: [0, 1].map(() => label(this.s, 0, 0, '', 16, COLOR.sub)),
      drawn: ''
    })
  }

  private look(b: Battle, f: Fighter, height: number, now: number): {text: string; color: number} {
    if (f.status === 'dead') return {text: '永久陣亡', color: COLOR.dead}
    if (f.status === 'down') {
      const turn = b.s.rescue.queue.indexOf(f.id)
      return {text: turn ? `倒地　排隊第 ${turn + 1} 位` : `倒地　救援 ${b.s.rescue.progress} / ${b.need}`, color: COLOR.down}
    }
    if (f.mark) return {text: `點名！還要 ${f.mark.left} 行　${Math.max(0, Math.ceil((f.mark.until - now) / 1000))} 秒`, color: COLOR.down}
    if (f.guardUntil > now) return {text: `復活保護 ${Math.ceil((f.guardUntil - now) / 1000)} 秒`, color: COLOR.guard}
    return height >= 15 ? {text: '危險！快滿了', color: COLOR.danger} : {text: '正常', color: COLOR.ok}
  }

  draw(b: Battle, now: number, me: number, grids: Map<number, Thumbnail>, aid: number | null, skins: Map<number, number>) {
    const state = b.s
    const mates = state.fighters.filter(f => f.id !== me)
    const total = state.fighters.reduce((n, f) => n + f.stats.damage, 0)
    const h = Math.min(300, (H - GAP * (mates.length - 1)) / Math.max(1, mates.length))
    const z = (h - 26) / VISIBLE
    this.areas = []
    mates.forEach((f, i) => {
      const c = this.card(i)
      const y = TOP + i * (h + GAP)
      const {cells: grid, height} = grids.get(f.id) ?? {cells: '', height: 0}
      const look = this.look(b, f, height, now)
      this.areas.push({id: f.id, x: X, y, w: W, h})
      placePanel(c.panel, X, y, W, h)
      c.g.clear()
      // 平安時只有金框，出狀況才亮起狀態色
      if (f.status !== 'alive' || look.color !== COLOR.ok) c.g.lineStyle(4, look.color).strokeRoundedRect(X, y, W, h, 5)
      const tx = X + 30 + z * COLS
      const tw = X + W - 16 - tx
      c.g.fillStyle(look.color).fillRoundedRect(tx, y + 44, tw, 28, 5)
      if (state.rescue.queue[0] === f.id) {
        c.g.fillStyle(0x000000, 0.5).fillRect(tx, y + 74, tw, 7)
        c.g.fillStyle(look.color).fillRect(tx, y + 74, tw * Math.min(1, state.rescue.progress / b.need), 7)
      }
      c.name.setPosition(tx, y + 25).setText(f.name).setScale(1)
      c.name.setScale(Math.min(1, tw / c.name.width))
      c.state.setPosition(tx + tw / 2, y + 58).setText(look.text).setScale(1)
      c.state.setScale(Math.min(1, (tw - 8) / c.state.width))
      const share = total ? Math.round((f.stats.damage / total) * 100) : 0
      const hated = b.usesAggro && state.aggro.target === f.id
      const info = [`傷害 ${share}%　技能${f.skill ? '可用' : '已用'}`, [state.enemy.targets?.includes(f.id) && '▼ 被瞄準', hated && '仇恨目標', f.id === aid && '支援對象'].filter(Boolean).join('　')]
      c.lines.forEach((t, k) => t.setPosition(tx, y + 98 + k * 24).setText(info[k]))
      c.lines[1].setColor(hated || state.enemy.targets?.includes(f.id) ? '#ff6a50' : '#7fd0ff')
      const tall = Math.min(130, h - 92)
      c.hero.setTexture(heroKey(this.s, f.char, skins.get(f.id))).setPosition(X + W - 16, y + h - 9).setDisplaySize((tall * 260) / 300, tall).setAlpha(f.status === 'alive' ? 1 : 0.35)
      if (f.id === aid) c.g.lineStyle(3, 0x7fd0ff).strokeRoundedRect(X + 5, y + 5, W - 10, h - 10, 4)
      this.drawGrid(c, grid, X + 15, y + 13, z, f.status !== 'alive')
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
    for (const o of [c.panel, c.g, c.grid, c.hero, c.name, c.state, ...c.lines]) o.setVisible(on)
  }
}
