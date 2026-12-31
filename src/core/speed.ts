import {ESCAPE, FEAT, SPEED, TRAP, type Difficulty} from '../config/balance'
import {ESCAPES, escapeOf, type EscapeDef, type Trap} from '../data/speed'
import {COLS} from './board'
import {Engine, type Action, type LockResult} from './engine'
import {layoutGrid} from './layout'
import {levelAt, levelTempo} from './level'
import {rollGarbage} from './garbage'
import {S, Z} from './pieces'
import type {Training} from './practice'
import {rand, shuffle, type RngState} from './rng'

/** 選好的挑戰：從某個 LEVEL 開始玩到堆滿，或限時逃離 */
export type SpeedPlan = {kind: 'endless'; level: number} | {kind: 'escape'; id: string; difficulty: Difficulty}

/** 某個場景在某個難度的目標 */
export interface EscapeGoal extends Omit<EscapeDef, 'traps'> {
  difficulty: Difficulty
  traps: readonly Trap[]
}
export function goalOf(id: string, difficulty: Difficulty): EscapeGoal {
  const def = escapeOf(id)
  const d = ESCAPE[difficulty]
  const lines = Math.round(def.lines * d.lines)
  const k = ESCAPES.indexOf(def) / (ESCAPES.length - 1)
  // 時限取整到 5 秒
  const ms = d.pace ? Math.round((lines * (d.pace[0] + (d.pace[1] - d.pace[0]) * k)) / 5) * 5000 : def.ms
  return {...def, difficulty, lines, ms, level: def.level + d.level, traps: def.traps.slice(0, d.traps)}
}
/** 紀錄用的代號。簡單沿用沒有難度時的寫法，舊紀錄才對得上 */
export const escapeKey = (id: string, d: Difficulty) => (d === 'easy' ? id : `${id}:${d}`)

/** 個人最佳，跟著單人存檔走 */
export interface SpeedRecord {
  /** 無盡加速：靠消行升到的最高 LEVEL（起始 LEVEL 不算）、最多行數、最長時間 */
  level: number
  lines: number
  ms: number
  /** 逃離成功的場景與難度（escapeKey）、最短時間 */
  escapes: Record<string, number>
}
export const newSpeedRecord = (): SpeedRecord => ({level: 0, lines: 0, ms: 0, escapes: {}})

/** 速度挑戰：沒有 BOSS，消行升 LEVEL，方塊越落越快 */
export class SpeedRun implements Training {
  engine!: Engine
  lines = 0
  /** 開始後經過的時間 */
  ms = 0
  /** 開始前的倒數 */
  wait = 0
  /** over：無盡堆滿了；won、late、crushed：逃出去、時間到、堆滿 */
  result: 'none' | 'over' | 'won' | 'late' | 'crushed' = 'none'
  readonly canHold = true
  readonly target = null
  readonly escape: EscapeGoal | null
  /** 離下一次干擾還有多久、已經來過幾次 */
  private trapT = Infinity
  private trapN = 0
  /** 持續中的干擾到什麼時候（和 ms 比） */
  private until: Partial<Record<Trap, number>> = {}
  onEnd: () => void = () => {}
  private rng: RngState

  constructor(seed: number, readonly plan: SpeedPlan) {
    this.rng = {s: seed}
    this.escape = plan.kind === 'escape' ? goalOf(plan.id, plan.difficulty) : null
    this.restart()
  }

  get start() {
    return this.plan.kind === 'endless' ? this.plan.level : this.escape!.level
  }
  get level() {
    return levelAt(this.start, this.lines, SPEED.linesPerLevel, SPEED.gravity.length)
  }
  /** 還剩多少時間；無盡沒有時限 */
  get left() {
    return this.escape ? this.escape.ms - this.ms : Infinity
  }
  get next() {
    return this.engine.preview
  }
  /** 即將到來的干擾，預告時間內才有 */
  get warning(): {trap: Trap; ms: number} | null {
    if (!this.escape || this.result !== 'none' || this.trapT > TRAP.warnMs) return null
    return {trap: this.upcoming, ms: this.trapT}
  }
  private get upcoming() {
    const {traps} = this.escape!
    return traps[this.trapN % traps.length]
  }
  /** 某種干擾還剩多久，0 是沒有 */
  remains(t: Trap) {
    return Math.max(0, (this.until[t] ?? 0) - this.ms)
  }
  private get playing() {
    return this.result === 'none' && this.wait <= 0
  }

  restart() {
    this.lines = this.ms = 0
    this.wait = SPEED.countdown
    this.result = 'none'
    this.until = {}
    this.trapN = 0
    this.trapT = this.escape?.traps.length ? ESCAPE[this.escape.difficulty].every : Infinity
    const e = (this.engine = new Engine(Math.floor(rand(this.rng) * 2 ** 31), undefined, layoutGrid(this.escape?.layout)))
    e.tempo = levelTempo(this.level)
    e.onLock = r => this.count(r)
    e.onTopOut = () => this.end(this.escape ? 'crushed' : 'over')
  }

  private count(r: LockResult) {
    this.lines += r.lines + r.bombs
    this.pace()
    if (this.escape && this.lines >= this.escape.lines) this.end('won')
  }

  /** 依 LEVEL 與干擾調整盤面 */
  private pace() {
    const t = levelTempo(this.level)
    this.engine.tempo = this.remains('weight') ? {...t, gravity: t.gravity / FEAT.weight} : t
    this.engine.holdLocked = this.remains('lock') > 0
  }

  private spring() {
    const n = ESCAPE[this.escape!.difficulty].power - 1
    const t = this.upcoming
    const e = this.engine
    this.trapN++
    if (t === 'rise') e.pending.push(...rollGarbage(this.rng, TRAP.rise[n]))
    else if (t === 'rocks') e.rocks(shuffle(this.rng, [...Array(COLS).keys()]).slice(0, TRAP.rocks[n]))
    else if (t === 'jam') e.forceNext(TRAP.jam[n], rand(this.rng) < 0.5 ? S : Z)
    else this.until[t] = this.ms + TRAP.ms[n]
  }

  private end(result: Exclude<SpeedRun['result'], 'none'>) {
    if (this.result !== 'none') return
    this.result = result
    this.engine.releaseAll()
    this.onEnd()
  }

  press(a: Action) {
    if (this.playing) this.engine.press(a)
  }
  release(a: Action) {
    this.engine.release(a)
  }

  update(dt: number) {
    if (this.wait > 0) return void (this.wait -= dt)
    if (!this.playing) return
    this.ms = Math.min(this.ms + dt, this.escape?.ms ?? Infinity)
    if ((this.trapT -= dt) <= 0) {
      this.trapT += ESCAPE[this.escape!.difficulty].every
      this.spring()
    }
    this.pace()
    this.engine.update(dt)
    if (this.left <= 0) this.end('late')
  }
}

/** 把這次的成績記進個人最佳，回傳破了哪些紀錄 */
export function recordRun(best: SpeedRecord, run: SpeedRun): string[] {
  const fresh: string[] = []
  if (run.escape) {
    const id = escapeKey(run.escape.id, run.escape.difficulty)
    if (run.result === 'won' && !(best.escapes[id] <= run.ms)) (best.escapes[id] = Math.round(run.ms)), fresh.push('最短時間')
    return fresh
  }
  const now = {level: run.level > run.start ? run.level : 0, lines: run.lines, ms: Math.round(run.ms)}
  for (const [k, name] of [['level', '最高 LEVEL'], ['lines', '最多消行'], ['ms', '最長時間']] as const)
    if (now[k] > best[k]) (best[k] = now[k]), fresh.push(name)
  return fresh
}

/** 存檔可能被改過或壞掉，每一欄都檢查 */
export function cleanSpeed(raw: unknown): SpeedRecord {
  const r = (raw ?? {}) as Partial<SpeedRecord>
  const n = (v: unknown, max: number) => (typeof v === 'number' && Number.isFinite(v) && v > 0 ? Math.min(max, Math.floor(v)) : 0)
  return {
    level: n(r.level, SPEED.gravity.length),
    lines: n(r.lines, 1e6),
    ms: n(r.ms, 1e9),
    escapes: Object.fromEntries(ESCAPES.flatMap(e => (Object.keys(ESCAPE) as Difficulty[]).flatMap(d => {
      const key = escapeKey(e.id, d)
      const ms = n(r.escapes?.[key], goalOf(e.id, d).ms)
      return ms ? [[key, ms]] : []
    })))
  }
}

/** 1:05.3 */
export function clock(ms: number) {
  const t = Math.floor(ms / 100)
  return `${Math.floor(t / 600)}:${String(Math.floor(t / 10) % 60).padStart(2, '0')}.${t % 10}`
}
