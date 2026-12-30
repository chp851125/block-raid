import {describe, expect, it} from 'vitest'
import {FEAT} from '../src/config/balance'
import {describeMove} from '../src/core/describe'
import {bossOf} from '../src/data/bosses'
import {fight, lock} from './helpers'

/** 讓 BOSS 立刻用某一招 */
const cast = (n: number, boss: string, move: string) => {
  const x = fight(n, {boss, tier: 3, mul: {hp: 100}})
  x.b.nextMove(move)
  return x
}
const land = (x: ReturnType<typeof cast>) => x.b.tick(x.b.s.enemy.timer)

describe('進階招式', () => {
  it('結界：傷害大減，消滿行數就破，打破的那一下算全額', () => {
    const x = cast(1, 'warden', 'gate')
    land(x)
    expect([x.b.warded, x.b.s.enemy.ward]).toEqual([true, 5])
    x.send(1, lock(4))
    expect(x.b.fighter(1)!.stats.damage).toBe(800 * FEAT.wardPower)
    x.send(1, lock(0))
    x.send(1, lock(1))
    expect(x.b.warded).toBe(false)
    expect(x.b.fighter(1)!.stats.damage).toBe(800 * FEAT.wardPower + 100)
    expect(x.b.s.notices.some(n => n.n === 'shatter')).toBe(true)
  })
  it('結界放著不管，時間到也會消失', () => {
    const x = cast(1, 'warden', 'gate')
    land(x)
    x.b.s.time += FEAT.wardMs
    expect(x.b.warded).toBe(false)
  })
  it('蓄力：預警中消滿行數就打斷，沒打斷就照打；炸彈也算', () => {
    const x = cast(1, 'warden', 'ram')
    x.send(1, lock(3))
    expect(x.b.s.enemy.move).toBe('ram')
    x.b.tick(x.b.s.enemy.timer - x.b.move.windup)
    expect(x.b.s.enemy.breaks).toBe(3)
    x.send(1, lock(1))
    x.send(1, lock(0, {bombs: 2}))
    expect(x.b.s.enemy.move).not.toBe('ram')
    expect(x.b.fighter(1)!.stats.garbage).toBe(0)
    expect(x.b.s.notices.at(-2)).toMatchObject({n: 'broke', move: '破城衝撞'})
    const y = cast(1, 'warden', 'ram')
    land(y)
    expect(y.b.fighter(1)!.stats.garbage).toBeGreaterThan(0)
  })
  it('反刺：只消 1 行才會多收垃圾', () => {
    const x = cast(1, 'queen', 'hedge')
    land(x)
    x.send(1, lock(2))
    x.send(1, lock(1, {tspin: 'full'}))
    x.send(1, lock(0, {bombs: 1}))
    expect(x.b.fighter(1)!.stats.garbage).toBe(0)
    x.send(1, lock(1))
    expect(x.b.fighter(1)!.stats.garbage).toBe(1)
  })
  it('狂亂縮短出手間隔；回春補血但不超過上限', () => {
    const x = cast(1, 'king', 'spear')
    const cd = x.b.s.enemy.total
    x.b.s.enemy.frenzyUntil = 1e9
    x.b.nextMove('spear')
    expect(x.b.s.enemy.total).toBeCloseTo(cd * FEAT.frenzyCd)
    const y = cast(1, 'queen', 'wither')
    y.b.s.enemy.hp = Math.round(y.b.s.enemy.maxHp * 0.98)
    land(y)
    expect(y.b.s.enemy.hp).toBe(y.b.s.enemy.maxHp)
  })
  it('人越多，結界與打斷要的行數越多；說明文字跟著變', () => {
    const [a, b] = [1, 6].map(n => cast(n, 'warden', 'ram').b)
    expect(b.linesFor(3)).toBeGreaterThan(a.linesFor(3))
    expect(describeMove(a, bossOf('warden').moves.ram)).toContain('消 3 行可打斷')
  })
  it('對自己施展的招式不會用掉護盾；連戰換人時身上的效果清空', () => {
    const x = fight(1, {boss: 'warden', then: ['king'], tier: 1})
    x.b.s.shields.push(1e9)
    x.b.nextMove('gate')
    x.b.tick(x.b.s.enemy.timer)
    expect(x.b.s.shields).toHaveLength(1)
    x.b.s.enemy.hp = 0
    x.b.tick(10)
    expect([x.b.s.enemy.boss, x.b.warded]).toEqual(['king', false])
  })
})
