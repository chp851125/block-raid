import {SPEED} from '../config/balance'
import {ESCAPES, escapeOf, type EscapeDef} from '../data/speed'
import {Engine, type Action, type LockResult} from './engine'
import {layoutGrid} from './layout'
import {levelAt, levelTempo} from './level'
import type {Training} from './practice'
import {rand, type RngState} from './rng'

/** 選好的挑戰：從某個 LEVEL 開始玩到堆滿，或限時逃離 */
export type SpeedPlan = {kind: 'endless'; level: number} | {kind: 'escape'; id: string}

/** 個人最佳，跟著單人存檔走 */
export interface SpeedRecord {
  /** 無盡加速：靠消行升到的最高 LEVEL（起始 LEVEL 不算）、最多行數、最長時間 */
  level: number
  lines: number
  ms: number
  /** 逃離成功的場景與最短時間 */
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
  readonly escape: EscapeDef | null
  onEnd: () => void = () => {}
  private rng: RngState

  constructor(seed: number, readonly plan: SpeedPlan) {
    this.rng = {s: seed}
    this.escape = plan.kind === 'escape' ? escapeOf(plan.id) : null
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
  private get playing() {
    return this.result === 'none' && this.wait <= 0
  }

  restart() {
    this.lines = this.ms = 0
    this.wait = SPEED.countdown
    this.result = 'none'
    const e = (this.engine = new Engine(Math.floor(rand(this.rng) * 2 ** 31), undefined, layoutGrid(this.escape?.layout)))
    e.tempo = levelTempo(this.level)
    e.onLock = r => this.count(r)
    e.onTopOut = () => this.end(this.escape ? 'crushed' : 'over')
  }

  private count(r: LockResult) {
    this.lines += r.lines
    this.engine.tempo = levelTempo(this.level)
    if (this.escape && this.lines >= this.escape.lines) this.end('won')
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
    this.engine.update(dt)
    if (this.left <= 0) this.end('late')
  }
}

/** 把這次的成績記進個人最佳，回傳破了哪些紀錄 */
export function recordRun(best: SpeedRecord, run: SpeedRun): string[] {
  const fresh: string[] = []
  if (run.escape) {
    const {id} = run.escape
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
    escapes: Object.fromEntries(ESCAPES.flatMap(e => {
      const ms = n(r.escapes?.[e.id], e.ms)
      return ms ? [[e.id, ms]] : []
    }))
  }
}

/** 1:05.3 */
export function clock(ms: number) {
  const t = Math.floor(ms / 100)
  return `${Math.floor(t / 600)}:${String(Math.floor(t / 10) % 60).padStart(2, '0')}.${t % 10}`
}
