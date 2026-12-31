import {FEAT} from '../config/balance'
import type {BattleState, Command, EventBody, Fighter, Notice, PlayerEvent} from '../core/battle'
import {Engine} from '../core/engine'
import {BOMB} from '../core/garbage'
import {layoutGrid} from '../core/layout'
import {RESCUE} from '../core/rescue'
import {canUseSkill, supportTarget} from '../core/skills'
import {twistTempo} from '../core/twists'
import {characterOf} from '../data/characters'
import {settings} from './settings'

const HISTORY = 80
/** 事件多久沒被處理就重送 */
const RESEND_MS = 700

/**
 * 玩家端：跑自己的盤面、回報事件、執行房主的命令。
 * 最近的事件會留著：換房主或漏接時，從房主還沒處理的那一號開始重送。
 */
export class BattleClient {
  state: BattleState | null = null
  engine: Engine | null = null
  notices: Notice[] = []
  /** 選好的支援對象，null 表示交給預設 */
  want: number | null = null
  private cast = false
  private seq = 0
  private applied = 0
  private seen = 0
  private history: PlayerEvent[] = []
  private staleT = 0
  private stuckT = 0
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
      for (const c of f.outbox) if (c.id > this.applied) this.apply(c)
    } else this.engine = null
    for (const n of s.notices) if (n.id > this.seen) this.notices.push(n), (this.seen = n.id)
  }

  private begin(s: BattleState) {
    this.seq = this.applied = 0
    this.cast = false
    this.spent.clear()
    this.history = []
    this.staleT = 0
    this.notices = []
    this.seen = s.noticeId
    this.engine = null
    const f = s.fighters.find(x => x.id === this.me)
    if (!f) return
    // 每個人出塊順序不同，但由同一個種子決定
    const e = (this.engine = new Engine(s.seed ^ Math.imul(this.me + 1, 0x9e3779b1), settings.handling, layoutGrid(s.layout)))
    e.onLock = r => this.report({e: 'lock', ...r})
    e.onTopOut = () => this.report({e: 'topout'})
  }

  report(body: EventBody) {
    const ev: PlayerEvent = {seq: ++this.seq, ack: this.applied, ...body}
    this.history.push(ev)
    if (this.history.length > HISTORY) this.history.shift()
    this.send(ev)
  }

  /** 把房主還沒處理的事件再送一次；新房主的狀態可能比舊的早一點，所以依他的進度算 */
  resend() {
    this.staleT = 0
    const done = this.self?.seq ?? Infinity
    for (const e of this.history) if (e.seq > done) this.send(e)
  }

  /** 會支援到誰；不是提燈修士就沒有對象 */
  get aid(): number | null {
    const f = this.self
    return f && this.state && characterOf(f.char).skill.id === 'support' ? supportTarget(this.state.fighters, f.id, this.want) : null
  }

  /** 換下一位站著的隊友 */
  cycleAid() {
    const ids = this.state?.fighters.filter(f => f.id !== this.me && f.status === 'alive').map(f => f.id) ?? []
    if (ids.length) this.want = ids[(ids.indexOf(this.aid ?? -1) + 1) % ids.length]
  }

  useSkill() {
    if (!this.canPlay || this.cast || !canUseSkill(this.self)) return
    this.cast = true
    this.report({e: 'skill', target: this.aid})
  }

  /** 哪些道具格已送出，等房主確認 */
  private spent = new Set<number>()

  useItem(slot: number) {
    const item = this.self?.items[slot]
    if (!this.canPlay || !item || item === 'phoenix' || this.spent.has(slot)) return
    // 盤面上沒有炸彈就不要浪費引信
    if (item === 'fuse' && !this.engine!.grid.some(r => r.includes(BOMB))) return
    this.spent.add(slot)
    this.report({e: 'item', slot})
  }

  private apply(c: Command) {
    this.applied = c.id
    const e = this.engine
    if (!e) return
    if (c.k === 'garbage') e.pending.push(...c.rows)
    else if (c.k === 'revive') e.revive(c.rows)
    else if (c.k === 'sweep') e.sweep(c.rows)
    else if (c.k === 'mine') e.mine(c.rows)
    else if (c.k === 'fuse') e.fuse()
    else if (c.k === 'rocks') e.rocks(c.cols)
    else if (c.k === 'force') e.forceNext(c.count, c.piece)
  }

  update(dt: number) {
    const {engine: e, state: s, self: f} = this
    if (!s || !e || !f) return
    this.drift = Math.min(this.drift + dt, 500)
    this.staleT = f.seq < this.seq ? this.staleT + dt : 0
    if (this.staleT > RESEND_MS) this.resend()
    e.handling = settings.handling
    e.guarded = f.guardUntil > this.now
    // 換房主時狀態可能倒退一點點：房主認定我還活著，盤面卻停住，就自己復活
    this.stuckT = e.over && f.status === 'alive' && f.seq >= this.seq ? this.stuckT + dt : 0
    if (this.stuckT > RESEND_MS) e.revive(RESCUE.clearRows)
    e.holdLocked = f.lockUntil > this.now || s.twists.includes('seal')
    const tempo = twistTempo(s.twists, f.stats.lines)
    e.tempo = f.weightUntil > this.now ? {...tempo, gravity: tempo.gravity / FEAT.weight} : tempo
    if (this.canPlay) e.update(dt)
  }

  get canPlay() {
    return !!this.engine && this.self?.status === 'alive' && this.state?.result === 'none' && this.now >= 0
  }

  /** 被迷霧籠罩，看不到落點 */
  get hazy() {
    return (this.self?.hazeUntil ?? -1e9) > this.now
  }

  get blind() {
    return (this.self?.blindUntil ?? -1e9) > this.now
  }
}
