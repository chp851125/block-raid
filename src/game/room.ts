import {Battle, createBattle, type BattleState, type PlayerEvent} from '../core/battle'
import {cellsOf, HIDDEN, stackHeight, VISIBLE} from '../core/board'
import {buy, cleanLooks, consume, equip, newPurse, wear} from '../core/shop'
import {award, tally} from '../core/feats'
import {newSpeedRecord, type SpeedRecord} from '../core/speed'
import {advance, checkpoint, newProgress, remaining, reward, specOf, startOf, validChoice} from '../core/modes'
import {newSeed} from '../core/rng'
import type {Connect, RoomConfig} from '../net/transport'
import {Session, type CloseReason} from '../net/session'
import {CHARACTERS, isCharacter} from '../data/characters'
import {STAGES} from '../data/stages'
import {BattleClient} from './battleClient'
import type {Member, RoomAction, RoomState} from './roomState'
import {newProfile} from './save'

/** 房主多久廣播一次戰鬥狀態 */
const SYNC_MS = 100
/** 多久傳一次自己的盤面縮圖 */
const GRID_MS = 200
/** 分出勝負後停留多久才進結算 */
const RESULT_MS = 2600

export interface RoomEvents {
  onChange(): void
  onClosed(reason: CloseReason): void
  /** 不在結算時達成成就（買外觀、讀到舊進度） */
  onFeats?(ids: string[]): void
}

type Msg =
  | {t: 'room'; s: RoomState}
  | {t: 'battle'; s: BattleState}
  | {t: 'act'; a: RoomAction}
  | {t: 'ev'; ev: PlayerEvent}
  | {t: 'grid'; d: string; h: number}

export interface Thumbnail {
  cells: string
  height: number
}

/**
 * 一個遊玩房間。單人與多人用同一套流程，單人只是沒有連線。
 * 房主執行 Battle 與房間規則並廣播完整狀態，其他人只保留最後一份，接手時直接用。
 */
export class Room {
  state: RoomState = {phase: 'lobby', members: [], choice: {mode: 'stage', stage: 0}, progress: newProgress(), run: {seed: 0, floor: 1, used: []}, earned: 0, feats: null, fresh: [], paused: false, rounds: 0}
  battle: Battle | null = null
  client: BattleClient
  session: Session | null = null
  ready = false
  /** 隊友盤面縮圖：cells 每格一個數字，height 是堆疊高度（不含正在落下的方塊） */
  grids = new Map<number, Thumbnail>()
  /** 速度挑戰的個人最佳，只有單人的成就會看 */
  private speed = newSpeedRecord()
  private syncT = 0
  private gridT = 0
  private endT = 0
  private dirty = false
  private lastGrid = ''

  private constructor(private events: RoomEvents) {
    this.client = new BattleClient(0, ev => this.sendEvent(ev))
  }

  static solo(name: string, events: RoomEvents, profile = newProfile()) {
    const r = new Room(events)
    r.ready = true
    r.client.me = 1
    r.state.members = [{id: 1, name, char: profile.char, purse: structuredClone(profile.purse)}]
    r.state.progress = {...profile.progress}
    r.state.choice = {mode: 'stage', stage: profile.progress.stage}
    r.state.feats = structuredClone(profile.feats)
    r.speed = profile.speed
    // 有成就之前的進度也算數
    r.checkFeats()
    return r
  }

  static online(create: boolean, config: RoomConfig, name: string, connect: Connect, events: RoomEvents) {
    const r = new Room(events)
    const s = new Session(create, config, connect, {
      onState: (state, reason) => {
        if (state === 'closed') return events.onClosed(reason!)
        r.ready = state === 'playing'
        r.client.me = s.me
        // 退回等待入座：手上的戰鬥已經不是正式的那一份
        if (state === 'searching') r.battle = null
        events.onChange()
      },
      onRoster: (_players, gone) => r.rosterChanged(gone),
      onMessage: (m, from) => r.message(m as Msg, from?.id),
      onSeated: p => {
        r.publish()
        if (r.battle) s.send({t: 'battle', s: r.battle.s}, p.peer)
      },
      onPromoted: () => r.takeOver(),
      onNewHost: () => r.client.resend()
    }, name)
    r.session = s
    if (create) {
      r.ready = true
      r.client.me = s.me
      r.rosterChanged([])
    }
    return r
  }

  get me() {
    return this.client.me
  }
  get isHost() {
    return !this.session || this.session.isHost
  }
  get solo() {
    return !this.session
  }

  leave() {
    if (this.isHost) this.settle()
    this.session?.leave()
  }

  /* ---------- 傳送 ---------- */

  act(a: RoomAction) {
    if (this.isHost) this.perform(this.me, a)
    else this.session!.sendToHost({t: 'act', a})
  }

  private sendEvent(ev: PlayerEvent) {
    if (this.isHost) this.battle?.receive(this.me, ev)
    else this.session!.sendToHost({t: 'ev', ev})
  }

  /** 房主端：房間狀態有變，通知所有人 */
  private publish() {
    this.session?.send({t: 'room', s: this.state})
    this.events.onChange()
  }

  private message(m: Msg, from: number | undefined) {
    if (from === undefined) return
    if (m.t === 'grid') {
      if (typeof m.d === 'string' && /^\d{200}$/.test(m.d)) this.grids.set(from, {cells: m.d, height: +m.h || 0})
    } else if (this.isHost) {
      if (m.t === 'act') this.perform(from, m.a)
      else if (m.t === 'ev') this.battle?.receive(from, m.ev), (this.dirty = true)
    } else if (m.t === 'room') {
      this.state = m.s
      this.events.onChange()
    } else if (m.t === 'battle') {
      this.battle = new Battle(m.s)
      this.client.sync(m.s)
    }
  }

  /* ---------- 房主 ---------- */

  private rosterChanged(gone: number[]) {
    for (const id of gone) this.grids.delete(id)
    if (this.isHost) {
      for (const id of gone) this.battle?.leave(id)
      const roster = this.session!.roster
      this.state.members = roster.map(r => this.state.members.find(m => m.id === r.id) ?? this.newMember(r.id, r.name))
      this.dirty = true
      this.publish()
    } else this.events.onChange()
  }

  private newMember(id: number, name: string) {
    return {id, name: name || `遠征者 ${id}`, char: CHARACTERS[(id - 1) % CHARACTERS.length].id, purse: newPurse()}
  }

  /** 接手成為房主：直接用最後收到的狀態往下跑 */
  private takeOver() {
    this.client.resend()
    this.dirty = true
  }

  private perform(who: number, a: RoomAction) {
    const s = this.state
    const member = s.members.find(m => m.id === who)
    if (!member) return
    const byHost = who === this.me
    const allReady = s.members.every(m => m.id === who || m.ready)
    if (a.a === 'select' && byHost && s.phase === 'lobby' && validChoice(a.choice, s.progress.floor)) {
      s.choice = a.choice
      // 換了要打的東西，重新確認
      this.unready()
    } else if (a.a === 'ready' && !byHost && s.phase !== 'battle') member.ready = !!a.on
    else if (a.a === 'char' && s.phase === 'lobby' && isCharacter(a.char)) member.char = a.char
    else if ((s.phase !== 'battle' || a.a === 'bring') && this.shop(member, a)) this.checkFeats()
    else if (a.a === 'start' && byHost && allReady && s.phase === 'lobby') this.newRun()
    else if (a.a === 'next' && byHost && allReady && s.phase === 'result') this.next()
    else if (a.a === 'pause' && byHost && s.phase === 'battle' && this.battle?.s.result === 'none') s.paused = !!a.on
    else if (a.a === 'restart' && byHost && s.phase === 'battle' && this.battle?.s.result === 'none') {
      this.settle()
      this.newRun()
    } else if (a.a === 'quit' && s.phase === 'battle' && this.battle) this.quit(who)
    else if (a.a === 'lobby' && byHost) {
      this.settle()
      s.paused = false
      s.phase = 'lobby'
      this.battle = null
      this.unready()
    } else return
    this.publish()
  }

  /** 錢包相關的要求，回傳是不是這一類 */
  private shop(m: Member, a: RoomAction): boolean {
    if (a.a === 'buy') buy(m.purse, a.key)
    else if (a.a === 'equip') equip(m.purse, a.items, this.solo)
    else if (a.a === 'wear') wear(m.purse, a.key)
    else if (a.a === 'bring') {
      Object.assign(m.purse, cleanLooks([...m.purse.owned, ...(Array.isArray(a.owned) ? a.owned : [])], a.look))
      if (isCharacter(a.char)) m.char = a.char
    } else return false
    return true
  }

  /** 戰鬥以外的成就檢查 */
  private checkFeats() {
    const ids = this.claim()
    if (ids.length) this.events.onFeats?.(ids)
  }
  private claim() {
    const {feats, progress, members} = this.state
    return feats ? award({feats, progress, purse: members[0].purse, speed: this.speed, last: null}) : []
  }
  /** 速度挑戰的最佳成績更新了，回傳新達成的成就 */
  raced(best: SpeedRecord): string[] {
    this.speed = best
    return this.claim()
  }

  /** 把這場用掉的道具從庫存扣掉；中途離開也會扣，重複呼叫不會多扣 */
  private settle() {
    for (const f of this.battle?.s.fighters ?? []) {
      const m = this.state.members.find(x => x.id === f.id)
      if (m) consume(m.purse, f.used.splice(0), this.solo)
    }
  }

  /** 中途退出：移出戰鬥但留在房間；用掉的道具與技能照算 */
  private quit(who: number) {
    const b = this.battle!
    this.settle()
    if (b.fighter(who)?.skill === false) this.state.run.used.push(who)
    b.leave(who)
    this.client.sync(b.s)
    // 暫停中不會定期廣播，直接送一次
    this.session?.send({t: 'battle', s: b.s})
  }

  private unready() {
    for (const m of this.state.members) m.ready = false
  }

  /** 開始新的一趟：技能次數重算，爬塔從第 1 層開始 */
  private newRun() {
    this.state.run = {seed: newSeed(), floor: startOf(this.state.choice), used: []}
    this.start()
  }

  private next() {
    const {choice, run} = this.state
    if (this.battle?.s.result !== 'won') return this.newRun()
    if (choice.mode === 'tower') {
      run.floor++
      return this.start()
    }
    if (choice.mode === 'stage') this.state.choice = {mode: 'stage', stage: Math.min(STAGES.length - 1, choice.stage + 1)}
    this.newRun()
  }

  private start() {
    const s = this.state
    const spec = specOf(s.choice, s.run.floor, s.run.seed)
    this.battle = new Battle(createBattle(`${newSeed()}-${++s.rounds}`, newSeed(), spec, s.members.map(m => ({id: m.id, name: m.name, char: m.char, skill: !s.run.used.includes(m.id), items: m.purse.loadout}))))
    this.grids.clear()
    this.unready()
    this.endT = 0
    s.paused = false
    s.phase = 'battle'
    this.dirty = true
  }

  /* ---------- 每幀 ---------- */

  get paused() {
    return this.state.phase === 'battle' && this.state.paused
  }

  update(dt: number) {
    if (this.paused) return this.client.engine?.releaseAll()
    if (this.isHost && this.battle && this.state.phase === 'battle') this.runBattle(dt)
    this.client.update(dt)
    this.shareGrid(dt)
  }

  private runBattle(dt: number) {
    const b = this.battle!
    // 背景分頁恢復時一次補很多時間，切成小段才不會漏掉預警
    for (let left = dt; left > 0; left -= 100) b.tick(Math.min(100, left))
    this.client.sync(b.s)
    this.syncT += dt
    if (this.dirty || this.syncT >= SYNC_MS) {
      this.syncT = 0
      this.dirty = false
      this.session?.send({t: 'battle', s: b.s})
    }
    if (b.s.result !== 'none' && (this.endT += dt) >= RESULT_MS) {
      this.finish()
    }
  }

  private finish() {
    const s = this.state
    const ready = !s.run.used.includes(this.me)
    s.run.used = [...new Set([...s.run.used, ...this.battle!.s.fighters.filter(f => !f.skill).map(f => f.id)])]
    const {result, fighters} = this.battle!.s
    const spec = specOf(s.choice, s.run.floor, s.run.seed)
    const won = result === 'won'
    this.settle()
    // 全隊每人一樣多；沒參戰的人沒有
    s.earned = reward(s.choice, spec, s.run.floor, won, remaining(this.battle!.s, spec))
    for (const m of s.members) if (fighters.some(f => f.id === m.id)) m.purse.coins += s.earned
    if (won) advance(s.progress, s.choice, s.run.floor)
    // 之後失敗、重來或回選關，都接著這趟最近的起點
    if (won && s.choice.mode === 'tower') s.choice = {mode: 'tower', start: Math.max(startOf(s.choice), checkpoint(s.run.floor))}
    const me = this.battle!.fighter(this.me)
    if (s.feats && me) {
      const last = {battle: this.battle!.s, me, choice: s.choice, won}
      tally(s.feats, last, ready)
      s.fresh = award({feats: s.feats, progress: s.progress, purse: s.members[0].purse, speed: this.speed, last})
    }
    s.phase = 'result'
    this.publish()
  }

  private shareGrid(dt: number) {
    const e = this.client.engine
    if (!e || (this.gridT += dt) < GRID_MS) return
    this.gridT = 0
    const rows = e.grid.slice(HIDDEN).map(r => [...r])
    if (e.active) for (const [x, y] of cellsOf(e.active)) if (y >= HIDDEN && y < HIDDEN + VISIBLE) rows[y - HIDDEN][x] = e.active.piece
    const d = rows.map(r => r.join('')).join('')
    if (d === this.lastGrid) return
    this.lastGrid = d
    const h = stackHeight(e.grid)
    this.grids.set(this.me, {cells: d, height: h})
    this.session?.send({t: 'grid', d, h})
  }
}
