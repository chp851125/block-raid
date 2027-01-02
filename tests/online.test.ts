import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest'
import {cleanRoomId, createRoomId, ROOM_LENGTH} from '../src/net/roomCode'
import {TIMING} from '../src/net/session'
import {Party, peerOf} from './rooms'

beforeEach(() => void vi.useFakeTimers())
afterEach(() => void vi.useRealTimers())

const hosts = (p: Party) => p.rooms.filter(r => !p.closed.has(r) && r.isHost).map(r => r.me)
const ids = (r: {state: {members: {id: number}[]}}) => r.state.members.map(m => m.id)

describe('房間', () => {
  it('房號固定長度且可整理使用者輸入', () => {
    expect(createRoomId()).toHaveLength(ROOM_LENGTH)
    expect(cleanRoomId(' ab-c2 34x ')).toBe('ABC234')
  })
  it('依加入順序入座，所有人看到同一份名單', async () => {
    const p = await Party.of(4)
    for (const r of p.rooms) expect(ids(r)).toEqual([1, 2, 3, 4])
    expect(p.rooms.map(r => r.me)).toEqual([1, 2, 3, 4])
  })
  it('第七人被拒絕', async () => {
    const p = await Party.of(6)
    const late = p.add()
    await p.run(1500)
    expect(p.closed.get(late)).toBe('room-full')
  })
  it('密碼錯誤與找不到房間', async () => {
    const p = await Party.of(1)
    const bad = p.add(false, 'nope')
    await p.run(TIMING.passwordGraceMs + 2000, 500)
    expect(p.closed.get(bad)).toBe('wrong-password')
    expect(p.closed.has(p.rooms[0])).toBe(false)
    const q = new Party()
    const alone = q.add()
    await q.run(TIMING.findHostMs + 2000, 500)
    expect(q.closed.get(alone)).toBe('not-found')
  })
})

describe('戰鬥同步', () => {
  it('隊友的落塊由房主計算傷害，所有人看到相同血量', async () => {
    const p = await Party.of(3)
    await p.fight()
    p.rooms[1].client.report({e: 'lock', lines: 4, bombs: 0, tspin: 'none'})
    p.rooms[2].client.report({e: 'lock', lines: 1, bombs: 0, tspin: 'none'})
    await p.run(300)
    const e = p.rooms[0].battle!.s.enemy
    expect(e.maxHp - e.hp).toBe(900)
    for (const r of p.rooms) expect(r.client.state!.enemy.hp).toBe(e.hp)
  })
  it('事件漏接會自動重送，不會重複計算', async () => {
    const p = await Party.of(2)
    await p.fight()
    let drop = true
    p.net.lose = m => m.t === 'ev' && drop
    p.rooms[1].client.report({e: 'lock', lines: 4, bombs: 0, tspin: 'none'})
    p.rooms[1].client.report({e: 'lock', lines: 1, bombs: 0, tspin: 'none'})
    await p.run(200)
    drop = false
    await p.run(1500)
    expect(p.rooms[0].battle!.fighter(2)!.stats.damage).toBe(800 + 140)
  })
  it('看得到隊友的盤面縮圖', async () => {
    const p = await Party.of(2)
    await p.fight()
    p.rooms[1].client.engine!.press('hard')
    await p.run(500)
    expect(p.rooms[0].grids.get(2)!.cells).toHaveLength(200)
    expect(p.rooms[0].grids.get(2)!.cells).toMatch(/[1-7]/)
  })
})

describe('暫停', () => {
  it('只有房主能暫停，所有人一起停；房主離開後接手的人可以繼續', async () => {
    const p = await Party.of(3)
    await p.fight()
    p.rooms[1].act({a: 'pause', on: true})
    await p.run(300)
    expect(p.rooms.some(r => r.paused)).toBe(false)
    p.rooms[0].act({a: 'pause', on: true})
    await p.run(300)
    expect(p.rooms.every(r => r.paused)).toBe(true)
    const times = p.rooms.map(r => r.client.now)
    await p.run(3000)
    expect(p.rooms.map(r => r.client.now)).toEqual(times)
    p.rooms[0].leave()
    p.closed.set(p.rooms[0], 'left' as never)
    await p.run(8000)
    const [heir, other] = p.rooms.slice(1)
    expect([heir.isHost, heir.paused, other.paused]).toEqual([true, true, true])
    heir.act({a: 'pause', on: false})
    await p.run(500)
    expect(other.paused).toBe(false)
    expect(other.client.now).toBeGreaterThan(times[2])
  })
})

describe('重新開始', () => {
  it('只有房主能按，全隊一起回到新的一場，退出的人也回來', async () => {
    const p = await Party.of(3)
    await p.fight()
    const id = p.rooms[0].battle!.s.id
    p.rooms[2].act({a: 'quit'})
    p.rooms[1].act({a: 'restart'})
    await p.run(300)
    expect(p.rooms[0].battle!.s.id).toBe(id)
    p.rooms[0].act({a: 'pause', on: true})
    await p.run(300)
    p.rooms[0].act({a: 'restart'})
    await p.run(500)
    expect(new Set(p.rooms.map(r => r.client.state!.id)).size).toBe(1)
    expect(p.rooms[0].battle!.s.id).not.toBe(id)
    expect(p.rooms.every(r => !r.paused && !!r.client.engine)).toBe(true)
  })
})

describe('中途退出戰鬥', () => {
  it('隊員退出後留在房間觀戰，其他人繼續打，下一場照常參戰', async () => {
    const p = await Party.of(3)
    await p.fight()
    p.rooms[1].act({a: 'quit'})
    await p.run(300)
    expect(p.rooms[0].battle!.s.fighters.map(f => f.id)).toEqual([1, 3])
    expect(p.rooms.map(r => [r.state.phase, r.state.members.length])).toEqual(Array(3).fill(['battle', 3]))
    expect([p.rooms[1].client.engine, p.rooms[1].client.self]).toEqual([null, undefined])
    p.rooms[0].act({a: 'lobby'})
    await p.run(300)
    expect(p.rooms.map(r => r.state.phase)).toEqual(['lobby', 'lobby', 'lobby'])
    await p.fight()
    expect(p.rooms[1].client.engine).not.toBeNull()
  })
  it('暫停中退出也會馬上通知大家；最後一位打的人退出就算輸', async () => {
    const p = await Party.of(2)
    await p.fight()
    p.rooms[0].act({a: 'pause', on: true})
    await p.run(200)
    p.rooms[1].act({a: 'quit'})
    await p.run(200)
    expect(p.rooms[1].client.self).toBeUndefined()
    p.rooms[0].act({a: 'quit'})
    expect(p.rooms[0].battle!.s.result).toBe('lost')
  })
})

describe('房主繼承', () => {
  it('房主離開，加入最早的人接手，戰鬥接續', async () => {
    const p = await Party.of(4)
    await p.fight()
    p.rooms[2].client.report({e: 'lock', lines: 4, bombs: 0, tspin: 'none'})
    await p.run(300)
    const before = structuredClone(p.rooms[1].client.state!)
    p.rooms[0].leave()
    await p.run(1500)
    expect(hosts(p)).toEqual([2])
    const now = p.rooms[3].client.state!
    expect(now.id).toBe(before.id)
    expect(now.time).toBeGreaterThan(before.time)
    expect(now.fighters.map(f => f.id)).toEqual([2, 3, 4])
    expect(now.fighters.find(f => f.id === 3)!.stats.damage).toBe(800)
    // 接手後仍能正常計算
    p.rooms[3].client.report({e: 'lock', lines: 2, bombs: 0, tspin: 'none'})
    await p.run(300)
    expect(p.rooms[2].client.state!.fighters.find(f => f.id === 4)!.stats.damage).toBe(300)
  })
  it('連續換三任房主仍不中斷，剩一人也能打', async () => {
    const p = await Party.of(4)
    await p.fight()
    const id = p.rooms[3].client.state!.id
    for (let i = 0; i < 3; i++) {
      p.rooms[i].leave()
      await p.run(1500)
      expect(hosts(p)).toEqual([i + 2])
    }
    expect(p.rooms[3].client.state).toMatchObject({id, result: 'none'})
  })
  it('房主和第一順位同時離開，由第三人接手', async () => {
    const p = await Party.of(3)
    await p.fight()
    p.rooms[1].leave()
    p.rooms[0].leave()
    await p.run(1500)
    expect(hosts(p)).toEqual([3])
  })
  it('房主當機沒有離線通知，靠心跳逾時換人', async () => {
    const p = await Party.of(3)
    await p.fight()
    p.net.mute(peerOf(0))
    p.closed.set(p.rooms[0], 'left')
    await p.run(TIMING.hostSilentMs + 5000)
    expect(hosts(p)).toEqual([2])
    expect(p.rooms[2].client.state!.fighters.map(f => f.id)).toEqual([2, 3])
  })
  it('交接當下送出的事件不會遺失', async () => {
    const p = await Party.of(3)
    await p.fight()
    p.net.mute(peerOf(0))
    p.closed.set(p.rooms[0], 'left')
    await p.run(500)
    p.rooms[2].client.report({e: 'lock', lines: 4, bombs: 0, tspin: 'none'})
    await p.run(TIMING.hostSilentMs + 5000)
    expect(p.rooms[1].battle!.fighter(3)!.stats.damage).toBe(800)
  })
  it('救援排隊與進度跟著交接，新房主能把人救起', async () => {
    const p = await Party.of(4)
    await p.fight()
    p.rooms[3].client.report({e: 'topout'})
    p.rooms[2].client.report({e: 'lock', lines: 4, bombs: 0, tspin: 'none'})
    await p.run(300)
    p.rooms[0].leave()
    await p.run(1500)
    const b = p.rooms[1].battle!
    expect(b.s.rescue).toEqual({queue: [4], progress: 4})
    expect(b.need).toBe(20)
    b.s.enemy.hp = b.s.enemy.maxHp = 1e6
    for (let i = 0; i < 4; i++) p.rooms[2].client.report({e: 'lock', lines: 4, bombs: 0, tspin: 'none'})
    await p.run(500)
    expect(b.fighter(4)!.status).toBe('alive')
    expect(p.rooms[3].client.engine!.over).toBe(false)
  })
  it('當機的舊房主醒來後讓位，以新人身分重新入座', async () => {
    const p = await Party.of(3)
    await p.fight()
    p.net.mute(peerOf(0))
    await p.run(TIMING.hostSilentMs + 6000)
    p.net.mute(peerOf(0), false)
    await p.run(5000)
    expect(hosts(p)).toEqual([2])
    expect(p.rooms[0].me).toBeGreaterThan(3)
    expect(p.rooms[1].battle!.s.fighters.map(f => f.id)).toEqual([2, 3])
  })
  it('只有我和房主之間斷線：其他人不會被我搶走', async () => {
    const p = await Party.of(4)
    await p.fight()
    p.net.cut(peerOf(0), peerOf(1))
    await p.run(5000)
    expect(p.rooms[0].isHost).toBe(true)
    expect(p.rooms[1].isHost).toBe(false)
    expect(p.rooms[3].client.state!.fighters.map(f => f.id)).toEqual([1, 3, 4])
  })
})

describe('斷線與中途加入', () => {
  it('玩家斷線直接移出戰鬥，不算倒地', async () => {
    const p = await Party.of(3)
    await p.fight()
    p.net.drop(peerOf(2))
    await p.run(500)
    const s = p.rooms[0].battle!.s
    expect(s.fighters.map(f => f.id)).toEqual([1, 2])
    expect(s.notices.some(n => n.n === 'down')).toBe(false)
    expect(s.result).toBe('none')
  })
  it('中途加入者只能觀戰，下一場才參戰', async () => {
    const p = await Party.of(2)
    await p.fight()
    const late = p.add()
    await p.run(1500)
    expect(late.client.state!.id).toBe(p.rooms[0].battle!.s.id)
    expect(late.client.engine).toBeNull()
    p.rooms[0].act({a: 'lobby'})
    await p.fight()
    expect(p.rooms[0].battle!.s.fighters.map(f => f.id)).toEqual([1, 2, 3])
    expect(late.client.engine).not.toBeNull()
  })
  it('隊員都準備好，房主才能開戰', async () => {
    const p = await Party.of(3)
    const [host, a, b] = p.rooms
    a.act({a: 'ready', on: true})
    await p.run(200)
    host.act({a: 'start'})
    expect(host.state.phase).toBe('lobby')
    b.act({a: 'ready', on: true})
    await p.run(200)
    // 換了要打的東西就重新確認
    host.act({a: 'select', choice: {mode: 'tower'}})
    await p.run(200)
    host.act({a: 'start'})
    expect(host.state.phase).toBe('lobby')
    await p.fight()
    expect([host.state.phase, host.state.members.some(m => m.ready)]).toEqual(['battle', false])
  })
  it('房主以外的人不能開戰', async () => {
    const p = await Party.of(2)
    p.rooms[1].act({a: 'start'})
    await p.run(300)
    expect(p.rooms[0].state.phase).toBe('lobby')
  })
})
