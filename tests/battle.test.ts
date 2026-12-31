import {describe, expect, it} from 'vitest'
import {DAMAGE} from '../src/config/balance'
import {Battle, createBattle, type EventBody} from '../src/core/battle'
import {cleanLock, newChain, strike} from '../src/core/damage'
import type {LockResult} from '../src/core/engine'

const lock = (lines: number, more: Partial<LockResult> = {}): EventBody => ({e: 'lock', lines, bombs: 0, tspin: 'none', ...more})
const start = (n: number, boss = 'skeleton') => {
  const b = new Battle(createBattle('x', 1, {boss}, Array.from({length: n}, (_, i) => ({id: i + 1, name: `p${i + 1}`}))))
  b.tick(3001)
  const seq: Record<number, number> = {}
  return {b, send: (id: number, ev: EventBody) => b.receive(id, {seq: (seq[id] = (seq[id] ?? 0) + 1), ack: 0, ...ev})}
}
const r = (lines: number, more: Partial<LockResult> = {}): LockResult => ({lines, bombs: 0, tspin: 'none', ...more})

describe('傷害', () => {
  it('消越多行越痛，T-Spin 高於同行數', () => {
    const one = [1, 2, 3, 4].map(n => strike(newChain(), r(n)))
    expect(one).toEqual(DAMAGE.line.slice(1))
    expect(strike(newChain(), r(2, {tspin: 'full'}))).toBeGreaterThan(one[1])
  })
  it('Combo 逐次加成，沒消行就中斷', () => {
    const c = newChain()
    expect([strike(c, r(1)), strike(c, r(1)), strike(c, r(1))]).toEqual([100, 140, 180])
    strike(c, r(0))
    expect(strike(c, r(1))).toBe(100)
  })
  it('連續大招有加成，被一般消行打斷，空放不打斷', () => {
    const c = newChain()
    strike(c, r(4))
    strike(c, r(0))
    expect(strike(c, r(4))).toBe(1000)
    strike(c, r(1))
    strike(c, r(0))
    expect(strike(c, r(4))).toBe(800)
  })
  it('炸彈連鎖越長越痛', () => {
    expect(strike(newChain(), r(0, {bombs: 3}))).toBe(3 * DAMAGE.bomb + 2 * DAMAGE.bombChain)
  })
  it('全消另外扣總血量的兩成；沒清掉任何行就不能謊報', () => {
    expect(cleanLock({lines: 1, bombs: 0, tspin: 'none', perfect: true}).perfect).toBe(true)
    expect(cleanLock({lines: 0, bombs: 0, tspin: 'none', perfect: true}).perfect).toBeUndefined()
    const {b, send} = start(1)
    send(1, lock(1, {perfect: true}))
    expect(b.fighter(1)!.stats).toMatchObject({perfects: 1, damage: 100 + Math.round(b.s.enemy.maxHp * 0.2)})
    expect(b.s.notices.at(-1)).toMatchObject({n: 'damage', bonus: Math.round(b.s.enemy.maxHp * 0.2)})
    // 敵人快倒時，追加的傷害不會超過剩下的血
    b.s.enemy.hp = 50
    send(1, lock(1, {perfect: true}))
    expect(b.s.notices.findLast(n => n.n === 'damage')).toMatchObject({amount: 50, bonus: 50})
  })
  it('引爆炸彈也接續連擊並吃到加成', () => {
    const c = newChain()
    strike(c, r(1))
    expect(strike(c, r(0, {bombs: 1}))).toBe(DAMAGE.bomb + DAMAGE.combo)
    expect(strike(c, r(1))).toBe(100 + DAMAGE.combo * 2)
  })
  it('全消的比例不受狂戰倍率影響', () => {
    const {b, send} = start(1, 'king')
    b.fighter(1)!.rageUntil = 1e9
    send(1, lock(1, {perfect: true}))
    expect(b.fighter(1)!.stats.damage).toBe(200 + Math.round(b.s.enemy.maxHp * 0.2))
  })
  it('亂填的事件會被限制在合理範圍', () => {
    expect(cleanLock({lines: 999, bombs: -5, tspin: 'x' as 'full'})).toEqual({lines: 4, bombs: 0, tspin: 'none'})
  })
})

describe('戰鬥', () => {
  it('倒數結束前不攻擊也不收事件', () => {
    const b = new Battle(createBattle('x', 1, {boss: 'skeleton'}, [{id: 1, name: 'a'}]))
    b.receive(1, {seq: 1, ack: 0, ...lock(4)} as never)
    expect(b.s.enemy.hp).toBe(b.s.enemy.maxHp)
  })
  it('依 CD 出手並送出垃圾行，預警時才鎖定目標', () => {
    const {b} = start(1)
    expect(b.s.enemy.targets).toBeNull()
    b.tick(b.s.enemy.timer - b.move.windup)
    expect(b.s.enemy.targets).toEqual([1])
    b.tick(b.s.enemy.timer)
    expect(b.fighter(1)!.outbox).toMatchObject([{id: 1, k: 'garbage'}])
    expect(b.s.enemy.timer).toBe(b.s.enemy.total)
  })
  it('重複的事件只算一次', () => {
    const {b} = start(1)
    const ev = {seq: 1, ack: 0, ...lock(4)} as never
    b.receive(1, ev)
    b.receive(1, ev)
    expect(b.fighter(1)!.stats.damage).toBe(800)
  })
  it('HP 過門檻進入狂暴，CD 變短；打倒即獲勝', () => {
    const {b, send} = start(1)
    const cd = b.s.enemy.total
    while (b.s.enemy.phase === 0) send(1, lock(4))
    expect(b.s.enemy.total).toBeLessThan(cd)
    while (b.s.result === 'none') send(1, lock(4))
    expect(b.s.result).toBe('won')
    expect(b.fighter(1)!.stats.damage).toBe(b.s.enemy.maxHp)
  })
  it('單人堆滿即失敗', () => {
    const {b, send} = start(1)
    send(1, {e: 'topout'})
    expect(b.s.result).toBe('lost')
  })
  it('狀態轉成 JSON 再接手，後續結果完全相同', () => {
    const {b} = start(3, 'wisp')
    const c = new Battle(JSON.parse(JSON.stringify(b.s)))
    for (let i = 0; i < 400; i++) b.tick(100), c.tick(100)
    expect(c.s).toEqual(b.s)
  })
})
