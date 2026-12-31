import {describe, expect, it} from 'vitest'
import {FEAT} from '../src/config/balance'
import {DEFAULT_TEMPO} from '../src/config/feel'
import {HIDDEN, ROWS} from '../src/core/board'
import {describeMove} from '../src/core/describe'
import {Engine} from '../src/core/engine'
import {foeOf, OMEN} from '../src/core/foe'
import {BOMB, GARBAGE, makeRow} from '../src/core/garbage'
import {specOf} from '../src/core/modes'
import {movesOf, patternOf} from '../src/core/pattern'
import {S, Z} from '../src/core/pieces'
import {exploits} from '../src/core/stance'
import {BOSSES} from '../src/data/bosses'
import {OMENS, type OmenId} from '../src/data/omens'
import {CHAPTERS, CHAPTER_START} from '../src/data/stages'
import {BattleClient} from '../src/game/battleClient'
import {fight, lock} from './helpers'

/** 讓敵人對 n 個人用一招並打中 */
const hit = (n: number, boss: string, move: string) => {
  const x = fight(n, {boss, tier: 3, mul: {hp: 100}})
  x.b.nextMove(move)
  x.b.tick(x.b.s.enemy.timer)
  return x
}

describe('新招式', () => {
  it('落石：指定不同欄位，盤面頂端各多一格；炸彈正上方與快滿的欄不落', () => {
    const {b} = hit(1, 'warden', 'quake')
    const c = b.fighter(1)!.outbox.find(c => c.k === 'rocks')!
    expect(new Set((c as {cols: number[]}).cols).size).toBe(4)
    const e = new Engine(1)
    e.grid[ROWS - 1] = makeRow({at: 2})
    for (let y = HIDDEN; y < ROWS - 1; y++) e.grid[y][5] = GARBAGE
    e.rocks([0, 2, 5])
    expect([e.grid[ROWS - 2][0], e.grid[ROWS - 2][2], e.grid[HIDDEN - 1][5]]).toEqual([GARBAGE, 0, 0])
    expect(e.grid[ROWS - 1][2]).toBe(BOMB)
  })
  it('詛咒：時限內消滿就解開，沒消滿收垃圾；倒地就消失', () => {
    const ok = hit(1, 'executioner', 'reprieve')
    ok.send(1, lock(4))
    expect(ok.b.fighter(1)!.curse).toBeNull()
    expect(ok.b.s.notices.some(n => n.n === 'lifted')).toBe(true)
    const bad = hit(1, 'executioner', 'reprieve')
    const {rows, until} = bad.b.fighter(1)!.curse!
    bad.b.s.enemy.frozenUntil = 1e9
    bad.send(1, lock(1))
    expect(bad.b.fighter(1)!.curse!.left).toBe(3)
    bad.b.tick(until - bad.b.s.time)
    expect([bad.b.fighter(1)!.curse, bad.b.fighter(1)!.stats.garbage]).toEqual([null, rows])
    const down = hit(2, 'executioner', 'reprieve')
    down.send(1, {e: 'topout'})
    expect(down.b.fighter(1)!.curse).toBeNull()
  })
  it('架式：打中弱點加五成，其他減半；各種弱點的判定', () => {
    const {b, send} = hit(1, 'king', 'law')
    send(1, lock(4))
    expect(b.fighter(1)!.stats.damage).toBe(800 * FEAT.stanceHit)
    send(1, lock(0))
    send(1, lock(1))
    expect(b.fighter(1)!.stats.damage).toBe(800 * FEAT.stanceHit + 100 * FEAT.stanceMiss)
    b.s.time += 60_000
    expect(b.stance).toBeNull()
    const r = {lines: 1, bombs: 0, tspin: 'none'} as const
    expect([exploits('big', r, 0), exploits('big', {...r, tspin: 'full'}, 0), exploits('combo', r, 0), exploits('combo', r, 1), exploits('bomb', r, 5), exploits('bomb', {...r, bombs: 1}, 0)]).toEqual([false, true, false, true, false, true])
  })
  it('塞牌換成 S 或 Z；迷霧、重壓在玩家端生效，時間到恢復', () => {
    const x = hit(1, 'queen', 'pollen')
    const c = new BattleClient(1, () => {})
    c.sync(structuredClone(x.b.s))
    expect([S, Z]).toContain(c.engine!.preview[0])
    expect(c.hazy).toBe(true)
    const y = hit(1, 'bellringer', 'tremor')
    const d = new BattleClient(1, () => {})
    d.sync(structuredClone(y.b.s))
    d.update(10)
    expect(d.engine!.tempo.gravity).toBe(DEFAULT_TEMPO.gravity / FEAT.weight)
    y.b.s.time += 20_000
    d.sync(structuredClone(y.b.s))
    d.update(10)
    expect(d.engine!.tempo.gravity).toBe(DEFAULT_TEMPO.gravity)
  })
  it('鎮魂香解除並免疫迷霧、重壓、塞牌', () => {
    const {b, send} = fight(1, {boss: 'queen', tier: 3})
    const f = b.fighter(1)!
    f.items = ['incense']
    f.hazeUntil = f.weightUntil = 1e9
    send(1, {e: 'item', slot: 0})
    expect(Math.max(f.hazeUntil, f.weightUntil)).toBeLessThan(0)
    b.nextMove('pollen')
    b.s.enemy.timer = 10
    b.tick(20)
    expect(f.hazeUntil).toBeLessThan(0)
    expect(f.outbox.some(c => c.k === 'force')).toBe(false)
  })
})

describe('章節異象', () => {
  it('第 2 章起每章一種，這一章的每隻敵人都會用', () => {
    expect(CHAPTERS.map(c => c.omen).filter(Boolean).sort()).toEqual(Object.keys(OMENS).sort())
    expect(CHAPTERS[0].omen).toBeUndefined()
    CHAPTERS.forEach((ch, k) => expect(specOf({mode: 'stage', stage: CHAPTER_START[k]}, 1, 0).omen).toBe(ch.omen))
    for (const {id} of BOSSES) for (const omen of Object.keys(OMENS) as OmenId[]) {
      const def = foeOf(id, omen)
      def.phases.forEach((_, i) => {
        const p = patternOf(def, i, 1)
        expect(p.type === 'random' ? Object.keys(p.weights) : p.moves).toContain(OMEN)
      })
      expect(foeOf(id, null).moves).not.toHaveProperty([OMEN])
    }
  })
  it('每一招都有說明，不會漏寫', () => {
    for (const {id} of BOSSES) for (const omen of Object.keys(OMENS) as OmenId[]) {
      const {b} = fight(1, {boss: id, tier: 3, omen})
      for (const [, m] of movesOf(b.def, 3)) {
        const known = m.effects.some(e => e.type === 'mark')
        expect(describeMove(b, m).includes('永久陣亡點名')).toBe(known)
      }
    }
  })
})
