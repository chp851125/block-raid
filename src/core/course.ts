import {DEFAULT_TEMPO, type Tempo} from '../config/feel'
import {LESSONS, type AnyStep, type Lesson} from '../data/lessons'
import {cellsOf, COLS, emptyGrid, ROWS, type Active, type Grid} from './board'
import {Engine, entry, type Action, type LockResult, type Mark} from './engine'
import {GARBAGE} from './garbage'
import {route, sameCells, type Cells, type Hint} from './path'
import {PIECES, T, type Piece} from './pieces'
import type {Training} from './practice'
import {rand, randInt, type RngState} from './rng'

/** 練習盤面的磚一律用灰磚，自己放的方塊才看得清楚 */
export const boardOf = (rows: string[]): Grid => {
  const g = emptyGrid()
  rows.forEach((r, i) => (g[ROWS - rows.length + i] = [...r].map(c => (c === '#' ? GARBAGE : 0))))
  return g
}

/** 隨機疊起來的幾個洞口，由上往下轉；每次轉完，同一片屋頂會掉到下一個洞口上 */
export function randomTower(rng: RngState, count: number): {rows: string[]; goals: Active[]} {
  const line = (solid: (x: number) => boolean) => Array.from({length: COLS}, (_, x) => (solid(x) ? '#' : '.')).join('')
  for (;;) {
    const roof = Array.from({length: COLS}, () => rand(rng) < 0.3)
    // 尖端在哪幾欄剛好一邊有屋頂、另一邊是開的
    const spots = Array.from({length: COLS - 2}, (_, i) => i + 1).filter(c => !roof[c] && roof[c - 1] !== roof[c + 1])
    if (!spots.length) continue
    const tips = Array.from({length: count}, () => spots[randInt(rng, spots.length)])
    const under = Array.from({length: randInt(rng, 3)}, () => {
      const gap = randInt(rng, COLS)
      return line(x => x !== gap)
    })
    return {
      rows: [line(x => roof[x]), ...tips.flatMap(c => [line(x => Math.abs(x - c) > 1), line(x => x !== c)]), ...under],
      goals: tips.map((c, i) => ({piece: T, rot: 2, x: c - 1, y: ROWS - under.length - (count - i) * 2 - 1}))
    }
  }
}

/** 隨機的 T 轉雙消洞口：位置、左右、屋頂寬度、底下墊幾行都不一定 */
export function randomSlot(rng: RngState): {rows: string[]; goal: Active} {
  // 先做屋頂在左邊的，再決定要不要左右相反。c 是尖端那一欄
  const c = 2 + randInt(rng, COLS - 3)
  const line = (solid: (x: number) => boolean) => Array.from({length: COLS}, (_, x) => (solid(x) ? '#' : '.')).join('')
  const roof = randInt(rng, c - 1)
  const wall = c + 2 + randInt(rng, COLS - c)
  const under = Array.from({length: randInt(rng, 5)}, () => {
    const gap = (c + 1 + randInt(rng, COLS - 1)) % COLS
    return line(x => x !== gap)
  })
  const rows = [line(x => (x >= roof && x < c) || x >= wall), line(x => Math.abs(x - c) > 1), line(x => x !== c), ...under]
  const flip = rand(rng) < 0.5
  return {
    rows: flip ? rows.map(r => [...r].reverse().join('')) : rows,
    goal: {piece: T, rot: 2, x: (flip ? COLS - 1 - c : c) - 1, y: ROWS - under.length - 3}
  }
}

export const STILL: Tempo = {gravity: Infinity, lock: Infinity}
const MISS_T = 'T 停在外面，沒有轉進洞裡。先貼到最底，再按旋轉。已經幫你拿回這一塊。'
const HOLD_NOW = '這一塊不用放，按暫存把留著的 T 換出來。已經幫你拿回這一塊。'
const HOLD_KEY: Hint[] = [{key: 'hold', times: 1}]
const MISS = '位置不對，對準金框再試一次。已經幫你拿回這一塊。'
/** 隨機題答對後停一下再換題 */
const NEXT_MS = 900

/** 兩種教學共用：一塊一塊放，放錯就拿回來 */
export abstract class Guided implements Training {
  readonly engine: Engine
  get canHold() {
    return false
  }
  /** 要不要顯示按鍵提示 */
  hints = true
  note = ''
  protected now!: Mark
  protected rng: RngState
  private landed: {cells: Cells; r: LockResult} | null = null
  private cache = {sign: '', plan: null as Hint[] | null}

  constructor(seed: number, tempo: Tempo) {
    this.rng = {s: seed}
    this.engine = new Engine(seed)
    this.engine.tempo = tempo
    this.engine.onLock = r => {
      const fx = this.engine.fx.findLast(f => f.t === 'lock')
      this.landed = {cells: fx?.t === 'lock' ? fx.cells : [], r}
    }
  }

  abstract get goal(): Active | null
  abstract get target(): Cells | null
  abstract get next(): Piece[]
  abstract restart(): void
  protected abstract judge(cells: Cells, r: LockResult): void

  /** 擺好盤面，依序給這些方塊 */
  protected setup(grid: Grid, pieces: Piece[], hold: Piece | null = null) {
    const [first, ...rest] = pieces
    const at = entry(first)
    this.engine.restore({grid, hold, active: {...at, y: at.y + 1}, pending: [], bag: {queue: rest, rng: 1}})
    this.engine.releaseAll()
    this.now = this.engine.mark()
  }

  /** 從現在的位置該按什麼；null 是已經到不了 */
  get plan(): Hint[] | null {
    const a = this.engine.active
    const goal = this.goal
    if (!a || !goal) return []
    const sign = JSON.stringify([this.now.active, a, goal])
    if (sign !== this.cache.sign) this.cache = {sign, plan: route(this.engine.grid, a, cellsOf(goal))}
    return this.cache.plan
  }

  private settle() {
    if (!this.landed) return
    const {cells, r} = this.landed
    this.landed = null
    this.judge(cells, r)
  }

  /** 放錯：拿回這一塊。暫存過的也退回這塊剛出現的時候 */
  protected retry(note: string) {
    this.note = note
    this.engine.restore(this.now)
    this.engine.releaseAll()
  }

  press(a: Action) {
    if (a === 'hold') return
    this.engine.press(a)
    this.settle()
  }
  release(a: Action) {
    this.engine.release(a)
  }
  update(dt: number) {
    this.engine.update(dt)
    this.settle()
  }
  undo() {
    if (this.engine.active) this.retry('')
  }
}

/** 照步驟推算要發哪些方塊 */
function dealOf({steps, held}: Lesson): Piece[] {
  let hold: Piece | null = held ?? null
  let out: Piece | null = null
  const deal: Piece[] = []
  for (const s of steps) {
    if (!out) deal.push(s.piece)
    out = null
    if (!('hold' in s)) continue
    out = hold
    hold = s.piece
  }
  return deal
}

/** 一課：照著金框與按鍵提示，把每一塊放到指定位置 */
export class LessonRun extends Guided {
  step = 0
  onDone: () => void = () => {}
  readonly lesson: Lesson
  /** 依序發下來的方塊；從暫存換出來的不算 */
  readonly deal: Piece[]

  constructor(readonly index: number, seed = 1) {
    super(seed, STILL)
    this.lesson = LESSONS[index]
    this.deal = dealOf(this.lesson)
    this.restart()
  }

  get done() {
    return this.step >= this.lesson.steps.length
  }
  get goal(): Active | null {
    const s = this.todo
    return s && !('hold' in s) ? {piece: s.piece, rot: s.goal.rot, x: s.goal.x, y: ROWS - s.goal.up} : null
  }
  get target() {
    return this.goal && cellsOf(this.goal)
  }
  get next() {
    return this.done ? [] : this.deal.slice(this.dealt)
  }
  /** 已經發了幾塊（含手上這塊） */
  get dealt() {
    return this.deal.length - this.engine.mark().bag.queue.length
  }
  get canHold() {
    return this.lesson.track === 'burst'
  }
  private get todo(): AnyStep | undefined {
    return this.lesson.steps[this.step]
  }
  private get holding() {
    return !!this.todo && 'hold' in this.todo
  }
  get plan() {
    return this.holding ? HOLD_KEY : super.plan
  }

  restart() {
    this.step = 0
    this.note = ''
    this.setup(boardOf(this.lesson.board), this.deal, this.lesson.held)
  }

  press(a: Action) {
    if (a !== 'hold' || !this.holding || !this.engine.active) return super.press(a)
    this.engine.press('hold')
    this.step++
    this.note = ''
    this.now = this.engine.mark()
  }

  protected judge(cells: Cells, r: LockResult) {
    if (this.holding) return this.retry(this.engine.hold ? HOLD_NOW : '這一塊先按暫存留著。已經幫你拿回這一塊。')
    const {piece} = this.goal!
    const right = sameCells(cells, this.target!) && (piece !== T || (r.tspin === 'full' && r.lines === this.lesson.lines))
    if (!right) return this.retry(piece === T ? MISS_T : MISS)
    this.step++
    this.note = ''
    if (this.done) {
      this.engine.active = null
      this.onDone()
    } else this.now = this.engine.mark()
  }
}

/** 隨機洞口：自己找洞、自己轉。答錯會亮出位置與按法。burst 是疊好幾個洞口，手上和暫存的 T 要接連轉完 */
export class SlotDrill extends Guided {
  streak = 0
  best = 0
  solved = 0
  /** 這一題的洞口，由上往下 */
  slots: Active[] = []
  /** 這一題已經轉了幾個 */
  done = 0
  private wait = 0

  constructor(seed: number, readonly live: boolean, readonly burst = false) {
    super(seed, live ? DEFAULT_TEMPO : STILL)
    this.restart()
  }

  get goal() {
    return this.engine.active?.piece === T ? this.slots[this.done] : null
  }
  get target() {
    return this.hints && this.goal ? cellsOf(this.goal) : null
  }
  get canHold() {
    return this.burst
  }
  get next() {
    return this.engine.mark().bag.queue
  }
  /** 手上不是 T，要把暫存的換出來 */
  private get holding() {
    return !!this.engine.active && this.engine.active.piece !== T
  }
  get plan() {
    return this.holding ? HOLD_KEY : super.plan
  }

  private deal() {
    this.hints = false
    this.done = 0
    if (this.burst) {
      const count = rand(this.rng) < 0.6 ? 2 : 3
      const {rows, goals} = randomTower(this.rng, count)
      this.slots = goals
      // 最後一塊 T 留在暫存，前面隨便來一塊別的
      const other = PIECES.filter(p => p !== T)[randInt(this.rng, PIECES.length - 1)]
      return this.setup(boardOf(rows), [...Array<Piece>(count - 1).fill(T), other], T)
    }
    const {rows, goal} = randomSlot(this.rng)
    this.slots = [goal]
    this.setup(boardOf(rows), [T])
  }

  press(a: Action) {
    if (a !== 'hold' || !this.holding) return super.press(a)
    this.engine.press('hold')
    this.note = ''
    this.now = this.engine.mark()
  }

  restart() {
    this.streak = this.solved = this.wait = 0
    this.note = ''
    this.deal()
  }

  protected judge(_cells: Cells, r: LockResult) {
    if (this.now.active?.piece !== T) return this.retry(HOLD_NOW)
    if (r.tspin !== 'full' || r.lines < 2) {
      this.streak = 0
      this.hints = true
      return this.retry('沒有轉進去。看金框和按鍵提示再做一次，做對就換下一題。')
    }
    if (++this.done < this.slots.length) {
      this.note = `還有 ${this.slots.length - this.done} 個！`
      this.now = this.engine.mark()
      return
    }
    this.solved++
    this.streak = this.hints ? 0 : this.streak + 1
    this.best = Math.max(this.best, this.streak)
    this.note = this.hints ? '對了！下一題自己找找看。' : '漂亮！'
    this.engine.active = null
    this.wait = NEXT_MS
  }

  update(dt: number) {
    if (this.wait > 0 && (this.wait -= dt) <= 0) {
      this.note = ''
      this.deal()
    }
    super.update(dt)
  }
}
