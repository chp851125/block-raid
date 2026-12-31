import {describe, expect, it, vi} from 'vitest'
import {FLEE_LINE, TWIST} from '../src/config/balance'
import {DEFAULT_TEMPO} from '../src/config/feel'
import {Battle, createBattle, type EnemySpec} from '../src/core/battle'
import {remaining, reward, specOf, stageMul} from '../src/core/modes'
import {twistGhost} from '../src/core/twists'
import {CHAPTERS, CHAPTER_START, chapterOf, STAGES} from '../src/data/stages'
import {bossOf} from '../src/data/bosses'
import {TWISTS} from '../src/data/twists'
import {Room} from '../src/game/room'
import {fight, lock} from './helpers'
import {Party} from './rooms'

describe('章節資料', () => {
  it('100 關、名稱不重複，前 66 關維持原樣讓舊存檔對得上', () => {
    expect(STAGES).toHaveLength(100)
    expect(new Set(STAGES.map(s => s.name)).size).toBe(100)
    expect(new Set(STAGES.slice(0, 18).map(s => s.boss)).size).toBe(18)
    expect(STAGES[17]).toMatchObject({name: '枯王之座', boss: 'king'})
    expect([STAGES[65].boss, STAGES[65].then]).toEqual(['executioner', ['king']])
    expect([STAGES[99].boss, STAGES[99].then]).toEqual(['king', ['queen']])
  })
  it('連戰的每一隻都存在，而且不會同一隻接著出現；每條規則都有用到', () => {
    for (const s of STAGES) {
      const foes = [s.boss, ...(s.then ?? [])]
      foes.forEach((id, i) => (expect(bossOf(id)).toBeTruthy(), expect(id).not.toBe(foes[i + 1])))
      expect(new Set(s.twists).size).toBe(s.twists?.length ?? 0)
    }
    expect(new Set(STAGES.flatMap(s => s.twists ?? []))).toEqual(new Set(TWISTS.map(t => t.id)))
  })
  it('血量漸進（逃離關不算）：同類關卡一路變厚，每章壓軸都比前一章硬；出手越來越快', () => {
    const hp = (i: number) => {
      const b = new Battle(createBattle('t', 1, specOf({mode: 'stage', stage: i}, 1, 0), [{id: 1, name: ''}]))
      return [STAGES[i].boss, ...(STAGES[i].then ?? [])].reduce((n, id) => n + b.hpOf(id), 0)
    }
    for (const i of STAGES.keys()) expect(Math.abs(hp(i) - STAGES[i].hp)).toBeLessThan(3)
    expect(hp(17)).toBe(18_300)
    const finals = CHAPTERS.map(c => c.stages.at(-1)!.hp)
    expect(finals).toEqual([...finals].sort((a, b) => a - b))
    // BOSS 關與小怪關各自看平均
    for (const kind of ['boss', 'minion']) {
      const avg = CHAPTERS.map(c => c.stages.filter(s => !s.flee && (s.then ?? []).concat(s.boss).some(id => bossOf(id).kind === 'boss') === (kind === 'boss')).map(s => s.hp)).filter(l => l.length).map(l => l.reduce((a, b) => a + b, 0) / l.length)
      expect(avg).toEqual([...avg].sort((a, b) => a - b))
    }
    expect(CHAPTERS.map(c => c.tier)).toEqual([0, 1, 1, 2, 2, 3, 3, 3])
    expect(stageMul(99).cd / (STAGES[99].mul?.cd ?? 1)).toBeLessThan(stageMul(18).cd)
  })
  it('由總編號找得到章節', () => {
    expect(CHAPTER_START).toEqual([0, 18, 30, 42, 54, 66, 78, 90])
    expect([0, 17, 18, 42, 65, 66, 99].map(chapterOf)).toEqual([0, 0, 1, 3, 4, 5, 7])
    expect(CHAPTERS).toHaveLength(8)
  })
  it.each(STAGES.map((s, i) => [i + 1, s.name] as const))('第 %i 關 %s 從頭打到贏不出錯', n => {
    const spec = specOf({mode: 'stage', stage: n - 1}, 1, 0)
    const b = new Battle(createBattle('t', n, spec, [{id: 1, name: ''}]))
    const seen: string[] = []
    for (let t = 0; t < 400_000 && b.s.result === 'none'; t += 100) {
      if (seen.at(-1) !== b.s.enemy.boss) seen.push(b.s.enemy.boss)
      b.tick(100)
      b.fighter(1)!.mark = null
      if (t % 1000 === 0) b.receive(1, {seq: b.fighter(1)!.seq + 1, ack: b.fighter(1)!.cmdId, ...lock(4)})
    }
    expect(b.s.result).toBe('won')
    expect(seen).toEqual([spec.boss, ...(spec.then ?? [])])
  })
})

describe('逃離關', () => {
  const stage = STAGES.findIndex(s => s.flee)
  const start = (n = 1) => fight(n, specOf({mode: 'stage', stage}, 1, 0))
  it('只有零星幾關，都是單一敵人、只用基本招式，不和其他逃離關相鄰', () => {
    const at = STAGES.flatMap((s, i) => (s.flee ? [i] : []))
    expect(at).toHaveLength(4)
    expect(new Set(at.map(chapterOf)).size).toBe(4)
    for (const i of at) {
      expect(STAGES[i].then).toBeUndefined()
      expect(STAGES[i].hp % FLEE_LINE).toBe(0)
      expect(specOf({mode: 'stage', stage: i}, 1, 0)).not.toHaveProperty('omen')
      expect(STAGES[i].flee!.ms / (STAGES[i].hp / FLEE_LINE)).toBeGreaterThanOrEqual(2500)
    }
  })
  it('只看行數，不管打法；引爆算數、狂戰加倍；消滿就過關', () => {
    const {b, send} = start()
    const {total} = b.fleeLeft()!
    expect(total).toBe(STAGES[stage].hp / FLEE_LINE)
    send(1, lock(4))
    send(1, lock(1, {tspin: 'full'}))
    send(1, lock(0, {bombs: 2}))
    expect(b.fleeLeft()!.lines).toBe(total - 7)
    b.fighter(1)!.rageUntil = b.s.time + 1000
    send(1, lock(2))
    expect(b.fleeLeft()!.lines).toBe(total - 11)
    b.fighter(1)!.rageUntil = 0
    while (b.s.result === 'none') send(1, lock(4))
    expect(b.s.result).toBe('won')
  })
  it('時間到就失敗，敵人照常出招；人多要消的行數變多', () => {
    const {b} = start()
    const {ms} = b.s.flee!
    while (b.s.time < ms - 200) b.tick(100)
    expect([b.s.result, b.fighter(1)!.stats.garbage > 0]).toEqual(['none', true])
    b.tick(300)
    expect(b.s.result).toBe('lost')
    expect(start(3).b.fleeLeft()!.total).toBeGreaterThan(start().b.fleeLeft()!.total)
  })
})

describe('連戰', () => {
  const spec: EnemySpec = {boss: 'skeleton', then: ['wisp']}
  it('打倒第一隻就換下一隻滿血登場，最後一隻倒下才算贏', () => {
    const {b, send} = fight(1, spec)
    b.s.enemy.hp = 1
    send(1, lock(4))
    expect(b.s).toMatchObject({result: 'none', queue: [], enemy: {boss: 'wisp', phase: 0, targets: null}})
    expect(b.s.enemy.hp).toBe(b.s.enemy.maxHp)
    expect(b.def.moves).toHaveProperty(b.s.enemy.move)
    b.s.enemy.hp = 1
    send(1, lock(4))
    expect(b.s.result).toBe('won')
  })
  it('剩餘血量把還沒登場的也算進去；金幣依規則加成', () => {
    const {b} = fight(1, spec)
    expect(remaining(b.s, spec)).toBe(1)
    b.s.enemy.hp = 0
    expect(remaining(b.s, spec)).toBe(0.5)
    const c = {mode: 'stage', stage: 0} as const
    expect(reward(c, {boss: 'king'}, 1, true, 0)).toBe(260)
    expect(reward(c, {boss: 'king', twists: ['haste', 'armor']}, 1, true, 0)).toBe(364)
    expect(reward(c, {boss: 'warden', then: ['king']}, 1, true, 0)).toBe(270)
  })
  it('換到第二隻後房主離開，接手的人繼續打同一隻', async () => {
    vi.useFakeTimers()
    const p = await Party.of(2)
    p.rooms[0].act({a: 'select', choice: {mode: 'stage', stage: 30}})
    await p.fight()
    p.rooms[0].battle!.s.enemy.hp = 0
    await p.run(500)
    expect(p.rooms[1].client.state!.enemy.boss).toBe('gargoyle')
    p.rooms[0].leave()
    p.rooms.shift()
    await p.run(8000)
    expect(p.rooms[0].isHost).toBe(true)
    expect(p.rooms[0].battle!.s).toMatchObject({enemy: {boss: 'gargoyle'}, queue: [], result: 'none'})
    vi.useRealTimers()
  })
})

describe('關卡規則', () => {
  const dealt = (twists: EnemySpec['twists'], ...locks: Parameters<typeof lock>[]) => {
    const {b, send} = fight(1, {boss: 'king', twists})
    for (const l of locks) send(1, lock(...l))
    return b.fighter(1)!.stats.damage
  }
  it('重甲：小消行減半，四行與 T 轉加三成', () => {
    expect(dealt(['armor'], [1])).toBe(50)
    expect(dealt(['armor'], [3])).toBe(500)
    expect(dealt(['armor'], [4])).toBe(1040)
    expect(dealt(['armor'], [1, {tspin: 'full'}])).toBe(650)
  })
  it('連綿：單發減三成，連擊兩段以上加五成', () => {
    expect(dealt(['rhythm'], [1])).toBe(70)
    expect(dealt(['rhythm'], [1], [1], [1])).toBe(70 + 140 + 270)
  })
  it('火藥庫：炸彈傷害加倍、垃圾行變多', () => {
    expect(dealt(['magazine'], [0, {bombs: 1}])).toBe(2 * dealt([], [0, {bombs: 1}]))
    expect(fight(1, {boss: 'king', twists: ['magazine']}).b.rowsOf(3)).toBeGreaterThan(fight(1, {boss: 'king'}).b.rowsOf(3))
  })
  it('琉璃：傷害多三成、垃圾行變多；濃霧看不到落點', () => {
    expect(dealt(['glass'], [2])).toBe(390)
    expect(fight(1, {boss: 'king', twists: ['glass']}).b.rowsOf(3)).toBeGreaterThan(fight(1, {boss: 'king'}).b.rowsOf(3))
    expect([twistGhost(['fog']), twistGhost([])]).toEqual([false, true])
  })
  it('急攻與漸怒縮短攻擊 CD，漸怒有下限', () => {
    const cd = (twists: EnemySpec['twists'], time = 0) => {
      const {b} = fight(1, {boss: 'skeleton', twists})
      b.s.time = time
      b.nextMove('stab')
      return b.s.enemy.total
    }
    expect(cd(['haste'])).toBeCloseTo(cd([]) * TWIST.hasteCd)
    expect(cd(['fury'])).toBe(cd([]))
    expect(cd(['fury'], 60_000)).toBeCloseTo(cd([]) * 0.9)
    expect(cd(['fury'], 9e6)).toBeCloseTo(cd([]) * TWIST.furyMin)
  })
  it('癒合：6 秒沒受傷才回血，不會超過上限；受傷就中斷', () => {
    const {b, send} = fight(1, {boss: 'king', twists: ['regen']})
    const {maxHp} = b.s.enemy
    send(1, lock(4))
    const hp = b.s.enemy.hp
    for (let i = 0; i < 55; i++) b.tick(100)
    expect(b.s.enemy.hp).toBe(hp)
    for (let i = 0; i < 20; i++) b.tick(100)
    expect(b.s.enemy.hp).toBeGreaterThan(hp)
    for (let i = 0; i < 300; i++) b.tick(100)
    expect(b.s.enemy.hp).toBe(maxHp)
  })
  it('殘垣、沉磚與封印在玩家盤面上生效', () => {
    const play = (stage: number) => {
      const r = Room.solo('我', {onChange() {}, onClosed() {}})
      r.act({a: 'select', choice: {mode: 'stage', stage}})
      r.act({a: 'start'})
      r.update(100)
      return r.client.engine!
    }
    const held = (stage: number) => {
      const e = play(stage)
      e.press('hold')
      return e.hold !== null
    }
    expect([held(0), held(66)]).toEqual([true, false])
    expect([play(0).pending.length, play(18).pending.length]).toEqual([0, TWIST.rubbleRows])
    expect([play(0).tempo.gravity, play(21).tempo.gravity]).toEqual([DEFAULT_TEMPO.gravity, DEFAULT_TEMPO.gravity / TWIST.heavy])
  })
})
