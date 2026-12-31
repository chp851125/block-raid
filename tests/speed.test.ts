import {describe, expect, it} from 'vitest'
import {SPEED, TWIST} from '../src/config/balance'
import {DEFAULT_TEMPO} from '../src/config/feel'
import {emptyGrid, HIDDEN, ROWS} from '../src/core/board'
import {layoutGrid} from '../src/core/layout'
import {levelTempo} from '../src/core/level'
import {I} from '../src/core/pieces'
import {cleanSpeed, clock, newSpeedRecord, recordRun, SpeedRun, type SpeedPlan} from '../src/core/speed'
import {twistTempo} from '../src/core/twists'
import {ESCAPES} from '../src/data/speed'
import {STAGES} from '../src/data/stages'
import {cleanSave, exportCode, importCode, newProfile} from '../src/game/save'
import {defaultSettings} from '../src/game/settings'
import {Room} from '../src/game/room'

/** 開始並跳過倒數 */
const go = (plan: SpeedPlan) => {
  const t = new SpeedRun(3, plan)
  while (t.wait > 0) t.update(100)
  return t
}
/** 直接擺好只差一欄的四行，用長條消掉 */
const quad = (t: SpeedRun) => {
  t.engine.grid = emptyGrid()
  for (let y = ROWS - 4; y < ROWS; y++) t.engine.grid[y] = [...Array(9).fill(8), 0]
  t.engine.active = {piece: I, rot: 1, x: 7, y: HIDDEN}
  t.press('hard')
}

describe('LEVEL 速度', () => {
  it('每一級都比前一級快，第 1 級和實戰一樣，超過最高級不再變', () => {
    const g = SPEED.gravity
    for (let i = 1; i < g.length; i++) expect(g[i]).toBeLessThan(g[i - 1])
    expect(levelTempo(1)).toEqual(DEFAULT_TEMPO)
    expect(levelTempo(99)).toEqual(levelTempo(g.length))
    expect(levelTempo(g.length).lock).toBe(SPEED.lockMin)
  })
})

describe('無盡加速', () => {
  it('倒數時不能動、時間不走；之後才開始', () => {
    const t = new SpeedRun(3, {kind: 'endless', level: 1})
    const at = structuredClone(t.engine.active)
    t.press('hard')
    t.update(1000)
    expect([t.engine.active, t.ms]).toEqual([at, 0])
  })
  it('消滿 10 行升一級，落下變快；最高停在最後一級', () => {
    const t = go({kind: 'endless', level: 1})
    quad(t), quad(t)
    expect([t.lines, t.level, t.engine.tempo.gravity]).toEqual([8, 1, SPEED.gravity[0]])
    quad(t)
    expect([t.lines, t.level, t.engine.tempo.gravity]).toEqual([12, 2, SPEED.gravity[1]])
    for (let i = 0; i < 60; i++) quad(t)
    expect(t.level).toBe(SPEED.gravity.length)
  })
  it('從指定 LEVEL 開始，堆滿就結束，結束後不能再動，可以重來', () => {
    const t = go({kind: 'endless', level: 10})
    let ends = 0
    t.onEnd = () => ends++
    expect(t.engine.tempo.gravity).toBe(SPEED.gravity[9])
    while (t.result === 'none') t.press('hard')
    const ms = t.ms
    t.press('hard')
    t.update(500)
    expect([t.result, ends, t.ms]).toEqual(['over', 1, ms])
    t.restart()
    expect([t.result, t.lines, t.level, t.wait]).toEqual(['none', 0, 10, SPEED.countdown])
  })
})

describe('限時逃離', () => {
  it.each(ESCAPES.map(e => [e.name, e] as const))('%s：時間內消滿就逃出去，超時就失敗', (_, e) => {
    const t = go({kind: 'escape', id: e.id})
    expect(t.level).toBe(e.level)
    expect(t.engine.grid).toEqual(layoutGrid(e.layout))
    while (t.lines < e.lines) quad(t)
    expect(t.result).toBe('won')
    const late = go({kind: 'escape', id: e.id})
    // 不讓它自己堆滿，只看時間
    for (let i = 0; i < e.ms / 100 + 5; i++) (late.engine.grid = emptyGrid()), late.update(100)
    expect([late.result, late.ms]).toEqual(['late', e.ms])
  })
  it('堆滿也算失敗', () => {
    const t = go({kind: 'escape', id: 'flood'})
    while (t.result === 'none') t.press('hard')
    expect(t.result).toBe('crushed')
  })
})

describe('個人最佳', () => {
  it('只記進步的；高 LEVEL 開局但沒升級不算最高 LEVEL', () => {
    const best = newSpeedRecord()
    const t = go({kind: 'endless', level: 15})
    quad(t)
    t.ms = 5000
    expect(recordRun(best, t)).toEqual(['最多消行', '最長時間'])
    expect(best).toMatchObject({level: 0, lines: 4, ms: 5000})
    quad(t), quad(t)
    expect(recordRun(best, t)).toEqual(['最高 LEVEL', '最多消行'])
    expect(best.level).toBe(16)
    expect(recordRun(best, t)).toEqual([])
  })
  it('逃離只記成功的最短時間', () => {
    const best = newSpeedRecord()
    const t = go({kind: 'escape', id: 'flood'})
    expect(recordRun(best, t)).toEqual([])
    while (t.result === 'none') quad(t)
    t.ms = 9000
    expect(recordRun(best, t)).toEqual(['最短時間'])
    t.ms = 9500
    expect(recordRun(best, t)).toEqual([])
    expect(best.escapes).toEqual({flood: 9000})
  })
  it('存檔讀得回來，舊存檔與亂改的資料都不會出錯', () => {
    const d = {profile: {...newProfile(), speed: {level: 7, lines: 66, ms: 1234, escapes: {flood: 5000}}}, settings: defaultSettings()}
    expect(importCode(exportCode(d))).toEqual(d)
    expect(cleanSave({profile: {char: 'mage'}})!.profile.speed).toEqual(newSpeedRecord())
    expect(cleanSpeed({level: 999, lines: 'x', ms: -1, escapes: {flood: 1e9, nope: 1}})).toEqual({level: SPEED.gravity.length, lines: 0, ms: 0, escapes: {flood: ESCAPES[0].ms}})
  })
  it('時間寫法', () => expect([clock(0), clock(65_390)]).toEqual(['0:00.0', '1:05.3']))
})

describe('關卡規則「加速」', () => {
  it('每消 8 行升一級，有上限；沒有這條規則就不變', () => {
    expect([0, 7, 8, 16].map(n => twistTempo(['rush'], n).gravity)).toEqual([0, 0, 1, 2].map(i => SPEED.gravity[i]))
    expect(twistTempo(['rush'], 9999)).toEqual(levelTempo(TWIST.rushMax))
    expect(twistTempo([], 9999)).toEqual(DEFAULT_TEMPO)
  })
  it('打 BOSS 時依自己消的行數加速，BOSS 照常出招', () => {
    const r = Room.solo('我', {onChange() {}, onClosed() {}})
    r.act({a: 'select', choice: {mode: 'stage', stage: STAGES.findIndex(s => s.twists?.includes('rush'))}})
    r.act({a: 'start'})
    r.update(100)
    expect(r.client.engine!.tempo.gravity).toBe(SPEED.gravity[0])
    r.battle!.fighter(1)!.stats.lines = 24
    r.update(100)
    expect(r.client.engine!.tempo.gravity).toBe(SPEED.gravity[3])
    for (let t = 0; t < 40_000; t += 100) r.battle!.tick(100)
    expect(r.battle!.fighter(1)!.stats.garbage).toBeGreaterThan(0)
  })
})
