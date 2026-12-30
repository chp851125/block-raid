import {MAX_PLAYERS} from '../config/app'
import {cleanName} from './nickname'
import {PROTOCOL, type RoomMsg, type RosterEntry} from './protocol'
import type {Connect, RoomConfig, Transport, TransportError} from './transport'

export type CloseReason = 'not-found' | 'wrong-password' | 'room-full' | 'room-taken' | 'connect-failed' | 'relay-failed' | 'version' | 'lost' | 'left'

export const CLOSE_TEXT: Record<CloseReason, string> = {
  'not-found': '找不到房間。請確認房號和密碼都正確，而且房裡還有人',
  'wrong-password': '密碼錯誤，請再確認一次',
  'room-full': `房間已滿（最多 ${MAX_PLAYERS} 人）`,
  'room-taken': '剛好撞到別人的房號，請再建立一次',
  'connect-failed': '找到房間，但網路環境擋住了直接連線，請換個網路再試',
  'relay-failed': '連不上配對伺服器，請檢查網路後再試一次',
  version: '你和房主的遊戲版本不同，請雙方都重新整理網頁',
  lost: '和房間失去連線，請重新加入',
  left: ''
}

export const TIMING = {
  /** 加入後多久找不到房主就放棄 */
  findHostMs: 30_000,
  /** 出現密碼解不開後，再等多久確認不是別人輸錯 */
  passwordGraceMs: 5_000,
  /** 沒入座前重問、入座後心跳的間隔 */
  beatMs: 1_000,
  /** 房主多久沒聲音就換人 */
  hostSilentMs: 6_000,
  /** 玩家多久沒聲音就移出 */
  peerSilentMs: 8_000,
  /** 有人宣告接手時，觀察原房主多久 */
  challengeMs: 2_500
}

type AnyMsg = {t: string; [key: string]: unknown}

export interface SessionEvents {
  onState(state: 'playing' | 'searching' | 'closed', reason?: CloseReason): void
  /** 名單有變。gone 是剛離開的人 */
  onRoster(players: RosterEntry[], gone: number[]): void
  onMessage(msg: AnyMsg, from: RosterEntry | undefined): void
  /** 房主端：有新人入座，該把目前狀態傳給他 */
  onSeated(p: RosterEntry): void
  /** 我接手成為房主 */
  onPromoted(): void
  /** 換了新房主，該把沒確認的事件重送 */
  onNewHost(): void
}

/**
 * 房間流程。連線套件沒有房主概念：開房者自行宣告；房主離開時，
 * 大家依同一份名單算出加入最早的人接手，因此不需要投票。
 */
export class Session {
  state: 'searching' | 'playing' | 'closed' = 'searching'
  /** 我的加入序號，入座前為 0 */
  me = 0
  isHost: boolean
  roster: RosterEntry[] = []
  term = 0
  private hostPeer: string | null = null
  private hostId = 0
  private rid = ''
  private since = Date.now()
  private next = 1
  private transport: Transport
  private beat: ReturnType<typeof setInterval>
  private deadline = Date.now() + TIMING.findHostMs
  private lastError: TransportError | null = null
  /** 最後一次收到各連線訊息的時間 */
  private heard = new Map<string, number>()
  private gone = new Set<string>()
  private challenger: {peer: string; msg: RoomMsg & {t: 'host'}; at: number} | null = null

  constructor(create: boolean, readonly config: RoomConfig, connect: Connect, private events: SessionEvents, private name = '') {
    this.isHost = create
    if (create) {
      this.state = 'playing'
      this.rid = crypto.randomUUID()
      this.term = 1
      this.me = this.hostId = this.next++
      this.roster = [{id: this.me, peer: '', name: cleanName(name)}]
    }
    this.transport = connect(config, {
      onJoin: p => this.peerJoined(p),
      onLeave: p => this.peerLeft(p),
      onMessage: (m, p) => this.message(m as RoomMsg, p),
      onError: e => this.transportError(e)
    })
    this.beat = setInterval(() => this.pulse(), TIMING.beatMs)
  }

  send(msg: AnyMsg, to?: string) {
    if (this.state !== 'closed') this.transport.send(msg, to)
  }
  sendToHost(msg: AnyMsg) {
    if (this.hostPeer) this.send(msg, this.hostPeer)
  }
  private say(msg: RoomMsg, to?: string) {
    this.send(msg, to)
  }

  leave() {
    this.say({t: 'bye'})
    this.close('left')
  }

  private close(reason: CloseReason) {
    if (this.state === 'closed') return
    clearInterval(this.beat)
    this.state = 'closed'
    // 留一點時間讓道別送達
    setTimeout(() => void this.transport.leave(), 200)
    this.events.onState('closed', reason)
  }

  private announce(to?: string) {
    this.say({t: 'host', rid: this.rid, since: this.since, term: this.term, by: this.me}, to)
  }

  /** 每秒一次：心跳、逾時檢查 */
  private pulse() {
    const now = Date.now()
    if (this.state === 'searching') {
      if (now >= this.deadline) return this.giveUp()
      if (this.hostPeer) this.say({t: 'join', v: PROTOCOL, name: this.name}, this.hostPeer)
      else this.say({t: 'who'})
      return
    }
    if (this.isHost) {
      this.announce()
      const silent = this.roster.filter(r => r.id !== this.me && now - (this.heard.get(r.peer) ?? now) > TIMING.peerSilentMs)
      for (const r of silent) this.peerLeft(r.peer)
      return
    }
    this.sendToHost({t: 'hb'})
    if (this.challenger && now - this.challenger.at >= TIMING.challengeMs) this.settleChallenge()
    else if (this.hostPeer && now - (this.heard.get(this.hostPeer) ?? now) > TIMING.hostSilentMs) this.lostHost()
  }

  private giveUp() {
    if (this.lastError === 'wrong-password') this.close('wrong-password')
    else if (this.rid) this.close('lost')
    else if (this.lastError) this.close(this.lastError)
    else this.close('not-found')
  }

  private transportError(e: TransportError) {
    // 已入座的人也會看到別人輸錯密碼，不能因此被踢出
    if (this.state !== 'searching' || this.lastError === 'wrong-password') return
    if (e === 'wrong-password') this.deadline = Math.min(this.deadline, Date.now() + TIMING.passwordGraceMs)
    this.lastError = e
  }

  private peerJoined(peer: string) {
    this.gone.delete(peer)
    if (this.isHost) this.announce(peer)
    else if (this.state === 'searching') this.say({t: 'who'}, peer)
  }

  private peerLeft(peer: string) {
    if (this.state === 'closed') return
    this.gone.add(peer)
    this.heard.delete(peer)
    if (this.isHost) return this.prune()
    if (peer !== this.hostPeer) return
    if (this.state === 'searching') this.hostPeer = null
    else this.lostHost()
  }

  /** 房主端：把離線的人移出名單 */
  private prune() {
    const out = this.roster.filter(r => r.id !== this.me && this.gone.has(r.peer))
    if (!out.length) return
    this.roster = this.roster.filter(r => !out.includes(r))
    this.publish(out.map(r => r.id))
  }

  private publish(goneIds: number[] = []) {
    this.say({t: 'roster', term: this.term, next: this.next, players: this.roster})
    this.events.onRoster(this.roster, goneIds)
  }

  /** 房主不見了：加入最早、還連著的人接手 */
  private lostHost() {
    const old = this.hostId
    if (this.hostPeer) this.gone.add(this.hostPeer)
    this.challenger = null
    this.roster = this.roster.filter(r => r.id !== old && (r.id === this.me || !this.gone.has(r.peer)))
    const heir = this.roster[0]
    if (heir.id === this.me) return this.promote(old)
    this.hostId = heir.id
    this.hostPeer = heir.peer
    // 給接手的人一段時間出聲，沒聲音就再換下一位
    this.heard.set(heir.peer, Date.now())
    this.events.onRoster(this.roster, [old])
  }

  private promote(old: number) {
    this.isHost = true
    this.term++
    this.hostId = this.me
    this.hostPeer = null
    const now = Date.now()
    for (const r of this.roster) this.heard.set(r.peer, now)
    this.announce()
    this.events.onPromoted()
    this.publish([old])
  }

  /** 發現自己其實是被隔開的那一個，或已有更新的房主：退回加入者重新報到 */
  private demote() {
    this.isHost = false
    this.state = 'searching'
    this.me = this.hostId = 0
    this.hostPeer = null
    this.challenger = null
    this.roster = []
    this.deadline = Date.now() + TIMING.findHostMs / 2
    this.events.onState('searching')
    this.say({t: 'who'})
  }

  private accept(msg: RoomMsg & {t: 'host'}, peer: string) {
    const old = this.hostId
    this.challenger = null
    this.hostPeer = peer
    this.hostId = msg.by
    this.term = msg.term
    if (old !== msg.by) {
      const left = this.roster.filter(r => r.id < msg.by && r.id === old).map(r => r.id)
      this.roster = this.roster.filter(r => !left.includes(r.id))
      if (left.length) this.events.onRoster(this.roster, left)
    }
    this.events.onNewHost()
  }

  private settleChallenge() {
    const {peer, msg, at} = this.challenger!
    this.challenger = null
    // 宣告之後原房主仍持續出聲，代表是對方自己斷線
    if ((this.heard.get(this.hostPeer!) ?? 0) > at + TIMING.beatMs) this.say({t: 'still', term: this.term}, peer)
    else this.accept(msg, peer)
  }

  private meetHost(msg: RoomMsg & {t: 'host'}, peer: string) {
    if (this.isHost) {
      if (msg.rid !== this.rid) {
        // 不同人撞房號：先開的留下
        if (msg.since < this.since || (msg.since === this.since && msg.rid < this.rid)) this.close('room-taken')
      } else if (msg.term > this.term || (msg.term === this.term && msg.by < this.me)) this.demote()
      return
    }
    if (this.state === 'searching') {
      if (this.rid && msg.rid === this.rid && msg.term < this.term) return
      this.rid = msg.rid
      this.since = msg.since
      this.term = msg.term
      if (this.hostPeer === peer) return
      this.hostPeer = peer
      this.hostId = msg.by
      this.say({t: 'join', v: PROTOCOL, name: this.name}, peer)
      return
    }
    if (msg.rid !== this.rid || msg.term <= this.term) return
    // 正是我算出來的接手者，或原房主已經不在：直接承認
    if (peer === this.hostPeer || !this.hostPeer) return this.accept(msg, peer)
    if (this.challenger?.peer !== peer) this.challenger = {peer, msg, at: Date.now()}
  }

  private message(msg: RoomMsg, peer: string) {
    if (this.state === 'closed' || typeof msg?.t !== 'string') return
    this.heard.set(peer, Date.now())
    switch (msg.t) {
      case 'who':
        if (this.isHost) this.announce(peer)
        return
      case 'host':
        return this.meetHost(msg, peer)
      case 'join':
        if (this.isHost) this.seat(msg, peer)
        return
      case 'welcome':
        if (peer !== this.hostPeer || this.state === 'playing') return
        this.me = msg.id
        this.state = 'playing'
        this.events.onState('playing')
        return
      case 'reject':
        if (peer === this.hostPeer && this.state === 'searching') this.close(msg.why === 'full' ? 'room-full' : 'version')
        return
      case 'roster': {
        if (peer !== this.hostPeer) return
        const gone = this.roster.filter(r => !msg.players.some(p => p.id === r.id)).map(r => r.id)
        // 房主不知道自己的連線代號，由收到的人補上
        this.roster = msg.players.map(p => (p.id === this.hostId ? {...p, peer} : p))
        this.next = msg.next
        // 名單裡沒有我，代表已被判定離線
        if (this.state === 'playing' && !this.roster.some(r => r.id === this.me)) return this.demote()
        this.events.onRoster(this.roster, gone)
        return
      }
      case 'hb':
        return
      case 'still':
        if (this.isHost && msg.term < this.term) this.demote()
        return
      case 'bye':
        return this.peerLeft(peer)
      default:
        if (this.isHost || peer === this.hostPeer || (msg as AnyMsg).t === 'grid')
          this.events.onMessage(msg, this.roster.find(r => r.peer === peer))
    }
  }

  private seat({v, name}: RoomMsg & {t: 'join'}, peer: string) {
    if (v !== PROTOCOL) return this.say({t: 'reject', why: 'version'}, peer)
    const seated = this.roster.find(r => r.peer === peer)
    // 報到訊息可能重複送達
    if (seated) return this.say({t: 'welcome', id: seated.id}, peer)
    if (this.roster.length >= MAX_PLAYERS) return this.say({t: 'reject', why: 'full'}, peer)
    const p = {id: this.next++, peer, name: cleanName(name)}
    this.gone.delete(peer)
    this.roster.push(p)
    this.say({t: 'welcome', id: p.id}, peer)
    this.publish()
    this.events.onSeated(p)
  }
}
