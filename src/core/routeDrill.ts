import {DEFAULT_TEMPO} from '../config/feel'
import type {LessonStep} from '../data/lessons'
import {CHAINS, ROUTES} from '../data/routes'
import {cellsOf, COLS, dropped, fits, removeRows, ROWS, type Active, type Grid} from './board'
import {boardOf, Guided, STILL} from './course'
import type {LockResult} from './engine'
import {fullRows} from './garbage'
import {sameCells, type Cells, type Hint} from './path'
import {I, J, L, O, PIECES, S, T, Z, type Piece} from './pieces'
import {rand, randInt, shuffle, type RngState} from './rng'

/** 一袋：六塊隨便什麼順序蓋好，最後放 T */
interface Stage {
  start: Grid
  steps: LessonStep[]
  spin: LessonStep
}

const FLIP: Record<Piece, Piece> = {[I]: I, [O]: O, [T]: T, [S]: Z, [Z]: S, [J]: L, [L]: J}
const BOX = (p: Piece) => (p === I ? 4 : p === O ? 2 : 3)
/** 左右相反的同一步 */
export const mirrored = ({piece, goal, why}: LessonStep): LessonStep =>
  ({piece: FLIP[piece], goal: {rot: piece === O ? 0 : (4 - goal.rot) % 4, x: COLS - BOX(piece) - goal.x, up: goal.up}, why})

export const at = ({piece, goal}: LessonStep): Active => ({piece, rot: goal.rot, x: goal.x, y: ROWS - goal.up})
export const placed = (grid: Grid, s: LessonStep) => {
  const g = grid.map(r => [...r])
  for (const [x, y] of cellsOf(at(s))) g[y][x] = s.piece
  return g
}

/** 某條路線的一整串；flip 是左右相反 */
export function chainOf(ids: string[], flip: boolean): Stage[] {
  let grid = boardOf([])
  return ids.map(id => {
    const {steps} = ROUTES.find(r => r.id === id)!
    const all = flip ? steps.map(mirrored) : steps
    const start = grid
    const full = all.reduce(placed, start)
    grid = removeRows(full, fullRows(full))
    return {start, steps: all.slice(0, -1), spin: all.at(-1)!}
  })
}

type Move = 'hold' | LessonStep
interface At {
  cur: Piece | null
  hold: Piece | null
  swapped: boolean
  queue: Piece[]
  stage: number
  mask: number
}

/** 依目前手上的方塊，找出能把整條路線蓋完的下一步 */
export class Planner {
  private ready = new Map<string, number>()
  constructor(readonly stages: Stage[]) {}

  /** 這個進度下，哪幾塊直直落下就會到位 */
  private open(stage: number, mask: number) {
    const key = `${stage},${mask}`
    let r = this.ready.get(key)
    if (r !== undefined) return r
    const {start, steps} = this.stages[stage]
    const grid = steps.reduce((g, s, i) => (mask >> i & 1 ? placed(g, s) : g), start)
    r = steps.reduce((n, s, i) => {
      const top = {...at(s), y: 0}
      return !(mask >> i & 1) && fits(grid, top) && dropped(grid, top).y === ROWS - s.goal.up ? n | 1 << i : n
    }, 0)
    this.ready.set(key, r)
    return r
  }

  /** null 表示照現在這樣已經蓋不完了 */
  next(from: At): Move | null {
    const dead = new Set<string>()
    const go = (i: number, cur: Piece | null, hold: Piece | null, swapped: boolean, stage: number, mask: number): Move | true | null => {
      if (stage >= this.stages.length) return true
      if (!cur) return null
      const key = `${i},${cur},${hold},${swapped},${stage},${mask}`
      if (dead.has(key)) return null
      const {steps, spin} = this.stages[stage]
      const after = from.queue[i] ?? null
      if (cur === T) {
        if (mask === (1 << steps.length) - 1 && go(i + 1, after, hold, false, stage + 1, 0)) return spin
      } else {
        const k = steps.findIndex(s => s.piece === cur)
        if (this.open(stage, mask) >> k & 1 && go(i + 1, after, hold, false, stage, mask | 1 << k)) return steps[k]
      }
      if (!swapped && (hold ? go(i, hold, cur, true, stage, mask) : go(i + 1, after, cur, true, stage, mask))) return 'hold'
      dead.add(key)
      return null
    }
    const r = go(0, from.cur, from.hold, from.swapped, from.stage, from.mask)
    return r === true ? null : r
  }
}

/** 一袋一袋抽，抽到蓋得出來的順序為止；最後多發一袋墊檔，暫存的 T 才換得出來 */
export function dealFor(plan: Planner, rng: RngState): Piece[] {
  const bags: Piece[] = []
  for (let n = 1; n <= plan.stages.length; n++) {
    const part = new Planner(plan.stages.slice(0, n))
    for (;;) {
      const [cur, ...queue] = [...bags, ...shuffle(rng, PIECES), ...PIECES]
      if (!part.next({cur, hold: null, swapped: false, queue, stage: 0, mask: 0})) continue
      bags.splice(0, Infinity, cur, ...queue.slice(0, n * 7 - 1))
      break
    }
  }
  return [...bags, ...shuffle(rng, PIECES)]
}

const NEXT_MS = 1100

/** 隨機順序蓋洞口：出塊順序打散，可以暫存，蓋法只要最後拼得起來就算對 */
export class RouteDrill extends Guided {
  get canHold() {
    return true
  }
  solved = 0
  stage = 0
  mask = 0
  /** 這一題的整串順序，畫面列出目前這一袋 */
  order: Piece[] = []
  private plans!: Planner
  private wait = 0
  private move: {sign: string; to: Move | null} = {sign: '', to: null}

  constructor(seed: number, readonly live: boolean) {
    super(seed, live ? DEFAULT_TEMPO : STILL)
    this.restart()
  }

  get stages() {
    return this.plans.stages
  }
  /** 已經出過幾塊（含手上這塊） */
  get dealt() {
    return this.order.length - this.engine.mark().bag.queue.length
  }

  private get at(): At {
    const {active, hold, holdUsed} = this.engine
    return {cur: active?.piece ?? null, hold, swapped: holdUsed, queue: this.engine.mark().bag.queue, stage: this.stage, mask: this.mask}
  }
  /** 這一袋蓋好之後的樣子，含最後的 T */
  get shape(): Grid {
    const s = this.stages[Math.min(this.stage, this.stages.length - 1)]
    return [...s.steps, s.spin].reduce(placed, s.start)
  }

  /** 下一步該放哪裡，或該暫存 */
  private get todo(): Move | null {
    if (!this.engine.active) return null
    const now = this.at
    const sign = JSON.stringify(now)
    if (sign !== this.move.sign) this.move = {sign, to: this.plans.next(now)}
    return this.move.to
  }
  get goal() {
    const m = this.todo
    return m && m !== 'hold' ? at(m) : null
  }
  get target() {
    return this.hints && this.goal ? cellsOf(this.goal) : null
  }
  get plan(): Hint[] | null {
    return this.todo === 'hold' ? [{key: 'hold', times: 1}] : super.plan
  }
  get next() {
    return this.engine.preview
  }

  private deal() {
    this.plans = new Planner(chainOf(CHAINS[randInt(this.rng, CHAINS.length)], rand(this.rng) < 0.5))
    this.stage = this.mask = 0
    this.order = dealFor(this.plans, this.rng)
    this.setup(boardOf([]), this.order)
  }

  restart() {
    this.solved = 0
    this.skip()
  }

  /** 換一題，已完成的題數不歸零 */
  skip() {
    this.wait = 0
    this.note = ''
    this.deal()
  }

  press(a: Parameters<Guided['press']>[0]) {
    if (a !== 'hold') return super.press(a)
    if (!this.engine.active || this.engine.holdUsed) return
    this.engine.press('hold')
    if (!this.todo) this.retry('這塊現在暫存的話，後面會卡住。已經幫你退回來。')
    else this.note = ''
  }

  protected judge(cells: Cells, r: LockResult) {
    const {steps, spin} = this.stages[this.stage]
    const full = this.mask === (1 << steps.length) - 1
    if (full && sameCells(cells, cellsOf(at(spin)))) {
      if (r.tspin !== 'full' || r.lines !== 2) return this.retry('T 要用轉的進去。先貼到最底，再按旋轉。')
      this.stage++
      this.mask = 0
      this.note = '漂亮！'
      if (this.stage < this.stages.length) return void (this.now = this.engine.mark())
      this.solved++
      this.engine.active = null
      this.wait = NEXT_MS
      return
    }
    const k = steps.findIndex((s, i) => !(this.mask >> i & 1) && sameCells(cells, cellsOf(at(s))))
    if (k < 0) return this.retry('和圖上的形狀不一樣，已經幫你拿回這一塊。')
    this.mask |= 1 << k
    if (!this.todo) {
      this.mask &= ~(1 << k)
      return this.retry('先放這裡的話，後面會有方塊放不進去。換個順序，或先暫存。')
    }
    this.note = ''
    this.now = this.engine.mark()
  }

  update(dt: number) {
    if (this.wait > 0 && (this.wait -= dt) <= 0) {
      this.note = ''
      this.deal()
    }
    super.update(dt)
  }
}
