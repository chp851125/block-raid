import {describe, expect, it} from 'vitest'
import {DIFFICULTIES, TOWER, type Difficulty} from '../src/config/balance'
import {Battle, createBattle} from '../src/core/battle'
import {advance, floorBoss, floorMul, newProgress, reward, specOf, towerStarts, validChoice, type Choice} from '../src/core/modes'
import {movesOf, patternOf} from '../src/core/pattern'
import {BOSSES, bossOf, LORDS, MINIONS} from '../src/data/bosses'
import {STAGES} from '../src/data/stages'
import {newProfile} from '../src/game/save'
import {Room} from '../src/game/room'

describe('BOSS 資料檔', () => {
  it('6 小怪、16 BOSS，代號不重複', () => {
    expect([MINIONS.length, LORDS.length]).toEqual([6, 16])
    expect(new Set(BOSSES.map(b => b.id)).size).toBe(22)
  })
  it.each(BOSSES)('$name 的招式與階段都對得上', b => {
    expect(b.phases[0].at).toBe(1)
    const used = b.phases.flatMap(p => [...(p.pattern.type === 'sequence' ? p.pattern.moves : Object.keys(p.pattern.weights)), ...(p.enter ? [p.enter] : [])])
    for (const m of used) expect(b.moves, m).toHaveProperty(m)
    expect(new Set(used)).toEqual(new Set(movesOf(b, 0).map(([id]) => id)))
    // 學會的招式每個階段都用得到，基本招仍占多數；快速連段不會被插斷
    for (const tier of [1, 2, 3]) b.phases.forEach((ph, k) => {
      const learned = movesOf(b, tier).filter(([, m]) => m.tier).map(([id]) => id)
      const p = patternOf(b, k, tier)
      if (p.type === 'random') return expect(Object.keys(p.weights)).toEqual(expect.arrayContaining(learned))
      expect(p.moves).toEqual(expect.arrayContaining(learned))
      expect(p.moves.filter(m => !learned.includes(m)).length).toBeGreaterThan(learned.length)
      p.moves.forEach((m, i) => i && learned.includes(p.moves[i - 1]) && expect(b.moves[m].cd ?? 1).toBeGreaterThan(ph.pattern.type === 'sequence' && !learned.includes(m) ? 0.4 : 0))
    })
    expect(movesOf(b, 3).filter(([, m]) => m.tier).length).toBe(b.kind === 'boss' ? 4 : 3)
    expect(b.phases.map(p => p.at)).toEqual([...b.phases.map(p => p.at)].sort((x, y) => y - x))
  })
  it('只有掘墓人、處刑官、枯王會永久陣亡點名', () => {
    const deadly = BOSSES.filter(b => Object.values(b.moves).some(m => m.effects.some(e => e.type === 'mark'))).map(b => b.id)
    expect(deadly.sort()).toEqual(['executioner', 'gravedigger', 'king'])
  })
  it.each(BOSSES)('$name 在每種難度與人數都能跑滿三分鐘不出錯', b => {
    for (const tier of [0, 5]) for (const d of Object.keys(DIFFICULTIES) as Difficulty[]) for (const n of [1, 6]) {
      const x = new Battle(createBattle('t', 3, {boss: b.id, difficulty: d, tier}, Array.from({length: n}, (_, id) => ({id, name: ''}))))
      for (let t = 0; t < 180_000; t += 100) {
        if (t % 45_000 === 0) x.s.enemy.hp = Math.ceil(x.s.enemy.hp * 0.6)
        x.tick(100)
        for (const f of x.s.fighters) if (f.mark) f.mark = null
      }
      expect(x.s.result).toBe('none')
      expect(x.s.fighters.some(f => f.stats.garbage > 0)).toBe(true)
      if (movesOf(b, 0).some(([, m]) => m.target.type === 'all' && m.effects.some(e => e.type === 'garbage'))) expect(x.s.fighters.every(f => f.stats.garbage > 0)).toBe(true)
    }
  })
})

describe('關卡', () => {
  it('每關的對手都存在，每種敵人都會出場', () => {
    for (const s of STAGES) expect(bossOf(s.boss)).toBeTruthy()
    expect(new Set(STAGES.map(s => s.boss)).size).toBe(BOSSES.length)
  })
  it('全部一開始就能選；過關後預設選下一關，最後一關停在原地', () => {
    for (const i of STAGES.keys()) expect(validChoice({mode: 'stage', stage: i})).toBe(true)
    const p = newProgress()
    advance(p, {mode: 'stage', stage: 9}, 1)
    expect(p.stage).toBe(10)
    const last = STAGES.length - 1
    advance(p, {mode: 'stage', stage: last}, 1)
    expect(p.stage).toBe(last)
    // 重玩不會重複記
    advance(p, {mode: 'stage', stage: 9}, 1)
    expect(p.done).toEqual([9, last])
  })
  it('不合法的選擇一律擋下', () => {
    for (const c of [{mode: 'stage', stage: STAGES.length}, {mode: 'stage', stage: 0.5}, {mode: 'challenge', boss: 'x', difficulty: 'normal'}, {mode: 'challenge', boss: 'king', difficulty: 'toString'}, {mode: 'x'}, null]) expect(validChoice(c as Choice)).toBe(false)
  })
})

describe('爬塔', () => {
  it('每 5 層一隻 BOSS，其他是小怪；同一趟結果固定', () => {
    for (let f = 1; f <= 90; f++) {
      const b = bossOf(floorBoss(f, 42))
      expect(b.kind).toBe(f % 5 ? 'minion' : 'boss')
      expect(floorBoss(f, 42)).toBe(b.id)
    }
    expect([45, 50, 55, 75, 100].map(f => floorBoss(f, 1))).toEqual(['puppeteer', 'king', 'musician', 'executioner', 'king'])
    expect(floorBoss(80, 1)).toBe('queen')
    expect(floorBoss(85, 1)).toBe('warden')
  })
  it('樓層越高越難，CD 與行數有上下限', () => {
    const [a, b, c] = [1, 21, 501].map(floorMul)
    expect(b.hp).toBeGreaterThan(a.hp)
    expect(b.cd).toBeLessThan(a.cd)
    expect(b.rows).toBeGreaterThan(a.rows)
    // BOSS 本身由弱到強，倍率到塔頂前不加；過了塔頂才一路往上疊
    expect(floorMul(50).hp).toBeLessThan(1)
    expect(floorMul(60).hp).toBeGreaterThan(floorMul(55).hp)
    expect(floorMul(55).cd).toBeLessThan(floorMul(50).cd)
    expect([1, 12, 24, 36, 90].map(f => specOf({mode: 'tower'}, f, 1).tier)).toEqual([0, 1, 2, 3, 5])
    expect([c.cd, c.rows]).toEqual([TOWER.cdMin, TOWER.rowsMax])
  })
})

describe('房間流程', () => {
  const win = (r: Room) => {
    r.battle!.s.enemy.hp = 0
    r.battle!.s.time = 0
    for (let i = 0; i < 40; i++) r.update(100)
  }
  const solo = () => Room.solo('我', {onChange() {}, onClosed() {}})

  it('可以直接跳關；過關後按下一關直接開打', () => {
    const r = solo()
    r.act({a: 'select', choice: {mode: 'stage', stage: 5}})
    expect(r.state.choice).toEqual({mode: 'stage', stage: 5})
    r.act({a: 'start'})
    win(r)
    expect([r.state.phase, r.state.progress.stage]).toEqual(['result', 6])
    r.act({a: 'next'})
    expect(r.battle!.s.enemy.boss).toBe(STAGES[6].boss)
  })
  it('爬塔贏了往上，還沒過第 5 層就輸，從第 1 層重來', () => {
    const r = solo()
    r.act({a: 'select', choice: {mode: 'tower'}})
    r.act({a: 'start'})
    const {seed} = r.state.run
    win(r)
    r.act({a: 'next'})
    expect(r.state.run).toEqual({seed, floor: 2, used: []})
    r.battle!.s.time = 0
    r.battle!.s.fighters[0].status = 'dead'
    for (let i = 0; i < 40; i++) r.update(100)
    expect(r.state.progress.floor).toBe(1)
    r.act({a: 'next'})
    expect(r.state.run.floor).toBe(1)
  })
  it('爬塔只能選通過過的 5 的倍數；失敗、重來與回選關都接著最近的起點', () => {
    const lose = (r: Room) => {
      r.battle!.s.time = 0
      r.battle!.s.fighters[0].status = 'dead'
      for (let i = 0; i < 40; i++) r.update(100)
    }
    expect([0, 4, 5, 54].map(n => towerStarts(n).at(-1))).toEqual([1, 1, 5, 50])
    const p = newProfile()
    p.progress.floor = 54
    const r = Room.solo('我', {onChange() {}, onClosed() {}}, p)
    for (const start of [55, 52, 0, -5, '50']) r.act({a: 'select', choice: {mode: 'tower', start} as Choice})
    expect(r.state.choice.mode).toBe('stage')
    r.act({a: 'select', choice: {mode: 'tower', start: 50}})
    r.act({a: 'start'})
    // 起點那層就輸，不會再往回退
    lose(r)
    r.act({a: 'next'})
    expect(r.state.run.floor).toBe(50)
    for (let f = 50; f < 57; f++) {
      expect(r.state.run.floor).toBe(f)
      win(r)
      r.act({a: 'next'})
    }
    r.act({a: 'restart'})
    expect(r.state.run).toMatchObject({floor: 55, used: []})
    lose(r)
    r.act({a: 'lobby'})
    expect([r.state.choice, r.state.progress.floor]).toEqual([{mode: 'tower', start: 55}, 56])
    // 選低的起點，最高紀錄不會變少
    r.act({a: 'select', choice: {mode: 'tower', start: 10}})
    r.act({a: 'start'})
    win(r)
    expect([r.state.run.floor, r.state.progress.floor]).toEqual([10, 56])
  })
  it('暫停時戰鬥與盤面都停住，繼續後接著打；重開會解除', () => {
    const r = solo()
    r.act({a: 'pause', on: true})
    expect(r.paused).toBe(false)
    r.act({a: 'start'})
    for (let i = 0; i < 40; i++) r.update(100)
    const at = () => [r.battle!.s.time, r.client.now, r.client.engine!.active!.y]
    r.act({a: 'pause', on: true})
    const before = at()
    for (let i = 0; i < 40; i++) r.update(100)
    expect(at()).toEqual(before)
    r.act({a: 'pause', on: false})
    r.update(100)
    expect(r.battle!.s.time).toBe(before[0] + 100)
    r.act({a: 'pause', on: true})
    r.act({a: 'lobby'})
    expect(r.state.paused).toBe(false)
  })
  it('重新開始：同一關從頭打，用掉的道具照扣，技能次數重算', () => {
    const r = solo()
    r.state.members[0].purse.items.hourglass = 1
    r.state.members[0].purse.loadout = ['hourglass']
    r.act({a: 'restart'})
    expect(r.state.phase).toBe('lobby')
    r.act({a: 'start'})
    for (let i = 0; i < 40; i++) r.update(100)
    const id = r.battle!.s.id
    r.client.useItem(0)
    r.client.useSkill()
    r.update(100)
    r.act({a: 'pause', on: true})
    r.act({a: 'restart'})
    r.update(100)
    expect(r.battle!.s.id).not.toBe(id)
    expect(r.client.state!.id).toBe(r.battle!.s.id)
    expect([r.state.phase, r.paused, r.battle!.s.fighters[0].skill]).toEqual(['battle', false, true])
    expect(r.state.members[0].purse.items.hourglass ?? 0).toBe(0)
    expect(r.battle!.s.fighters[0].items).toEqual([])
  })
  it('重新開始爬塔會回到第 1 層', () => {
    const r = solo()
    r.act({a: 'select', choice: {mode: 'tower'}})
    r.act({a: 'start'})
    r.state.run.floor = 4
    r.act({a: 'restart'})
    expect(r.state.run.floor).toBe(1)
  })
  it('戰鬥中不能改選擇或重開', () => {
    const r = solo()
    r.act({a: 'start'})
    const id = r.battle!.s.id
    r.act({a: 'start'})
    r.act({a: 'select', choice: {mode: 'tower'}})
    expect([r.battle!.s.id, r.state.choice.mode]).toEqual([id, 'stage'])
  })
})

describe('金幣', () => {
  it('難度越高越多，輸了依打掉的血量給少許', () => {
    const at = (difficulty: Difficulty, won = true, left = 0) => {
      const c: Choice = {mode: 'challenge', boss: 'king', difficulty}
      return reward(c, specOf(c, 1, 0), 1, won, left)
    }
    expect(at('nightmare')).toBeGreaterThan(at('hard'))
    expect(at('normal')).toBe(260)
    expect(at('normal', false, 0.5)).toBe(39)
    expect(at('normal', false, 1)).toBe(0)
  })
})
