import {PACE} from '../src/config/balance'
import {describe, expect, it} from 'vitest'
import {addThreat, clearThreat, decay, focus, newAggro, resetAggro} from '../src/core/aggro'
import {pickTargets} from '../src/core/targeting'
import {hpMultiplier, HP_MULT, rescale} from '../src/core/scaling'
import {bossOf, LORDS} from '../src/data/bosses'
import {fight, lock} from './helpers'

describe('仇恨', () => {
  it('BOSS 單人普通血量最高兩萬', () => {
    expect(Math.max(...LORDS.map(l => Math.round(l.hp * PACE.hp)))).toBe(20_000)
  })
  it('超過原目標 110% 才切換，剛好 110% 不換', () => {
    const a = newAggro()
    addThreat(a, 1, 1000)
    expect(focus(a, [1, 2])).toBe(1)
    addThreat(a, 2, 1100)
    expect(focus(a, [1, 2])).toBe(1)
    addThreat(a, 2, 1)
    expect(focus(a, [1, 2])).toBe(2)
  })
  it('原目標不能被攻擊時，改打仇恨最高的可攻擊者', () => {
    const a = newAggro()
    addThreat(a, 1, 1000)
    addThreat(a, 2, 100)
    addThreat(a, 3, 200)
    focus(a, [1, 2, 3])
    expect(focus(a, [2, 3])).toBe(3)
  })
  it('依時間衰減，相對高低不變', () => {
    const a = newAggro()
    addThreat(a, 1, 1000)
    decay(a, 2000, 0.1)
    expect(a.threat[1]).toBeCloseTo(810)
  })
  it('重置後全部歸零；清除單人只影響那個人', () => {
    const a = newAggro()
    addThreat(a, 1, 10)
    addThreat(a, 2, 5)
    focus(a, [1, 2])
    clearThreat(a, 1)
    expect(a).toEqual({threat: {2: 5}, target: null})
    resetAggro(a)
    expect(focus(a, [1, 2])).toBeNull()
  })
})

describe('目標規則', () => {
  const all = [1, 2, 3, 4, 5, 6]
  it('隨機多目標不重複、不超過可攻擊人數', () => {
    for (let s = 0; s < 50; s++) {
      const t = pickTargets({type: 'random', count: 3}, all, 6, null, {s})
      expect(new Set(t).size).toBe(3)
    }
    expect(pickTargets({type: 'random', count: 3}, [4], 6, null, {s: 1})).toEqual([4])
  })
  it('目標數可隨人數增加，但不是等比例', () => {
    const rule = {type: 'random', count: 1, perPlayer: 0.4} as const
    expect(pickTargets(rule, [1], 1, null, {s: 1})).toHaveLength(1)
    expect(pickTargets(rule, all, 6, null, {s: 1})).toHaveLength(2)
  })
  it('全體打所有可攻擊的人；沒人可打就落空', () => {
    expect(pickTargets({type: 'all'}, [2, 5], 6, null, {s: 1})).toEqual([2, 5])
    expect(pickTargets({type: 'aggro'}, [], 6, 1, {s: 1})).toEqual([])
  })
  it('戰鬥中仇恨招式打傷害最高的人，離開後清掉仇恨', () => {
    const {b, send} = fight(3, {boss: 'gravedigger', mul: {hp: 1000}})
    send(3, lock(4))
    send(2, lock(1))
    while (!b.s.enemy.targets) b.tick(50)
    expect(b.s.enemy.targets).toEqual([3])
    b.leave(3)
    expect(b.s.aggro.threat).not.toHaveProperty('3')
    expect(b.s.enemy.targets).toEqual([])
    b.tick(50)
    expect(b.s.aggro.target).toBe(2)
  })
})

describe('HP 倍率', () => {
  it('依 1–6 人的表，BOSS 可覆寫', () => {
    expect([1, 2, 3, 4, 5, 6].map(n => hpMultiplier(n))).toEqual([1, 1.45, 1.8, 2.1, 2.35, 2.55])
    expect(hpMultiplier(2, [1, 9])).toBe(9)
    expect(hpMultiplier(6, [1, 9])).toBe(9)
  })
  it('人越多出手越快，但遠低於人數比例', () => {
    const cd = Array.from({length: 6}, (_, i) => {
      const {b} = fight(i + 1)
      b.nextMove()
      return b.s.enemy.total
    })
    expect(cd).toEqual([...cd].sort((a, b) => b - a))
    expect(cd[0] / cd[5]).toBeLessThan(2.5)
  })
  it('開戰依人數設定 HP', () => {
    for (let n = 1; n <= 6; n++) expect(fight(n).b.s.enemy.maxHp).toBe(Math.round(bossOf('skeleton').hp * PACE.hp * HP_MULT[n - 1]))
  })
  it('有人離開時依剩餘比例換算', () => {
    const e = {hp: 1050, maxHp: 2100}
    rescale(e, 4, 1)
    expect(e).toEqual({hp: 500, maxHp: 1000})
    const {b, send} = fight(3)
    send(1, lock(4))
    const ratio = b.s.enemy.hp / b.s.enemy.maxHp
    b.leave(2)
    expect(b.s.enemy.maxHp).toBe(Math.round(bossOf('skeleton').hp * PACE.hp * 1.45))
    expect(b.s.enemy.hp / b.s.enemy.maxHp).toBeCloseTo(ratio, 3)
    b.leave(99)
    expect(b.s.enemy.maxHp).toBe(Math.round(bossOf('skeleton').hp * PACE.hp * 1.45))
  })
  it('垃圾行數不隨人數改變', () => {
    expect(fight(6).b.rowsOf(3)).toBe(fight(1).b.rowsOf(3))
  })
})
