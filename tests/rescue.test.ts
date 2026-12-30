import {describe, expect, it} from 'vitest'
import {DIFFICULTIES} from '../src/config/balance'
import {contribute, dequeue, enqueue, newRescue, rescueNeed} from '../src/core/rescue'
import {fight, lock} from './helpers'

const topout = {e: 'topout'} as const
/** BOSS 血量調到打不死，專心測救援 */
const tough = {boss: 'skeleton', mul: {hp: 1000}}

describe('救援模組', () => {
  it('需求是 10 ×（參戰人數 − 1）', () => {
    expect([1, 2, 3, 4, 5, 6].map(n => rescueNeed(n))).toEqual([0, 10, 20, 30, 40, 50])
  })
  it('沒人倒地時不累積；達標後歸零並換下一位', () => {
    const r = newRescue()
    contribute(r, 8, 10)
    expect(r.progress).toBe(0)
    enqueue(r, 5)
    enqueue(r, 3)
    enqueue(r, 5)
    expect(contribute(r, 9, 10)).toBeNull()
    expect(contribute(r, 4, 10)).toBe(5)
    expect(r).toEqual({queue: [3], progress: 0})
  })
  it('正在救的人離開時進度歸零，排後面的離開不影響', () => {
    const r = {queue: [1, 2, 3], progress: 7}
    dequeue(r, 2)
    expect(r).toEqual({queue: [1, 3], progress: 7})
    dequeue(r, 1)
    expect(r).toEqual({queue: [3], progress: 0})
  })
})

describe('戰鬥中的救援', () => {
  it('所有存活者的消行都貢獻，同時照常造成傷害', () => {
    const {b, send} = fight(3, tough)
    send(1, topout)
    for (let i = 0; i < 2; i++) send(2, lock(4)), send(3, lock(4))
    expect(b.s.rescue.progress).toBe(16)
    const hp = b.s.enemy.hp
    send(2, lock(4))
    expect(b.s.enemy.hp).toBeLessThan(hp)
    expect(b.fighter(1)!.status).toBe('alive')
    expect(b.fighter(2)!.stats.rescue).toBe(12)
    expect(b.s.rescue).toEqual({queue: [], progress: 0})
  })
  it('只計實際行數：T-Spin 與 Combo 不另加，炸掉的行算數', () => {
    const {b, send} = fight(4, tough)
    send(1, topout)
    send(2, lock(2, {tspin: 'full'}))
    send(2, lock(1))
    send(2, lock(0, {bombs: 3}))
    expect(b.s.rescue.progress).toBe(6)
  })
  it('復活清底部 6 行並保護 3 秒，期間不會被攻擊', () => {
    const {b, send} = fight(2, tough)
    send(1, topout)
    for (let i = 0; i < 3; i++) send(2, lock(4))
    const f = b.fighter(1)!
    expect(f.outbox).toMatchObject([{k: 'revive', rows: 6}])
    expect(f.guardUntil - b.s.time).toBe(3000)
    expect(b.eligible()).toEqual([2])
    b.tick(3001)
    expect(b.eligible()).toEqual([1, 2])
  })
  it('多人倒地依先後一次救一位', () => {
    const {b, send} = fight(4, tough)
    send(3, topout)
    send(1, topout)
    for (let i = 0; i < 8; i++) send(2, lock(4))
    expect(b.fighter(3)!.status).toBe('alive')
    expect(b.fighter(1)!.status).toBe('down')
    expect(b.s.rescue).toEqual({queue: [1], progress: 0})
  })
  it('倒地者不是任何攻擊的目標', () => {
    const {b, send} = fight(3, {boss: 'gravedigger', mul: {hp: 1000}})
    send(2, topout)
    const before = b.fighter(2)!.cmdId
    for (let i = 0; i < 1200; i++) b.tick(100)
    expect(b.fighter(2)!.cmdId).toBe(before)
    expect(b.fighter(2)!.status).toBe('down')
  })
  it('倒地後回報的消行無效', () => {
    const {b, send} = fight(2, tough)
    send(1, topout)
    send(1, lock(4))
    expect(b.s.rescue.progress).toBe(0)
    expect(b.fighter(1)!.stats.damage).toBe(0)
  })
  it('有人離開時重算需求，已達標就立刻救起', () => {
    const {b, send} = fight(3, tough)
    send(1, topout)
    for (let i = 0; i < 3; i++) send(2, lock(4))
    expect(b.fighter(1)!.status).toBe('down')
    b.leave(3)
    expect(b.need).toBe(10)
    expect(b.fighter(1)!.status).toBe('alive')
  })
  it('全員倒地即失敗；最後一位存活者離開也算失敗', () => {
    const a = fight(2, tough)
    a.send(1, topout)
    expect(a.b.s.result).toBe('none')
    a.send(2, topout)
    expect(a.b.s.result).toBe('lost')
    const c = fight(3, tough)
    c.send(1, topout)
    c.send(2, topout)
    c.b.leave(3)
    expect(c.b.s.result).toBe('lost')
  })
})

describe('永久陣亡點名', () => {
  const marked = (n = 2, difficulty: keyof typeof DIFFICULTIES = 'normal') => {
    const x = fight(n, {boss: 'gravedigger', difficulty, mul: {hp: 1000}})
    for (let i = 0; i < 2000 && !x.b.s.fighters.some(f => f.mark); i++) x.b.tick(50)
    return {...x, who: x.b.s.fighters.find(f => f.mark)!}
  }
  it('行數與時限依難度', () => {
    expect(marked(1, 'easy').who.mark!.left).toBe(4)
    expect(marked(1, 'nightmare').who.mark!.left).toBe(10)
  })
  it('時限內自己消夠行就解除，隊友消行沒有幫助', () => {
    const {send, who} = marked()
    send(who.id === 1 ? 2 : 1, lock(4))
    expect(who.mark!.left).toBe(6)
    send(who.id, lock(4))
    send(who.id, lock(2))
    expect(who.mark).toBeNull()
    expect(who.stats.escapes).toBe(1)
  })
  it('逾時永久陣亡：不進救援排隊，隊友消再多行也救不回', () => {
    const {b, send, who} = marked()
    b.tick(DIFFICULTIES.normal.markMs + 1)
    expect(who.status).toBe('dead')
    expect(b.s.rescue.queue).toEqual([])
    const mate = who.id === 1 ? 2 : 1
    if (b.fighter(mate)!.mark) b.fighter(mate)!.mark = null
    for (let i = 0; i < 10; i++) send(mate, lock(4))
    expect(who.status).toBe('dead')
  })
  it('永久陣亡加倒地使全員無法行動即失敗；單人被打中直接失敗', () => {
    const {b, send, who} = marked()
    b.tick(DIFFICULTIES.normal.markMs + 1)
    send(who.id === 1 ? 2 : 1, topout)
    expect(b.s.result).toBe('lost')
    const solo = marked(1)
    solo.b.tick(DIFFICULTIES.normal.markMs + 1)
    expect(solo.b.s.result).toBe('lost')
  })
  it('倒地時點名失效', () => {
    const {b, send, who} = marked()
    send(who.id, topout)
    b.tick(DIFFICULTIES.normal.markMs + 1)
    expect(who.status).toBe('down')
  })
})
