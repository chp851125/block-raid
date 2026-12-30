import type {BattleState, Command, EventBody, Fighter, Notice, PlayerEvent} from '../core/battle'
import {Engine} from '../core/engine'
import {settings} from './settings'

/**
 * 玩家端：跑自己的盤面、回報事件、執行房主的命令。
 * 還沒被房主確認的事件會留著，換房主時重送。
 */
export class BattleClient {
  state: BattleState | null = null
  engine: Engine | null = null
  notices: Notice[] = []
  private seq = 0
  private applied = 0
  private seen = 0
  private unacked: PlayerEvent[] = []
  /** 收到最後一份狀態之後經過的時間 */
  private drift = 0

  constructor(public me: number, private send: (ev: PlayerEvent) => void) {}

  get self(): Fighter | undefined {
    return this.state?.fighters.find(f => f.id === this.me)
  }

  /** 推估目前的戰鬥時間 */
  get now() {
    return (this.state?.time ?? 0) + this.drift
  }

  sync(s: BattleState) {
    if (s.id !== this.state?.id) this.begin(s)
    this.state = s
    this.drift = 0
    const f = this.self
    if (f) {
      this.unacked = this.unacked.filter(e => e.seq > f.seq)
      for (const c of f.outbox) if (c.id > this.applied) this.apply(c)
    }
    for (const n of s.notices) if (n.id > this.seen) this.notices.push(n), (this.seen = n.id)
  }

  private begin(s: BattleState) {
    this.seq = this.applied = 0
    this.unacked = []
    this.notices = []
    this.seen = s.noticeId
    this.engine = null
    const f = s.fighters.find(x => x.id === this.me)
    if (!f) return
    // 每個人出塊順序不同，但由同一個種子決定
    const e = (this.engine = new Engine(s.seed ^ Math.imul(this.me + 1, 0x9e3779b1), settings.handling))
    e.onLock = r => this.report({e: 'lock', ...r})
    e.onTopOut = () => this.report({e: 'topout'})
  }

  report(body: EventBody) {
    const ev: PlayerEvent = {seq: ++this.seq, ack: this.applied, ...body}
    this.unacked.push(ev)
    this.send(ev)
  }

  /** 換了房主：把還沒確認的事件再送一次 */
  resend() {
    for (const e of this.unacked) this.send(e)
  }

  private apply(c: Command) {
    this.applied = c.id
    const e = this.engine
    if (!e) return
    if (c.k === 'garbage') e.pending.push(...c.rows)
  }

  update(dt: number) {
    const {engine: e, state: s, self: f} = this
    if (!s || !e || !f) return
    this.drift = Math.min(this.drift + dt, 500)
    e.handling = settings.handling
    e.holdLocked = f.lockUntil > this.now
    if (s.result === 'none' && this.now >= 0) e.update(dt)
  }

  get canPlay() {
    return !!this.engine && this.state?.result === 'none' && this.now >= 0
  }

  get blind() {
    return (this.self?.blindUntil ?? -1e9) > this.now
  }
}
