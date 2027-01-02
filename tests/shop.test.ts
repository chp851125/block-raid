import {describe, expect, it, vi} from 'vitest'
import {ROWS} from '../src/core/board'
import {Engine} from '../src/core/engine'
import {BOMB, GARBAGE} from '../src/core/garbage'
import {buy, cleanLooks, cleanPurse, consume, equip, newPurse, wear} from '../src/core/shop'
import {achievementOf} from '../src/data/achievements'
import {ITEMS} from '../src/data/items'
import {LOOKS, lookPrice} from '../src/data/looks'
import {Room} from '../src/game/room'
import {exportCode, importCode, newProfile, SaveFile} from '../src/game/save'
import {defaultSettings} from '../src/game/settings'
import {fight, lock} from './helpers'
import {Party} from './rooms'

const item = (slot: number) => ({e: 'item' as const, slot})
const armed = (items: string[], n = 1, boss = 'king') => {
  const x = fight(n, {boss})
  x.b.fighter(1)!.items = items
  return x
}

describe('商店', () => {
  it('錢夠才買得到，外觀不能重複買', () => {
    const p = {...newPurse(), coins: 400}
    expect(buy(p, 'item:broom')).toBe(true)
    expect(buy(p, 'cell:bone')).toBe(true)
    expect(buy(p, 'cell:bone')).toBe(false)
    expect(p).toMatchObject({coins: 220, items: {broom: 1}, owned: ['cell:bone']})
    expect(buy(p, 'frame:crown')).toBe(false)
    for (const k of ['item:x', 'cell:x', 'skin:mage:9', 'skin:x:1', 'toString:x', 'cell:gem', 'x']) expect(buy(p, k), k).toBe(false)
    expect(p.coins).toBe(220)
  })
  it('最多帶兩個，不能帶沒有的；多人不能帶復活符', () => {
    const p = {...newPurse(), items: {broom: 1, fuse: 2, phoenix: 1}}
    equip(p, ['broom', 'broom', 'fuse', 'fuse'], true)
    expect(p.loadout).toEqual(['broom', 'fuse'])
    equip(p, ['phoenix', 'fuse'], false)
    expect(p.loadout).toEqual(['fuse'])
    consume(p, ['fuse', 'fuse'], true)
    expect([p.items.fuse, p.loadout]).toEqual([0, []])
  })
  it('沒買過的外觀穿不上，外來資料會被整理', () => {
    const p = newPurse()
    wear(p, 'cell:rune')
    wear(p, 'skin:mage:2')
    expect(p.look).toEqual(newPurse().look)
    const c = cleanLooks(['cell:rune', 'skin:mage:2', 'junk', 5], {cell: 'rune', frame: 'crown', skins: {mage: 2, knight: 1}})
    expect(c).toEqual({owned: ['cell:rune', 'skin:mage:2'], look: {cell: 'rune', frame: 'plain', clear: 'spark', skins: {mage: 2}}})
    expect(cleanPurse({coins: -5, items: {broom: 1.5, x: 3, fuse: 4}, loadout: 'x'})).toMatchObject({coins: 0, items: {fuse: 4}, loadout: []})
  })
  it('數量符合定案：道具 6、材質 6、邊框 6、特效 4', () => {
    expect([ITEMS.length, LOOKS.cell.length, LOOKS.frame.length, LOOKS.clear.length]).toEqual([6, 6, 6, 4])
    expect(lookPrice('skin:mage:1')).toBeGreaterThan(0)
  })
})

describe('道具效果', () => {
  it('小掃帚與引信送出命令，用過就沒了', () => {
    const {b, send} = armed(['broom', 'fuse'])
    send(1, item(0))
    send(1, item(0))
    expect(b.fighter(1)).toMatchObject({items: ['', 'fuse'], used: ['broom'], cmdId: 1})
    send(1, item(1))
    expect(b.fighter(1)!.used).toEqual(['broom', 'fuse'])
  })
  it('引信引爆會連鎖，但不算消行', () => {
    const e = new Engine(1)
    let locks = 0
    e.onLock = () => locks++
    for (const y of [ROWS - 1, ROWS - 2]) {
      e.grid[y].fill(GARBAGE)
      e.grid[y][3] = BOMB
    }
    expect(e.fuse()).toBe(true)
    expect(e.grid.flat().every(v => v === 0)).toBe(true)
    expect([locks, e.fuse()]).toEqual([0, false])
  })
  it('沙漏延後 4 秒', () => {
    const {b, send} = armed(['hourglass'])
    const t = b.s.enemy.timer
    send(1, item(0))
    expect(b.s.enemy.timer).toBe(t + 4000)
  })
  it('怒火藥水只加成接下來 5 次消行，沒消行不會用掉', () => {
    const {b, send} = armed(['potion'])
    send(1, item(0))
    for (let i = 0; i < 6; i++) {
      send(1, lock(0))
      send(1, lock(1))
    }
    expect(b.fighter(1)!.stats.damage).toBe(5 * 150 + 100)
  })
  it('鎮魂香解除干擾並免疫 10 秒，垃圾行照收', () => {
    const {b, send} = armed(['incense'], 1, 'spider')
    const f = b.fighter(1)!
    f.lockUntil = b.s.time + 5000
    send(1, item(0))
    expect(f.lockUntil).toBeLessThan(b.s.time)
    b.nextMove('web')
    b.s.enemy.targets = [1]
    b.s.enemy.timer = 1
    b.tick(10)
    expect(f.lockUntil).toBeLessThan(b.s.time)
    expect(f.stats.garbage).toBeGreaterThan(0)
  })
  it('復活符：單人堆滿自動復活一次，第二次就失敗；不能手動用', () => {
    const {b, send} = armed(['phoenix'])
    send(1, item(0))
    expect(b.fighter(1)!.items).toEqual(['phoenix'])
    send(1, {e: 'topout'})
    expect(b.s.result).toBe('none')
    expect(b.fighter(1)).toMatchObject({status: 'alive', outbox: [{k: 'revive', rows: 6}]})
    send(1, {e: 'topout'})
    expect(b.s.result).toBe('lost')
  })
})

describe('房間裡的商店', () => {
  const none = {onChange() {}, onClosed() {}}
  it('打完發金幣、扣掉用過的道具；戰鬥中途離開也照扣', () => {
    const profile = newProfile()
    profile.purse.items = {broom: 2}
    profile.purse.loadout = ['broom']
    const r = Room.solo('我', none, profile)
    r.act({a: 'start'})
    for (let i = 0; i < 35; i++) r.update(100)
    r.client.useItem(0)
    r.act({a: 'buy', key: 'item:fuse'})
    r.battle!.s.enemy.hp = 0
    for (let i = 0; i < 40; i++) r.update(100)
    const {purse} = r.state.members[0]
    expect(purse.items).toEqual({broom: 1})
    expect(r.state.earned).toBeGreaterThan(0)
    expect(purse.coins).toBe(100 + r.state.earned + r.state.fresh.reduce((n, id) => n + achievementOf(id)!.coins, 0))
    r.act({a: 'next'})
    for (let i = 0; i < 35; i++) r.update(100)
    r.client.useItem(0)
    r.leave()
    r.leave()
    expect(purse.items).toEqual({broom: 0})
    expect(profile.purse.items).toEqual({broom: 2})
  })
  it('多人：金幣全員相同，外觀帶得進來，金幣與道具帶不進來', async () => {
    vi.useFakeTimers()
    const p = await Party.of(3)
    p.rooms[1].act({a: 'bring', owned: ['cell:rune'], look: {cell: 'rune', frame: 'plain', clear: 'spark', skins: {}}, char: 'mage'})
    p.rooms[2].act({a: 'buy', key: 'item:broom'})
    await p.run(300)
    await p.fight()
    p.rooms[0].battle!.s.enemy.hp = 0
    await p.run(4000)
    const {members, earned} = p.rooms[2].state
    expect(members.map(m => m.purse.coins)).toEqual([100 + earned, 100 + earned, 70 + earned])
    expect(members[1]).toMatchObject({char: 'mage', purse: {look: {cell: 'rune'}, items: {}}})
    vi.useRealTimers()
  })
})

describe('中途加入', () => {
  it('戰鬥中加入的人，外觀也帶得進來，下一場才參戰', async () => {
    vi.useFakeTimers()
    const p = await Party.of(2)
    await p.fight()
    const late = p.add()
    await p.run(1500)
    late.act({a: 'bring', owned: ['clear:soul'], look: {cell: 'gem', frame: 'plain', clear: 'soul', skins: {}}, char: 'mage'})
    late.act({a: 'buy', key: 'item:broom'})
    await p.run(300)
    const m = p.rooms[0].state.members[2]
    expect(m).toMatchObject({char: 'mage', purse: {look: {clear: 'soul'}, items: {}}})
    expect(late.client.engine).toBeNull()
    p.rooms[0].battle!.s.enemy.hp = 0
    await p.run(4000)
    expect(p.rooms[0].state.members[2].purse.coins).toBe(100)
    await p.ready()
    p.rooms[0].act({a: 'next'})
    await p.run(500)
    expect(late.client.self?.char).toBe('mage')
    vi.useRealTimers()
  })
})

describe('存檔', () => {
  const store = () => {
    const m = new Map<string, string>()
    return {m, getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), removeItem: (k: string) => void m.delete(k)}
  }
  const data = () => ({profile: {...newProfile(), progress: {stage: 4, done: [0, 3], floor: 12}}, settings: defaultSettings()})
  it('寫入後讀得回來，刪除後什麼都不留', () => {
    const s = store()
    const f = new SaveFile(s)
    expect(f.load()).toBeNull()
    expect(f.write(data())).toBe(true)
    expect(f.load()).toEqual(data())
    f.erase()
    expect(s.m.size).toBe(0)
  })
  it('匯出碼可以匯入；壞掉或亂改的資料不會讓遊戲出錯', () => {
    expect(importCode(` ${exportCode(data())}\n`)).toEqual(data())
    for (const bad of ['', 'x', 'BR1-', 'BR1-@@@', 'BR1-' + btoa('[]'), 'BR1-' + btoa('null')]) expect(importCode(bad), bad).toBeNull()
    // 舊存檔：沒動過的音量換成新預設，自己調過的留著；新存檔的 70% 是玩家選的，不能動
    const old = (sfx: number, music: number, v?: number) => {
      const {settings: s} = importCode('BR1-' + btoa(JSON.stringify({...data(), settings: {...defaultSettings(), sfx, music}, v})))!
      return [s.sfx, s.music]
    }
    expect(old(0.7, 0.4)).toEqual([0.3, 0.3])
    expect(old(0.5, 0)).toEqual([0.5, 0])
    expect(old(0.7, 0.4, 2)).toEqual([0.7, 0.4])
    const odd = importCode('BR1-' + btoa(JSON.stringify({profile: {char: 'x', progress: {stage: 999, done: [2, 'x', 100, 2], floor: -1}}, settings: {handling: {das: 9e9}, keys: {left: 5}}})))!
    expect(odd.profile).toMatchObject({char: 'sweeper', progress: {stage: 99, done: [2], floor: 0}})
    expect(odd.settings.keys).toEqual(defaultSettings().keys)
    expect(odd.settings.handling.das).toBeLessThan(1000)
  })
  it('瀏覽器不給存時回報失敗而不是出錯', () => {
    const f = new SaveFile({getItem() { throw new Error() }, setItem() { throw new Error() }, removeItem() { throw new Error() }})
    expect([f.load(), f.write(data())]).toEqual([null, false])
    f.erase()
  })
  it('房間程式不碰 localStorage，多人不可能寫入', async () => {
    const spy = vi.fn()
    vi.stubGlobal('localStorage', new Proxy({}, {get: spy}))
    vi.useFakeTimers()
    const p = await Party.of(2)
    await p.fight()
    p.rooms[0].battle!.s.enemy.hp = 0
    await p.run(4000)
    expect(spy).not.toHaveBeenCalled()
    vi.useRealTimers()
    vi.unstubAllGlobals()
  })
})
