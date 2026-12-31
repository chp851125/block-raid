import {describe, expect, it, vi} from 'vitest'
import {STAGE} from '../src/config/balance'
import {COLS, emptyGrid, HIDDEN, ROWS, stackHeight} from '../src/core/board'
import {Engine} from '../src/core/engine'
import {layoutGrid} from '../src/core/layout'
import {LAYOUTS} from '../src/data/layouts'
import {STAGES} from '../src/data/stages'
import {Room} from '../src/game/room'
import {I} from '../src/core/pieces'
import {Party} from './rooms'

const play = (stage: number) => {
  const r = Room.solo('我', {onChange() {}, onClosed() {}})
  r.act({a: 'select', choice: {mode: 'stage', stage}})
  r.act({a: 'start'})
  r.update(100)
  return r
}
const of = (name: string) => STAGES.findIndex(s => s.name === name)

describe('圖案資料', () => {
  it.each(LAYOUTS.map(l => [l.name, l] as const))('%s 每列 10 格、清得掉，而且離頂端還很遠', (_, l) => {
    for (const r of l.rows) {
      expect(r).toMatch(/^[.IOTSZJL]{10}$/)
      expect(r).toContain('.')
      expect(r).toMatch(/[A-Z]/)
    }
    // 沒標成殘局的不能有被蓋住的空格；標了的一定要有
    const columns = Array.from({length: COLS}, (_, x) => l.rows.map(r => (r[x] === '.' ? '.' : '#')).join(''))
    expect(columns.some(c => /#\./.test(c))).toBe(!!l.broken)
    expect(stackHeight(layoutGrid(l.id))).toBe(l.rows.length)
    expect(l.rows.length).toBeLessThanOrEqual(l.broken ? 10 : 8)
  })
  it('每種圖案都有關卡用到，代號與名稱不重複', () => {
    expect(new Set(STAGES.flatMap(s => s.layout ?? []))).toEqual(new Set(LAYOUTS.map(l => l.id)))
    expect(new Set(LAYOUTS.map(l => l.name)).size).toBe(LAYOUTS.length)
  })
})

describe('在關卡裡', () => {
  it('有設定的關卡一開場就排好，沒設定的維持空盤面', () => {
    STAGES.forEach((s, i) => expect(play(i).client.engine!.grid).toEqual(s.layout ? layoutGrid(s.layout) : emptyGrid()))
  })
  it('初始方塊和自己放的一樣能消行、對敵人造成傷害', () => {
    const r = play(of('蛛網封城'))
    const e = r.client.engine!
    for (let i = 0; i < 40; i++) r.update(100)
    e.pending = []
    e.active = {piece: I, rot: 1, x: 2, y: HIDDEN}
    e.press('hard')
    expect(stackHeight(e.grid)).toBe(4)
    expect(r.battle!.fighter(1)!.stats).toMatchObject({lines: 4, quads: 1})
    expect(r.battle!.s.enemy.hp).toBeLessThan(r.battle!.s.enemy.maxHp)
  })
  it('殘局：敵人晚一點才出手，其他關卡不變', () => {
    const wait = (name: string) => {
      const {enemy} = play(of(name)).battle!.s
      return enemy.total - enemy.timer < 1 && enemy.total
    }
    expect(wait('雙重城門')).toBeGreaterThan(STAGE.brokenGrace)
    expect(wait('重鑄鐵門')).toBeLessThan(STAGE.brokenGrace + 2000)
  })
  it('敵人照常出招，關卡規則照常生效', () => {
    const r = play(of('重鑄鐵門'))
    expect(r.battle!.s.twists).toEqual(['armor'])
    for (let t = 0; t < 40_000; t += 100) r.battle!.tick(100)
    expect(r.battle!.fighter(1)!.stats.garbage).toBeGreaterThan(0)
  })
  it('BOSS 挑戰與爬塔沒有初始方塊', () => {
    for (const choice of [{mode: 'tower'}, {mode: 'challenge', boss: 'king', difficulty: 'normal'}] as const) {
      const r = play(0)
      r.act({a: 'lobby'})
      r.act({a: 'select', choice})
      r.act({a: 'start'})
      r.update(100)
      expect(r.client.engine!.grid).toEqual(emptyGrid())
    }
  })
  it('多人時每個人都從同一個圖案開始', async () => {
    vi.useFakeTimers()
    const p = await Party.of(2)
    p.rooms[0].act({a: 'select', choice: {mode: 'stage', stage: of('枯骨花圃')}})
    await p.fight()
    for (const r of p.rooms) expect(r.client.engine!.grid).toEqual(layoutGrid('skull'))
    vi.useRealTimers()
  })
  it('不同盤面共用同一份資料也不會互相影響', () => {
    const e = new Engine(1, undefined, layoutGrid('gate'))
    e.sweep(6)
    expect(e.grid[ROWS - 1].some(Boolean)).toBe(false)
    expect(layoutGrid('gate')[ROWS - 1].some(Boolean)).toBe(true)
  })
})
