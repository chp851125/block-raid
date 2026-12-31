import {describe, expect, it, vi} from 'vitest'
import {ROWS} from '../src/core/board'
import {Engine} from '../src/core/engine'
import {BOMB, GARBAGE} from '../src/core/garbage'
import {I} from '../src/core/pieces'
import {CHARACTERS} from '../src/data/characters'
import {Room} from '../src/game/room'
import {fight, lock} from './helpers'
import {Party} from './rooms'

const cast = (target: number | null = null) => ({e: 'skill' as const, target})
/** 讓 BOSS 立刻出手；targets 不給就照規則選 */
const strikeNow = (b: ReturnType<typeof fight>['b'], targets: number[] | null = null) => {
  b.s.enemy.targets = targets
  b.s.enemy.timer = 1
  b.tick(10)
}

describe('角色技能', () => {
  it('八個角色八種技能，一局只能用一次', () => {
    expect(new Set(CHARACTERS.map(c => c.skill.id)).size).toBe(8)
    const {b, send} = fight(1, {boss: 'skeleton'}, ['sweeper'])
    send(1, cast())
    send(1, cast())
    expect(b.fighter(1)!.cmdId).toBe(1)
    expect(b.fighter(1)!.skill).toBe(false)
  })
  it('倒地時不能放技能', () => {
    const {b, send} = fight(2, {boss: 'skeleton'}, ['berserker', 'sweeper'])
    send(1, {e: 'topout'})
    send(1, cast())
    expect(b.fighter(1)!.skill).toBe(true)
  })
  it('狂戰：10 秒內傷害加倍，之後恢復', () => {
    const {b, send} = fight(1, {boss: 'king'}, ['berserker'])
    send(1, cast())
    send(1, lock(2))
    expect(b.fighter(1)!.stats.damage).toBe(600)
    b.s.time += 10_001
    send(1, lock(0))
    send(1, lock(2))
    expect(b.fighter(1)!.stats.damage).toBe(900)
  })
  it('護盾替全隊擋下一整次攻擊；兩個護盾依序各擋一次', () => {
    const {b, send} = fight(3, {boss: 'bellringer'}, ['knight', 'knight', 'mage'])
    send(1, cast())
    send(2, cast())
    const hit = () => b.s.fighters.reduce((n, f) => n + f.stats.garbage, 0)
    strikeNow(b)
    expect([hit(), b.s.shields.length]).toEqual([0, 1])
    strikeNow(b)
    expect([hit(), b.s.shields.length]).toEqual([0, 0])
    strikeNow(b)
    expect(hit()).toBe(3 * b.rowsOf(1))
  })
  it('護盾擋得住永久陣亡點名，15 秒後失效', () => {
    const {b, send} = fight(2, {boss: 'executioner'}, ['knight', 'knight'])
    send(1, cast())
    b.nextMove('guillotine')
    strikeNow(b, [2])
    expect(b.fighter(2)!.mark).toBeNull()
    send(2, cast())
    b.s.time += 15_001
    b.nextMove('guillotine')
    strikeNow(b, [2])
    expect(b.fighter(2)!.mark).not.toBeNull()
  })
  it('支援：給指定隊友；指定的人倒地就換站著的；單人清自己 2 行', () => {
    const three = fight(3, {boss: 'skeleton'}, ['cleric', 'mage', 'mage'])
    three.send(1, cast(3))
    expect(three.b.fighter(3)!.outbox).toMatchObject([{k: 'sweep', rows: 3}])
    const down = fight(3, {boss: 'skeleton'}, ['cleric', 'mage', 'mage'])
    down.send(3, {e: 'topout'})
    down.send(1, cast(3))
    expect(down.b.fighter(3)!.status).toBe('down')
    expect(down.b.fighter(2)!.outbox).toMatchObject([{k: 'sweep', rows: 3}])
    const solo = fight(1, {boss: 'skeleton'}, ['cleric'])
    solo.send(1, cast())
    expect(solo.b.fighter(1)!.outbox).toMatchObject([{k: 'sweep', rows: 2}])
  })
  it('凍結：攻擊倒數停 6 秒，兩個人放會接續', () => {
    const {b, send} = fight(2, {boss: 'skeleton'}, ['mage', 'mage'])
    send(1, cast())
    send(2, cast())
    const left = b.s.enemy.timer
    for (let i = 0; i < 119; i++) b.tick(100)
    expect(b.s.enemy.timer).toBe(left)
    for (let i = 0; i < 5; i++) b.tick(100)
    expect(b.s.enemy.timer).toBeLessThan(left)
  })
  it('遁影：仇恨歸零、單體選不到，全體躲不掉', () => {
    const {b, send} = fight(2, {boss: 'dragon'}, ['assassin', 'mage'])
    send(1, lock(4))
    send(1, cast())
    expect(b.s.aggro.threat[1] ?? 0).toBe(0)
    expect(b.eligible()).toEqual([2])
    b.nextMove('breath')
    strikeNow(b)
    expect(b.fighter(1)!.stats.garbage).toBeGreaterThan(0)
  })
  it('單人遁影讓下一次單體攻擊落空', () => {
    const {b, send} = fight(1, {boss: 'gargoyle'}, ['assassin'])
    send(1, cast())
    strikeNow(b, [1])
    expect(b.fighter(1)!.stats.garbage).toBe(0)
  })
  it('換牌與埋雷作用在自己的盤面', () => {
    const e = new Engine(5)
    e.forceNext(3, I)
    expect(e.mark().bag.queue.slice(0, 3)).toEqual([I, I, I])
    for (let y = ROWS - 6; y < ROWS; y++) e.grid[y] = e.grid[y].map((_, x) => (x === 2 ? 0 : GARBAGE))
    e.mine(4)
    expect(e.grid.filter(r => r.includes(BOMB))).toHaveLength(4)
    expect(e.grid[ROWS - 5].includes(BOMB)).toBe(false)
  })
  it('技能清掉的行不算傷害、救援、自救', () => {
    const e = new Engine(5)
    let locks = 0
    e.onLock = () => locks++
    e.grid[ROWS - 1].fill(GARBAGE)
    e.sweep(2)
    expect(locks).toBe(0)
    expect(e.grid[ROWS - 1].every(v => v === 0)).toBe(true)
  })
})

describe('技能次數與房間', () => {
  it('爬塔整趟只能用一次，新的一趟才恢復', () => {
    const r = Room.solo('我', {onChange() {}, onClosed() {}})
    const end = (won: boolean) => {
      r.battle!.s.time = 0
      if (won) r.battle!.s.enemy.hp = 0
      else r.battle!.s.fighters[0].status = 'dead'
      for (let i = 0; i < 40; i++) r.update(100)
    }
    r.act({a: 'select', choice: {mode: 'tower'}})
    r.act({a: 'start'})
    for (let i = 0; i < 35; i++) r.update(100)
    r.client.useSkill()
    expect(r.battle!.s.fighters[0].skill).toBe(false)
    end(true)
    r.act({a: 'next'})
    expect([r.state.run.floor, r.battle!.s.fighters[0].skill]).toEqual([2, false])
    end(false)
    r.act({a: 'next'})
    expect([r.state.run.floor, r.battle!.s.fighters[0].skill]).toEqual([1, true])
  })
})

describe('連線中的技能', () => {
  it('非房主的支援會清掉隊友盤面底部，換房主也不會重複或遺失', async () => {
    vi.useFakeTimers()
    const p = await Party.of(3)
    p.rooms[2].act({a: 'char', char: 'cleric'})
    await p.run(300)
    expect(p.rooms[0].state.members.map(m => m.char)[2]).toBe('cleric')
    await p.fight()
    const [host, mate, cleric] = p.rooms
    for (let y = ROWS - 5; y < ROWS; y++) mate.client.engine!.grid[y] = Array.from({length: 10}, (_, x) => (x === 0 ? 0 : GARBAGE))
    cleric.client.want = mate.me
    expect(cleric.client.aid).toBe(mate.me)
    cleric.client.useSkill()
    host.leave()
    p.closed.set(host, 'left')
    await p.run(5000)
    const rows = mate.client.engine!.grid.filter(r => r.includes(GARBAGE))
    expect(rows.length - mate.battle!.fighter(mate.me)!.stats.garbage).toBeLessThanOrEqual(2)
    expect(mate.battle!.fighter(cleric.me)!.skill).toBe(false)
    vi.useRealTimers()
  })
})
