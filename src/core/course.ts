import {DEFAULT_TEMPO, type Tempo} from '../config/feel'
import {LESSONS, type Lesson} from '../data/lessons'
import {cellsOf, COLS, emptyGrid, ROWS, type Active, type Grid} from './board'
import {Engine, entry, type Action, type LockResult, type Mark} from './engine'
import {GARBAGE} from './garbage'
import {route, sameCells, type Cells, type Hint} from './path'
import {T, type Piece} from './pieces'
import type {Training} from './practice'
import {rand, randInt, type RngState} from './rng'

/** 練習盤面的磚一律用灰磚，自己放的方塊才看得清楚 */
export const boardOf = (rows: string[]): Grid => {
  const g = emptyGrid()
  rows.forEach((r, i) => (g[ROWS - rows.length + i] = [...r].map(c => (c === '#' ? GARBAGE : 0))))
  return g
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
const MISS = '位置不對，對準金框再試一次。已經幫你拿回這一塊。'
/** 隨機題答對後停一下再換題 */
const NEXT_MS = 900

/** 兩種教學共用：一塊一塊放，放錯就拿回來 */
export abstract class Guided implements Training {
  readonly engine: Engine
  readonly canHold: boolean = false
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
  protected setup(grid: Grid, pieces: Piece[]) {
    const [first, ...rest] = pieces
    const at = entry(first)
    this.engine.restore({grid, hold: null, active: {...at, y: at.y + 1}, pending: [], bag: {queue: rest, rng: 1}})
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

/** 一課：照著金框與按鍵提示，把每一塊放到指定位置 */
export class LessonRun extends Guided {
  step = 0
  onDone: () => void = () => {}
  readonly lesson: Lesson

  constructor(readonly index: number, seed = 1) {
    super(seed, STILL)
    this.lesson = LESSONS[index]
    this.restart()
  }

  get done() {
    return this.step >= this.lesson.steps.length
  }
  get goal(): Active | null {
    const s = this.lesson.steps[this.step]
    return s ? {piece: s.piece, rot: s.goal.rot, x: s.goal.x, y: ROWS - s.goal.up} : null
  }
  get target() {
    return this.goal && cellsOf(this.goal)
  }
  get next() {
    return this.lesson.steps.slice(this.step + 1).map(s => s.piece)
  }

  restart() {
    this.step = 0
    this.note = ''
    this.setup(boardOf(this.lesson.board), this.lesson.steps.map(s => s.piece))
  }

  protected judge(cells: Cells, r: LockResult) {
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

/** 隨機洞口：自己找洞、自己轉。答錯會亮出位置與按法 */
export class SlotDrill extends Guided {
  streak = 0
  best = 0
  solved = 0
  private slot!: Active
  private wait = 0

  constructor(seed: number, readonly live: boolean) {
    super(seed, live ? DEFAULT_TEMPO : STILL)
    this.restart()
  }

  get goal() {
    return this.engine.active && this.slot
  }
  get target() {
    return this.hints && this.goal ? cellsOf(this.slot) : null
  }
  readonly next: Piece[] = []

  private deal() {
    const {rows, goal} = randomSlot(this.rng)
    this.slot = goal
    this.hints = false
    this.setup(boardOf(rows), [T])
  }

  restart() {
    this.streak = this.solved = this.wait = 0
    this.note = ''
    this.deal()
  }

  protected judge(_cells: Cells, r: LockResult) {
    if (r.tspin !== 'full' || r.lines < 2) {
      this.streak = 0
      this.hints = true
      return this.retry('沒有轉進去。看金框和按鍵提示再做一次，做對就換下一題。')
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
