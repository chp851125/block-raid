import {describe, expect, it} from 'vitest'
import {assignTitles, results} from '../src/core/results'
import {TITLES} from '../src/data/titles'
import {fight, lock} from './helpers'

describe('結算', () => {
  it('稱號約 30 個、名稱不重複，且每人至少有一個可拿', () => {
    expect(TITLES.length).toBeGreaterThanOrEqual(30)
    expect(new Set(TITLES.map(t => t.name)).size).toBe(TITLES.length)
  })
  it('任何人數、任何種子，同場稱號都不重複', () => {
    for (let n = 1; n <= 6; n++) for (let seed = 0; seed < 40; seed++) {
      const {b} = fight(n)
      b.s.seed = seed
      b.s.result = seed % 2 ? 'won' : 'lost'
      for (const f of b.s.fighters) f.skill = false
      const t = assignTitles(b.s)
      expect(t.size).toBe(n)
      expect(new Set(t.values()).size).toBe(n)
    }
  })
  it('依表現給稱號', () => {
    const {b, send} = fight(4, {boss: 'king'})
    send(4, {e: 'topout'})
    for (let i = 0; i < 5; i++) send(1, lock(4))
    send(2, lock(1))
    send(2, lock(2, {tspin: 'full'}))
    send(2, lock(2, {tspin: 'full'}))
    send(3, lock(1))
    const name = (id: number) => assignTitles(b.s).get(id)!.name
    expect(name(1)).toBe('職業抬棺人')
    expect(name(2)).toBe('旋轉門管理員')
    expect(name(4)).toBe('地板鑑賞家')
  })
  it('占比加總剛好 100，並標示一位 MVP；救援也算貢獻', () => {
    const {b} = fight(3, {boss: 'king'})
    const [x, y, z] = b.s.fighters.map(f => f.stats)
    Object.assign(x, {damage: 1000})
    Object.assign(y, {damage: 1000, rescue: 20})
    Object.assign(z, {damage: 1000})
    const r = results(b.s)
    expect(r.reduce((n, v) => n + v.share, 0)).toBe(100)
    expect(r.filter(v => v.mvp).map(v => v.fighter.id)).toEqual([2])
  })
  it('沒人有貢獻時不硬選 MVP', () => {
    const r = results(fight(2).b.s)
    expect(r.map(v => [v.share, v.mvp])).toEqual([[0, false], [0, false]])
  })
})
