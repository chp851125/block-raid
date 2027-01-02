import {vi} from 'vitest'
import {Room} from '../src/game/room'
import type {CloseReason} from '../src/net/session'
import {FakeNet} from './fakeNet'

/** 用假網路開一整間房，時間由測試推進 */
export class Party {
  net = new FakeNet()
  rooms: Room[] = []
  closed = new Map<Room, CloseReason>()

  add(create = false, password = 'pass') {
    const r: Room = Room.online(create, {roomId: 'ROOM22', password}, `玩家${this.rooms.length + 1}`, this.net.connect, {
      onChange: () => {},
      onClosed: why => this.closed.set(r, why)
    })
    this.rooms.push(r)
    return r
  }

  async run(ms: number, step = 50) {
    for (let t = 0; t < ms; t += step) {
      await vi.advanceTimersByTimeAsync(step)
      for (const r of this.rooms) if (!this.closed.has(r)) r.update(step)
    }
  }

  /** 開 n 人房並全部入座 */
  static async of(n: number) {
    const p = new Party()
    for (let i = 0; i < n; i++) {
      p.add(i === 0)
      await p.run(100)
    }
    await p.run(1500)
    return p
  }

  /** 房主以外的人都按準備好了 */
  async ready() {
    for (const r of this.rooms) if (!r.isHost && !this.closed.has(r)) r.act({a: 'ready', on: true})
    await this.run(200)
  }

  async fight() {
    await this.ready()
    this.rooms.find(r => r.isHost && !this.closed.has(r))!.act({a: 'start'})
    await this.run(3500)
  }
}
/** 假網路依加入順序給代號 */
export const peerOf = (i: number) => `p${i + 1}`
