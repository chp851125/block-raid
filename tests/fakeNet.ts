import type {Connect, TransportHandlers} from '../src/net/transport'

interface Peer {
  id: string
  password: string
  handlers: TransportHandlers
  muted: boolean
}

/** 記憶體內的假網路：同房號同密碼的人互相看得到。 */
export class FakeNet {
  private rooms = new Map<string, Peer[]>()
  private cuts = new Set<string>()
  private n = 0
  /** 模擬訊息遺失 */
  lose: (msg: {t: string}, from: string) => boolean = () => false

  connect: Connect = ({roomId, password}, handlers) => {
    const me: Peer = {id: `p${++this.n}`, password, handlers, muted: false}
    const peers = this.rooms.get(roomId) ?? []
    this.rooms.set(roomId, peers)
    const others = () => peers.filter(p => p !== me && p.password === password && peers.includes(me) && !this.cuts.has(key(p.id, me.id)))
    queueMicrotask(() => {
      for (const p of peers) if (p.password !== password) p.handlers.onError('wrong-password'), handlers.onError('wrong-password')
      peers.push(me)
      for (const p of others()) p.handlers.onJoin(me.id), handlers.onJoin(p.id)
    })
    return {
      send: (msg, to) => {
        if (me.muted || this.lose(msg as {t: string}, me.id)) return
        const copy = JSON.stringify(msg)
        for (const p of others()) if ((!to || p.id === to) && !p.muted) queueMicrotask(() => peers.includes(p) && p.handlers.onMessage(JSON.parse(copy), me.id))
      },
      leave: async () => this.drop(me.id)
    }
  }

  private find(id: string) {
    for (const peers of this.rooms.values()) {
      const p = peers.find(x => x.id === id)
      if (p) return {peers, p}
    }
    return null
  }

  /** 斷線，其他人會收到離線通知 */
  drop(id: string) {
    const f = this.find(id)
    if (!f) return
    f.peers.splice(f.peers.indexOf(f.p), 1)
    for (const p of f.peers) if (p.password === f.p.password) p.handlers.onLeave(id)
  }

  /** 當機：沒有離線通知，也不再收發 */
  mute(id: string, on = true) {
    this.find(id)!.p.muted = on
  }

  /** 只有兩人之間的連線斷掉 */
  cut(a: string, b: string) {
    this.cuts.add(key(a, b))
    this.find(a)!.p.handlers.onLeave(b)
    this.find(b)!.p.handlers.onLeave(a)
  }
}

const key = (a: string, b: string) => [a, b].sort().join('|')
