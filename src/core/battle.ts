import {COUNTDOWN_MS, DAMAGE, DIFFICULTIES, FEAT, FLEE_LINE, PACE, STAGE, TWIST, type Difficulty} from '../config/balance'
import {CHARACTERS} from '../data/characters'
import {layoutOf, type LayoutId} from '../data/layouts'
import type {OmenId} from '../data/omens'
import type {Flee} from '../data/stages'
import type {TwistId} from '../data/twists'
import type {BossDef, MoveDef, PhaseDef, Weakness} from '../data/types'
import {addThreat, clearThreat, decay, focus, newAggro, resetAggro, type AggroState} from './aggro'
import {cleanLock, newChain, strike, type Chain} from './damage'
import type {LockResult} from './engine'
import {foeOf} from './foe'
import {rollGarbage, type GarbageRow} from './garbage'
import {COLS} from './board'
import {S, Z, type Piece} from './pieces'
import {rand, randInt, shuffle, type RngState} from './rng'
import {contribute, dequeue, enqueue, newRescue, RESCUE, rescueNeed, type RescueState} from './rescue'
import {hpMultiplier, rescale} from './scaling'
import {boosted, phoenix, useItem} from './items'
import {absorb, power, useSkill} from './skills'
import {movesOf, patternOf} from './pattern'
import {stancePower} from './stance'
import {pickTargets} from './targeting'
import {twistCd, twistDamage, twistRows} from './twists'

/** 房主要玩家盤面執行的事；有流水號，換房主也不會漏做或重做。 */
export type Command = {id: number} & CommandBody
export type CommandBody = {k: 'garbage'; rows: GarbageRow[]} | {k: 'revive' | 'sweep' | 'mine'; rows: number} | {k: 'fuse'} | {k: 'rocks'; cols: number[]} | {k: 'force'; count: number; piece: Piece}

/** 玩家回報給房主的事件；seq 連號，房主依此去除重複。 */
export type PlayerEvent = {seq: number; ack: number} & EventBody
export type EventBody = ({e: 'lock'} & LockResult) | {e: 'topout'} | {e: 'skill'; target: number | null} | {e: 'item'; slot: number}

/** 給畫面與音效的戰況，保留最近幾筆 */
export type Notice = {id: number} & NoticeBody
export type NoticeBody =
  | {n: 'damage'; who: number; amount: number; /** 其中多少是全消追加的 */ bonus: number; r: LockResult; combo: number; streak: number}
  | {n: 'attack'; move: string; targets: number[]}
  | {n: 'phase'; name: string}
  /** 蓄力被打斷、結界被打破 */
  | {n: 'broke'; move: string}
  | {n: 'shatter'}
  | {n: 'down'; who: number}
  | {n: 'revive'; who: number}
  | {n: 'mark'; who: number; rows: number}
  | {n: 'unmark'; who: number}
  /** 詛咒：解開、應驗 */
  | {n: 'lifted'; who: number}
  | {n: 'cursed'; who: number; rows: number}
  | {n: 'dead'; who: number}
  | {n: 'skill'; who: number; target: number}
  | {n: 'block'; move: string}
  | {n: 'item'; who: number; item: string}

export interface Stats {
  damage: number
  lines: number
  bombs: number
  quads: number
  tspins: number
  /** 全消次數 */
  perfects: number
  maxCombo: number
  maxStreak: number
  pieces: number
  downs: number
  garbage: number
  /** 救援貢獻行數 */
  rescue: number
  /** 成功躲過點名的次數 */
  escapes: number
}
export const newStats = (): Stats => ({damage: 0, lines: 0, bombs: 0, quads: 0, tspins: 0, perfects: 0, maxCombo: 0, maxStreak: 0, pieces: 0, downs: 0, garbage: 0, rescue: 0, escapes: 0})

export interface Fighter {
  id: number
  name: string
  char: string
  /** 這一局的技能還能不能用 */
  skill: boolean
  rageUntil: number
  veilUntil: number
  /** 帶進場的道具，用掉的變成空字串 */
  items: string[]
  /** 用掉、還沒從庫存扣除的道具 */
  used: string[]
  /** 怒火藥水剩幾次 */
  boost: number
  /** 免疫干擾到什麼時候 */
  calmUntil: number
  status: 'alive' | 'down' | 'dead'
  chain: Chain
  /** 已處理到第幾號事件 */
  seq: number
  cmdId: number
  outbox: Command[]
  blindUntil: number
  lockUntil: number
  hazeUntil: number
  weightUntil: number
  /** 詛咒：時限前要消掉 left 行，否則收 rows 行垃圾 */
  curse: {left: number; until: number; rows: number} | null
  /** 復活保護：不會被攻擊，垃圾行也不會升上來 */
  guardUntil: number
  /** 永久陣亡點名：時限前要消掉 left 行 */
  mark: {left: number; until: number} | null
  stats: Stats
}

export interface Enemy {
  boss: string
  difficulty: Difficulty
  /** 關卡或樓層的額外倍率 */
  mul: {hp: number; cd: number; rows: number}
  hp: number
  maxHp: number
  phase: number
  turn: number
  move: string
  /** 距離下次出手 */
  timer: number
  total: number
  /** 進入預警後才鎖定 */
  targets: number[] | null
  /** 攻擊倒數暫停到什麼時候 */
  frozenUntil: number
  /** 上次受傷的時間，「癒合」規則用 */
  hurtAt: number
  /** 會用到第幾階的進階招式 */
  tier: number
  /** 再消幾行就能打斷目前的蓄力，0 表示不能打斷 */
  breaks: number
  /** 結界還要消幾行才破，0 表示沒有結界 */
  ward: number
  wardUntil: number
  thornsUntil: number
  frenzyUntil: number
  stance: {want: Weakness; until: number} | null
}

/** 整場戰鬥的純資料；房主持續廣播，任何人都能接手。 */
export interface BattleState {
  id: string
  seed: number
  time: number
  result: 'none' | 'won' | 'lost'
  enemy: Enemy
  /** 連戰中還沒登場的敵人 */
  queue: string[]
  /** 這場的關卡規則 */
  twists: TwistId[]
  /** 開場時每個人盤面上已經有的方塊，null 是空盤面 */
  layout: LayoutId | null
  /** 這一章的異象 */
  omen: OmenId | null
  /** 逃離關的時限；敵人的血量代表剩下的路程 */
  flee: Flee | null
  fighters: Fighter[]
  rescue: RescueState
  aggro: AggroState
  /** 還沒用掉的護盾，各自的到期時間 */
  shields: number[]
  rng: RngState
  notices: Notice[]
  noticeId: number
}

export interface EnemySpec {
  boss: string
  difficulty?: Difficulty
  mul?: Partial<Enemy['mul']>
  then?: string[]
  twists?: TwistId[]
  layout?: LayoutId
  omen?: OmenId
  flee?: Flee
  tier?: number
}
export interface Entrant {
  id: number
  name: string
  char?: string
  /** 爬塔整趟只能用一次技能，用過就帶 false 進下一層 */
  skill?: boolean
  items?: string[]
}

const NOTICE_KEEP = 24
/** 倒數期間時間是負的，所以「沒有效果」要用很早的時間表示 */
const LONG_AGO = -1e9

export function createBattle(id: string, seed: number, spec: EnemySpec, entrants: Entrant[]): BattleState {
  const difficulty = spec.difficulty ?? 'normal'
  const mul = {hp: 1, cd: 1, rows: 1, ...spec.mul}
  const s: BattleState = {
    id,
    seed,
    time: -COUNTDOWN_MS,
    result: 'none',
    enemy: {boss: spec.boss, difficulty, mul, hp: 0, maxHp: 0, phase: 0, turn: 0, move: '', timer: 0, total: 0, targets: null, frozenUntil: LONG_AGO, hurtAt: 0, tier: spec.tier ?? 0, breaks: 0, ward: 0, wardUntil: LONG_AGO, thornsUntil: LONG_AGO, frenzyUntil: LONG_AGO, stance: null},
    queue: [...(spec.then ?? [])],
    twists: [...(spec.twists ?? [])],
    layout: spec.layout ?? null,
    omen: spec.omen ?? null,
    flee: spec.flee ?? null,
    fighters: entrants.map(e => ({
      id: e.id,
      name: e.name,
      char: e.char ?? CHARACTERS[0].id,
      skill: e.skill ?? true,
      rageUntil: LONG_AGO,
      veilUntil: LONG_AGO,
      items: [...(e.items ?? [])],
      used: [],
      boost: 0,
      calmUntil: LONG_AGO,
      status: 'alive',
      chain: newChain(),
      seq: 0,
      cmdId: 0,
      outbox: [],
      blindUntil: LONG_AGO,
      lockUntil: LONG_AGO,
      hazeUntil: LONG_AGO,
      weightUntil: LONG_AGO,
      curse: null,
      guardUntil: LONG_AGO,
      mark: null,
      stats: newStats()
    })),
    rescue: newRescue(),
    aggro: newAggro(),
    shields: [],
    rng: {s: seed},
    notices: [],
    noticeId: 0
  }
  const b = new Battle(s)
  b.enter(spec.boss)
  if (s.layout && layoutOf(s.layout).broken) (s.enemy.timer += STAGE.brokenGrace), (s.enemy.total += STAGE.brokenGrace)
  if (s.twists.includes('rubble')) for (const f of s.fighters) b.litter(f, TWIST.rubbleRows)
  return s
}

/** 戰鬥規則。只由目前的房主執行，所有狀態都在 s 裡。 */
export class Battle {
  constructor(readonly s: BattleState) {}

  /** 連戰會換敵人，所以每次都看目前是誰 */
  get def(): BossDef {
    return this.foe(this.s.enemy.boss)
  }

  foe(id: string) {
    return foeOf(id, this.s.omen, this.s.enemy.difficulty)
  }

  /** 敵人登場：滿血、從第一階段開始 */
  enter(boss: string) {
    const {s} = this
    const e = s.enemy
    e.boss = boss
    e.phase = e.turn = 0
    e.hp = e.maxHp = this.hpOf(boss)
    e.ward = 0
    e.wardUntil = e.thornsUntil = e.frenzyUntil = LONG_AGO
    e.stance = null
    e.hurtAt = Math.max(0, s.time)
    e.frozenUntil = LONG_AGO
    this.nextMove()
  }

  /** 某隻敵人在這場的滿血 */
  hpOf(boss: string) {
    const {fighters, enemy} = this.s
    const def = this.foe(boss)
    return Math.round(def.hp * PACE.hp * hpMultiplier(fighters.length, def.hpMult) * DIFFICULTIES[enemy.difficulty].hp * enemy.mul.hp)
  }

  /** 結界與打斷需要的行數，人多就多 */
  linesFor(n: number) {
    return Math.round(n * (1 + FEAT.perAlly * (this.s.fighters.length - 1)))
  }
  get warded() {
    return this.s.enemy.ward > 0 && this.s.enemy.wardUntil > this.s.time
  }

  /** 逃離關還要消幾行、剩多少時間；now 是目前的戰鬥時間 */
  fleeLeft(now = this.s.time) {
    const {flee, enemy} = this.s
    return flee && {lines: Math.ceil(enemy.hp / FLEE_LINE), total: Math.ceil(enemy.maxHp / FLEE_LINE), ms: Math.max(0, flee.ms - Math.max(0, now))}
  }

  /** 目前架式的弱點，沒有架式是 null */
  get stance() {
    const {stance} = this.s.enemy
    return stance && stance.until > this.s.time ? stance.want : null
  }

  /** 送垃圾行給一個人 */
  litter(f: Fighter, rows: number) {
    f.stats.garbage += rows
    this.command(f, {k: 'garbage', rows: rollGarbage(this.s.rng, rows)})
  }

  get phase(): PhaseDef {
    return this.def.phases[this.s.enemy.phase]
  }
  get move(): MoveDef {
    return this.def.moves[this.s.enemy.move]
  }
  fighter(id: number) {
    return this.s.fighters.find(f => f.id === id)
  }

  notify(n: NoticeBody) {
    this.s.notices.push({id: ++this.s.noticeId, ...n})
    if (this.s.notices.length > NOTICE_KEEP) this.s.notices.shift()
  }

  command(f: Fighter, c: CommandBody) {
    f.outbox.push({id: ++f.cmdId, ...c})
  }

  /** 可以被攻擊選中的人；遁影只躲得過單體與隨機攻擊 */
  eligible(all = false) {
    const t = this.s.time
    return this.s.fighters.filter(f => f.status === 'alive' && f.guardUntil <= t && (all || f.veilUntil <= t)).map(f => f.id)
  }

  tick(dt: number) {
    const s = this.s
    if (s.result !== 'none') return
    const before = s.time
    s.time += dt
    if (s.time <= 0) return
    this.expireMarks()
    this.expireCurses()
    this.advance(before < 0 ? s.time : dt)
    this.judge()
  }

  private advance(dt: number) {
    const e = this.s.enemy
    decay(this.s.aggro, dt, this.def.aggro?.decay)
    this.hated()
    this.mend(dt)
    if (e.frozenUntil > this.s.time) return
    e.timer -= dt
    if (!e.targets && e.timer <= this.move.windup) this.aim()
    if (e.timer <= 0) {
      this.hit()
      this.nextMove()
    }
  }

  /** 「癒合」：一陣子沒受傷，每滿一秒回一點血 */
  private mend(dt: number) {
    const {time, enemy, twists} = this.s
    if (!twists.includes('regen') || time - enemy.hurtAt < TWIST.regenMs) return
    const ticks = Math.floor(time / 1000) - Math.floor((time - dt) / 1000)
    if (ticks > 0) this.heal(TWIST.regenRatio * ticks)
  }

  /** 目前的仇恨目標 */
  private hated() {
    return focus(this.s.aggro, this.eligible(), this.def.aggro?.switchRatio)
  }

  /** 這隻 BOSS 有沒有仇恨招式，畫面據此決定要不要標示仇恨目標 */
  get usesAggro() {
    return movesOf(this.def, this.s.enemy.tier).some(([, m]) => m.target.type === 'aggro')
  }

  private aim() {
    const e = this.s.enemy
    e.breaks = this.linesFor(this.move.breakable ?? 0)
    e.targets = pickTargets(this.move.target, this.eligible(this.move.target.type === 'all'), this.s.fighters.length, this.hated(), this.s.rng)
  }

  /** 依目前階段選下一招並重設 CD */
  nextMove(forced?: string) {
    const e = this.s.enemy
    const p = patternOf(this.def, e.phase, e.tier)
    if (forced) e.move = forced
    else if (p.type === 'sequence') e.move = p.moves[e.turn++ % p.moves.length]
    else {
      const entries = Object.entries(p.weights)
      let roll = rand(this.s.rng) * entries.reduce((n, [, w]) => n + w, 0)
      e.move = (entries.find(([, w]) => (roll -= w) < 0) ?? entries[0])[0]
    }
    const cd = this.def.cd * (this.phase.cd ?? 1) * (this.move.cd ?? 1) * DIFFICULTIES[e.difficulty].cd * e.mul.cd * PACE.cd * (PACE.party[this.s.fighters.length - 1] ?? 1) * twistCd(this.s.twists, this.s.time) * (e.frenzyUntil > this.s.time ? FEAT.frenzyCd : 1)
    e.total = e.timer = Math.max(cd, this.move.windup + 500)
    e.targets = null
    e.breaks = 0
  }

  /** 這招實際的垃圾行數，單體與全體強度分開調 */
  rowsOf(rows: number, move = this.move) {
    const e = this.s.enemy
    const power = this.def.power?.[move.target.type === 'all' ? 'all' : 'single'] ?? 1
    return Math.max(1, Math.round(rows * power * (this.phase.power ?? 1) * PACE.rows * DIFFICULTIES[e.difficulty].rows * e.mul.rows * twistRows(this.s.twists)))
  }

  private hit() {
    const {s, move} = this
    const ok = new Set(this.eligible(move.target.type === 'all'))
    const targets = (s.enemy.targets ?? []).filter(id => ok.has(id))
    if (targets.length && absorb(this)) return this.notify({n: 'block', move: move.name})
    this.notify({n: 'attack', move: move.name, targets})
    for (const id of targets) this.affect(this.fighter(id)!, move)
    this.empower(move)
    if (move.effects.some(fx => fx.type === 'aggroReset')) resetAggro(s.aggro)
  }

  /** 對自己的效果，不必命中任何人 */
  private empower(move: MoveDef) {
    const {time, enemy: e} = this.s
    for (const fx of move.effects) {
      if (fx.type === 'ward') (e.ward = this.linesFor(fx.lines)), (e.wardUntil = time + FEAT.wardMs)
      else if (fx.type === 'thorns') e.thornsUntil = time + fx.ms
      else if (fx.type === 'frenzy') e.frenzyUntil = time + fx.ms
      else if (fx.type === 'stance') e.stance = {want: fx.want, until: time + fx.ms}
      else if (fx.type === 'mend') this.heal(fx.ratio)
    }
  }

  /** 消行與引爆會削結界、打斷蓄力；反刺期間只消 1 行會被扎 */
  private counter(f: Fighter, r: LockResult, gone: number) {
    const e = this.s.enemy
    if (this.warded && (e.ward = Math.max(0, e.ward - gone)) === 0) this.notify({n: 'shatter'})
    if (e.breaks > 0 && (e.breaks = Math.max(0, e.breaks - gone)) === 0) {
      this.notify({n: 'broke', move: this.move.name})
      this.nextMove()
    }
    if (e.thornsUntil > this.s.time && r.lines === 1 && !r.bombs && r.tspin === 'none') this.litter(f, 1)
  }

  private affect(f: Fighter, move: MoveDef) {
    const {s} = this
    for (const fx of move.effects) {
      if (fx.type === 'garbage') this.litter(f, this.rowsOf(fx.rows, move))
      else if ((fx.type === 'blind' || fx.type === 'lock' || fx.type === 'haze' || fx.type === 'weight' || fx.type === 'jam') && f.calmUntil > s.time) continue
      else if (fx.type === 'blind') f.blindUntil = s.time + fx.ms
      else if (fx.type === 'lock') f.lockUntil = s.time + fx.ms
      else if (fx.type === 'haze') f.hazeUntil = s.time + fx.ms
      else if (fx.type === 'weight') f.weightUntil = s.time + fx.ms
      else if (fx.type === 'jam') this.command(f, {k: 'force', count: fx.pieces, piece: randInt(s.rng, 2) ? S : Z})
      else if (fx.type === 'rocks') this.command(f, {k: 'rocks', cols: shuffle(s.rng, [...Array(COLS).keys()]).slice(0, fx.count)})
      else if (fx.type === 'curse') f.curse ??= {left: fx.lines, until: s.time + fx.ms, rows: this.rowsOf(fx.rows, move)}
      else if (fx.type === 'drain') this.heal(fx.ratio)
      else if (fx.type === 'mark') this.mark(f)
    }
  }

  private heal(ratio: number) {
    const e = this.s.enemy
    e.hp = Math.min(e.maxHp, e.hp + Math.round(e.maxHp * ratio))
  }

  /* ---------- 永久陣亡點名 ---------- */

  private mark(f: Fighter) {
    if (f.mark) return
    const d = DIFFICULTIES[this.s.enemy.difficulty]
    f.mark = {left: d.markRows, until: this.s.time + d.markMs}
    this.notify({n: 'mark', who: f.id, rows: d.markRows})
  }

  private expireMarks() {
    for (const f of this.s.fighters) {
      if (!f.mark || f.mark.until > this.s.time) continue
      f.mark = null
      f.status = 'dead'
      clearThreat(this.s.aggro, f.id)
      f.stats.downs++
      this.notify({n: 'dead', who: f.id})
    }
  }

  private workOffMark(f: Fighter, lines: number) {
    if (!f.mark) return
    f.mark.left -= lines
    if (f.mark.left > 0) return
    f.mark = null
    f.stats.escapes++
    this.notify({n: 'unmark', who: f.id})
  }

  /* ---------- 詛咒 ---------- */

  private expireCurses() {
    for (const f of this.s.fighters) {
      if (!f.curse || f.curse.until > this.s.time) continue
      const {rows} = f.curse
      f.curse = null
      if (f.status !== 'alive') continue
      this.litter(f, rows)
      this.notify({n: 'cursed', who: f.id, rows})
    }
  }

  private workOffCurse(f: Fighter, lines: number) {
    if (!f.curse || (f.curse.left -= lines) > 0) return
    f.curse = null
    this.notify({n: 'lifted', who: f.id})
  }

  /* ---------- 倒地與救援 ---------- */

  /** 目前需要消幾行才能救起一位 */
  get need() {
    return rescueNeed(this.s.fighters.length, this.def.rescuePerAlly)
  }

  /** 存活者消行都算救援進度；沒消行時也用來檢查需求變動後是否已達標 */
  private help(lines: number) {
    const id = contribute(this.s.rescue, lines, this.need)
    if (id !== null) this.revive(this.fighter(id)!)
  }

  private revive(f: Fighter) {
    f.status = 'alive'
    f.guardUntil = this.s.time + RESCUE.guardMs
    f.blindUntil = f.lockUntil = f.hazeUntil = f.weightUntil = LONG_AGO
    // 倒地前沒處理完的垃圾行作廢
    f.outbox = []
    this.command(f, {k: 'revive', rows: RESCUE.clearRows})
    this.notify({n: 'revive', who: f.id})
  }

  /** 玩家斷線或離開：直接移出戰鬥，不算倒地 */
  leave(id: number) {
    const {s} = this
    const before = s.fighters.length
    s.fighters = s.fighters.filter(f => f.id !== id)
    const now = s.fighters.length
    if (now === before) return
    clearThreat(s.aggro, id)
    // BOSS 依剩餘血量比例換算新人數
    if (now) rescale(s.enemy, before, now, this.def.hpMult)
    if (s.enemy.targets) s.enemy.targets = s.enemy.targets.filter(t => t !== id)
    dequeue(s.rescue, id)
    // 人數變少，救援需求跟著降低，可能剛好達標
    if (s.fighters.some(f => f.status === 'alive')) this.help(0)
    this.judge()
  }

  /** 處理玩家回報；只收下一號，重複的忽略、跳號的等玩家重送 */
  receive(id: number, ev: PlayerEvent) {
    const f = this.fighter(id)
    if (!f || typeof ev?.seq !== 'number' || ev.seq !== f.seq + 1) return
    f.seq = ev.seq
    f.outbox = f.outbox.filter(c => c.id > ev.ack)
    if (this.s.result !== 'none' || this.s.time < 0 || f.status !== 'alive') return
    if (ev.e === 'lock') this.locked(f, cleanLock(ev))
    else if (ev.e === 'topout') this.fall(f)
    else if (ev.e === 'skill') useSkill(this, f, ev.target)
    else if (ev.e === 'item') useItem(this, f, ev.slot)
    this.judge()
  }

  private locked(f: Fighter, r: LockResult) {
    const st = f.stats
    const gone = r.lines + r.bombs
    const base = strike(f.chain, r)
    // 先削結界再算傷害，打破的那一下就是全額
    if (gone) this.counter(f, r, gone)
    // 逃離關只看行數，技能與道具的加成照算
    const hit = this.s.flee ? Math.round(gone * FLEE_LINE * power(this, f) * boosted(f, gone)) : Math.round(twistDamage(this.s.twists, base, r, f.chain.combo) * power(this, f) * boosted(f, gone) * (this.warded ? FEAT.wardPower : 1) * (this.stance ? stancePower(this.stance, r, f.chain.combo) : 1))
    const bonus = r.perfect ? Math.round(this.s.enemy.maxHp * DAMAGE.perfect) : 0
    st.pieces++
    st.lines += r.lines + r.bombs
    st.bombs += r.bombs
    if (r.lines >= 4) st.quads++
    if (r.tspin !== 'none') st.tspins++
    if (r.perfect) st.perfects++
    st.maxCombo = Math.max(st.maxCombo, f.chain.combo)
    st.maxStreak = Math.max(st.maxStreak, f.chain.streak)
    if (gone) {
      this.workOffMark(f, gone)
      this.workOffCurse(f, gone)
      if (this.s.rescue.queue.length) f.stats.rescue += gone
      this.help(gone)
    }
    if (hit + bonus) this.hurt(f, hit + bonus, bonus, r)
  }

  private hurt(f: Fighter, amount: number, bonus: number, r: LockResult) {
    const e = this.s.enemy
    const dealt = Math.min(e.hp, amount)
    e.hp -= dealt
    e.hurtAt = this.s.time
    f.stats.damage += dealt
    addThreat(this.s.aggro, f.id, dealt)
    this.notify({n: 'damage', who: f.id, amount: dealt, bonus: Math.min(dealt, bonus), r, combo: f.chain.combo, streak: f.chain.streak})
    this.enrage()
  }

  /** HP 跨過門檻就進入下一階段 */
  private enrage() {
    const e = this.s.enemy
    const next = this.def.phases.findLastIndex(p => e.hp / e.maxHp <= p.at)
    if (next <= e.phase || e.hp <= 0) return
    e.phase = next
    e.turn = 0
    this.notify({n: 'phase', name: this.phase.name ?? '狂暴'})
    this.nextMove(this.phase.enter)
  }

  private fall(f: Fighter) {
    if (phoenix(this, f)) return
    f.status = 'down'
    f.stats.downs++
    // 倒地者不是任何攻擊的目標，身上的點名也一併失效
    f.mark = f.curse = null
    f.chain = newChain()
    clearThreat(this.s.aggro, f.id)
    enqueue(this.s.rescue, f.id)
    this.notify({n: 'down', who: f.id})
  }

  /** 勝負判定：最後一隻倒下即勝；沒有人能行動即敗 */
  private judge() {
    const {s} = this
    if (s.result !== 'none') return
    if (s.enemy.hp <= 0 && s.queue.length) {
      this.enter(s.queue.shift()!)
      this.notify({n: 'phase', name: `${this.def.name} 登場`})
    }
    if (s.enemy.hp <= 0) s.result = 'won'
    else if (!s.fighters.some(f => f.status === 'alive') || (s.flee && s.time >= s.flee.ms)) s.result = 'lost'
  }
}
