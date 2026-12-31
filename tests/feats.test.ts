import {describe, expect, it, vi} from 'vitest'
import {award, cleanFeats, newFeats} from '../src/core/feats'
import {newProgress, type Choice} from '../src/core/modes'
import {newPurse} from '../src/core/shop'
import {escapeKey, newSpeedRecord} from '../src/core/speed'
import {ACHIEVEMENTS, achievementOf} from '../src/data/achievements'
import {LORDS} from '../src/data/bosses'
import {ESCAPES} from '../src/data/speed'
import {STAGES} from '../src/data/stages'
import {Room} from '../src/game/room'
import {cleanSave, newProfile} from '../src/game/save'
import {defaultSettings} from '../src/game/settings'
import {Party} from './rooms'

const coins = (ids: string[]) => ids.reduce((n, id) => n + achievementOf(id)!.coins, 0)
const solo = (profile = newProfile(), onFeats = vi.fn()) => ({r: Room.solo('我', {onChange() {}, onClosed() {}, onFeats}, profile), onFeats})
/** 開打並直接分出勝負 */
const fight = (r: Room, choice: Choice, won = true, before = (_r: Room) => {}) => {
  r.act({a: 'lobby'})
  r.act({a: 'select', choice})
  r.act({a: 'start'})
  for (let i = 0; i < 35; i++) r.update(100)
  before(r)
  if (won) Object.assign(r.battle!.s, {queue: []}).enemy.hp = 0
  else r.battle!.s.fighters[0].status = 'dead'
  for (let i = 0; i < 40; i++) r.update(100)
  expect(r.state.phase).toBe('result')
}

describe('成就資料', () => {
  it('代號與名稱不重複，獎勵與門檻都是正數；全新的人什麼都還沒達成', () => {
    expect(new Set(ACHIEVEMENTS.map(a => a.id)).size).toBe(ACHIEVEMENTS.length)
    expect(new Set(ACHIEVEMENTS.map(a => a.name)).size).toBe(ACHIEVEMENTS.length)
    for (const a of ACHIEVEMENTS) expect(Math.min(a.coins, a.goal), a.id).toBeGreaterThan(0)
    expect(award({feats: newFeats(), progress: newProgress(), purse: newPurse(), speed: newSpeedRecord(), last: null})).toEqual([])
  })
  it('非單場的成就全部做得到', () => {
    const feats = newFeats()
    for (const k of Object.keys(feats.totals) as (keyof typeof feats.totals)[]) feats.totals[k] = 1e7
    feats.slain = LORDS.flatMap(b => ['easy', 'normal', 'hard', 'nightmare'].map(d => `${b.id}:${d}`))
    const progress = {stage: 0, done: [...STAGES.keys()], floor: 100}
    const speed = {level: 20, lines: 200, ms: 1, escapes: Object.fromEntries(ESCAPES.flatMap(e => (['easy', 'normal', 'hard', 'nightmare'] as const).map(d => [escapeKey(e.id, d), 1])))}
    const got = award({feats, progress, purse: {...newPurse(), owned: Array(10).fill('x')}, speed, last: null})
    expect(got).toEqual(ACHIEVEMENTS.filter(a => !a.once).map(a => a.id))
  })
})

describe('達成與發獎', () => {
  it('過第一關拿到金幣，重打不會再發', () => {
    const {r} = solo()
    fight(r, {mode: 'stage', stage: 0})
    expect(r.state.fresh).toContain('first')
    const purse = () => r.state.members[0].purse.coins
    const after = 100 + r.state.earned + coins(r.state.fresh)
    expect(purse()).toBe(after)
    fight(r, {mode: 'stage', stage: 0})
    expect(r.state.fresh).not.toContain('first')
    expect(purse()).toBe(after + r.state.earned + coins(r.state.fresh))
    expect(r.state.feats!.totals.wins).toBe(2)
  })
  it('單場表現看那一場；輸了也算表現，但要打贏的不算', () => {
    const {r} = solo()
    fight(r, {mode: 'stage', stage: 2}, false, x => Object.assign(x.battle!.fighter(1)!.stats, {quads: 3, maxCombo: 5}))
    expect(r.state.fresh.sort()).toEqual(['combo5', 'quad3'])
    expect(r.state.feats!.totals).toMatchObject({losses: 1, wins: 0, quads: 3})
    fight(r, {mode: 'stage', stage: 2})
    expect(r.state.fresh).toEqual(expect.arrayContaining(['noSkill', 'speed']))
  })
  it('用過技能或道具就沒有空手道，並計入累積', () => {
    const p = newProfile()
    p.purse.items = {broom: 1}
    p.purse.loadout = ['broom']
    const {r} = solo(p)
    fight(r, {mode: 'stage', stage: 2}, true, x => (x.client.useItem(0), x.client.useSkill()))
    expect(r.state.fresh).not.toContain('noSkill')
    expect(r.state.feats!.totals).toMatchObject({items: 1, skills: 1})
  })
  it('爬塔換層時，之前用掉的技能不會重複計算', () => {
    const {r} = solo()
    fight(r, {mode: 'tower'}, true, x => x.client.useSkill())
    r.act({a: 'next'})
    for (let i = 0; i < 35; i++) r.update(100)
    r.battle!.s.enemy.hp = 0
    for (let i = 0; i < 40; i++) r.update(100)
    expect(r.state.feats!.totals).toMatchObject({wins: 2, skills: 1})
  })
  it('BOSS 挑戰依難度記錄', () => {
    const {r} = solo()
    fight(r, {mode: 'challenge', boss: 'king', difficulty: 'hard'})
    expect(r.state.feats!.slain).toEqual(['king:hard'])
    expect(r.state.fresh).toContain('hard1')
  })
  it('有成就之前的進度會補發一次；買外觀當場達成；不動到原本的資料', () => {
    const p = newProfile()
    p.progress.done = [...Array(18).keys()]
    p.purse.coins = 1000
    const {r, onFeats} = solo(p)
    const back = ['first', 'stage10', 'chapter1']
    expect(onFeats).toHaveBeenCalledExactlyOnceWith(back)
    expect(p.feats).toEqual(newFeats())
    r.act({a: 'buy', key: 'cell:bone'})
    expect(onFeats).toHaveBeenLastCalledWith(['look1'])
    expect(r.state.members[0].purse.coins).toBe(1000 + coins(back) - 150 + coins(['look1']))
    // 帶著存好的資料再進來不會重複領
    const again = solo({...p, feats: r.state.feats!, purse: r.state.members[0].purse})
    expect(again.onFeats).not.toHaveBeenCalled()
  })
  it('速度挑戰：破紀錄當場達成、只發一次；以前的最佳成績會補發', () => {
    const {r, onFeats} = solo()
    const best = {...newSpeedRecord(), level: 10, lines: 100, escapes: {[escapeKey('flood', 'hard')]: 50_000}}
    const got = ['fleeHard1', 'rush10', 'rushLines100']
    expect(r.raced(best)).toEqual(got)
    expect(r.state.members[0].purse.coins).toBe(newPurse().coins + coins(got))
    expect(r.raced(best)).toEqual([])
    expect(onFeats).not.toHaveBeenCalled()
    expect(solo({...newProfile(), speed: best}).onFeats).toHaveBeenCalledExactlyOnceWith(got)
  })
  it('多人房沒有成就', async () => {
    vi.useFakeTimers()
    const p = await Party.of(2)
    await p.fight()
    p.rooms[0].battle!.s.enemy.hp = 0
    await p.run(4000)
    expect(p.rooms[1].state).toMatchObject({phase: 'result', feats: null, fresh: []})
    vi.useRealTimers()
  })
})

it('存檔：舊存檔沒有成就也讀得進來，亂改的內容會被濾掉', () => {
  const old = cleanSave({profile: {char: 'mage', progress: {stage: 3, done: [0], floor: 2}}, settings: defaultSettings()})!
  expect(old.profile.feats).toEqual(newFeats())
  const f = cleanFeats({done: ['first', 'first', 'x', 5], slain: ['king:hard', 'king:x'], totals: {wins: 3.7, lines: -5, damage: 'x', junk: 9}})
  expect(f).toEqual({...newFeats(), done: ['first'], slain: ['king:hard'], totals: {...newFeats().totals, wins: 3}})
  expect(cleanFeats({done: 'first', totals: null}).done).toEqual([])
})
