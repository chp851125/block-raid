import {DEFAULT_TEMPO, type Tempo} from '../config/feel'
import {ROWS} from './board'
import {Engine, type Action, type LockResult, type Mark} from './engine'
import {rollGarbage} from './garbage'
import {findSpin, type Cells} from './path'
import type {Piece} from './pieces'
import {rand, type RngState} from './rng'

/** 練習場：畫面只需要知道這些，不分自由練習、教學或速度挑戰 */
export interface Training {
  readonly engine: Engine
  /** 要標示的目標格 */
  readonly target: Cells | null
  readonly next: Piece[]
  readonly canHold: boolean
  press(a: Action): void
  release(a: Action): void
  update(dt: number): void
  /** 從頭來 */
  restart(): void
}

export const SPEEDS = {
  none: {name: '不會自己落下', gravity: Infinity},
  slow: {name: '慢', gravity: 1500},
  normal: {name: '普通（和實戰一樣）', gravity: DEFAULT_TEMPO.gravity},
  fast: {name: '快', gravity: 350},
  rush: {name: '極快', gravity: 80}
} as const
export const LOCKS = {
  normal: {name: '0.8 秒（和實戰一樣）', lock: DEFAULT_TEMPO.lock},
  long: {name: '2 秒', lock: 2000},
  never: {name: '不自動固定', lock: Infinity}
} as const
export const RISES = {
  none: {name: '沒有', every: Infinity, rows: 0},
  some: {name: '每 20 秒 2 行', every: 20_000, rows: 2},
  many: {name: '每 10 秒 3 行', every: 10_000, rows: 3}
} as const

export interface FreeOptions {
  speed: keyof typeof SPEEDS
  lock: keyof typeof LOCKS
  rise: keyof typeof RISES
  /** 標出盤面上能 T 轉的位置 */
  spots: boolean
}
export const freeOptions = (): FreeOptions => ({speed: 'normal', lock: 'normal', rise: 'none', spots: false})

export interface FreeStats {
  pieces: number
  lines: number
  quads: number
  tspins: number
  perfects: number
  /** 接連兩塊都 T 轉消行的次數，三連發算兩次 */
  bursts: number
}

const HISTORY = 200

/** 自由練習：沒有 BOSS、不會失敗，可以復原，堆滿就清空重來 */
export class FreePractice implements Training {
  engine!: Engine
  stats!: FreeStats
  /** 目前盤面最好的 T 轉位置 */
  private spot: Cells | null = null
  readonly canHold = true
  /** 堆滿清空過幾次，畫面用來提示 */
  wipes = 0
  private past!: {mark: Mark; stats: FreeStats; spun: boolean}[]
  /** 這一塊剛出現時的樣子 */
  private now!: Mark
  private locked = false
  /** 上一塊是不是 T 轉消行 */
  private spun = false
  private riseT = 0
  private rng: RngState

  constructor(seed: number, readonly options: FreeOptions) {
    this.rng = {s: seed}
    this.restart()
  }

  get next() {
    return this.engine.preview
  }
  get target() {
    return this.options.spots ? this.spot : null
  }
  private get tempo(): Tempo {
    return {gravity: SPEEDS[this.options.speed].gravity, lock: LOCKS[this.options.lock].lock}
  }

  restart() {
    const e = (this.engine = new Engine(Math.floor(rand(this.rng) * 2 ** 31)))
    this.stats = {pieces: 0, lines: 0, quads: 0, tspins: 0, perfects: 0, bursts: 0}
    this.spun = false
    this.past = []
    this.riseT = 0
    this.locked = false
    this.remember(e.mark())
    e.onLock = r => this.count(r)
  }

  private remember(m: Mark) {
    this.now = m
    this.spot = findSpin(m.grid)
  }

  private count(r: LockResult) {
    this.past.push({mark: this.now, stats: {...this.stats}, spun: this.spun})
    if (this.past.length > HISTORY) this.past.shift()
    this.locked = true
    this.stats.pieces++
    this.stats.lines += r.lines + r.bombs
    if (r.lines >= 4) this.stats.quads++
    if (r.tspin !== 'none') this.stats.tspins++
    if (r.perfect) this.stats.perfects++
    const spun = r.tspin === 'full' && r.lines > 0
    if (spun && this.spun) this.stats.bursts++
    this.spun = spun
  }

  /** 落塊之後記下新的一塊；堆滿就清空 */
  private settle() {
    if (this.engine.over) {
      this.engine.revive(ROWS)
      this.wipes++
      this.locked = true
    }
    if (!this.locked) return
    this.locked = false
    this.remember(this.engine.mark())
  }

  press(a: Action) {
    this.engine.press(a)
    this.settle()
  }
  release(a: Action) {
    this.engine.release(a)
  }

  update(dt: number) {
    const {every, rows} = RISES[this.options.rise]
    this.riseT = rows ? this.riseT + dt : 0
    if (this.riseT >= every) {
      this.riseT = 0
      if (!this.engine.pending.length) this.engine.pending = rollGarbage(this.rng, rows)
    }
    this.engine.tempo = this.tempo
    this.engine.update(dt)
    this.settle()
  }

  undo() {
    const last = this.past.pop()
    if (!last) return
    this.engine.restore(last.mark)
    this.stats = last.stats
    this.spun = last.spun
    this.remember(last.mark)
  }
}
