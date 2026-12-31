import {describe, expect, it} from 'vitest'
import {DIFFICULTIES, FEAT, type Difficulty} from '../src/config/balance'
import {foeOf} from '../src/core/foe'
import {specOf} from '../src/core/modes'
import {movesOf, patternOf} from '../src/core/pattern'
import {LORDS, MINIONS} from '../src/data/bosses'
import {fight, lock} from './helpers'

const at = (boss: string, difficulty: Difficulty) => fight(1, specOf({mode: 'challenge', boss, difficulty}, 1, 0)).b

describe('難度差在招式', () => {
  it.each(LORDS)('$name 每個難度會的招式都不一樣，困難與惡夢各一招專屬', b => {
    const count = (Object.keys(DIFFICULTIES) as Difficulty[]).map(d => movesOf(at(b.id, d).def, DIFFICULTIES[d].tier).length)
    expect(count).toEqual([...new Set(count)].sort((x, y) => x - y))
    for (const n of [4, 5]) expect(Object.values(b.moves).filter(m => m.tier === n)).toHaveLength(1)
  })
  it.each(LORDS)('$name 專屬招排在前面，換階段與最後階段一定會放', b => {
    const hard = foeOf(b.id, null, 'hard')
    const mad = foeOf(b.id, null, 'nightmare')
    expect(hard.moves[hard.phases[1].enter!].tier).toBe(4)
    expect(hard.phases).toHaveLength(b.phases.length)
    expect(mad.phases).toHaveLength(b.phases.length + 1)
    expect(mad.phases.at(-1)).toMatchObject({at: FEAT.lastAt, name: '不死不休'})
    expect(mad.moves[mad.phases.at(-1)!.enter!].tier).toBe(5)
    const p = patternOf(mad, 0, 5)
    if (p.type === 'sequence') expect(p.moves.map(m => mad.moves[m].tier ?? 0).filter(Boolean).slice(0, 2)).toEqual([5, 4])
  })
  it('普通與關卡不受影響；小怪沒有專屬招也能跑', () => {
    expect(foeOf('king', null).phases).toBe(LORDS.find(b => b.id === 'king')!.phases)
    for (const m of MINIONS) expect(foeOf(m.id, null, 'nightmare').phases.at(-1)!.at).toBe(FEAT.lastAt)
  })
  it('惡夢打到兩成血，立刻進入最後階段', () => {
    const {b, send} = fight(1, specOf({mode: 'challenge', boss: 'king', difficulty: 'nightmare'}, 1, 0))
    b.s.enemy.hp = Math.ceil(b.s.enemy.maxHp * FEAT.lastAt) + 1
    send(1, lock(4))
    expect(b.s.notices.some(n => n.n === 'phase' && n.name === '不死不休')).toBe(true)
    expect(b.move.name).toBe('亡國之日')
  })
})
