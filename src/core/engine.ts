import {DEFAULT_HANDLING, FEEL, type Handling} from '../config/feel'
import {Bag} from './bag'
import {cellsOf, COLS, dropped, emptyGrid, fits, HIDDEN, removeRows, ROWS, type Active, type Grid} from './board'
import {I, kicks, O, T, type Piece} from './pieces'

export type Action = 'left' | 'right' | 'soft' | 'hard' | 'cw' | 'ccw' | 'flip' | 'hold'
export type TSpin = 'none' | 'mini' | 'full'

/** 落塊結果；傷害由房主依這份事件計算。 */
export interface LockResult {
  lines: number
  tspin: TSpin
}

/** 給畫面與音效用的事件，不影響規則 */
export type Fx =
  | {t: 'move' | 'rotate' | 'hold' | 'land'}
  | {t: 'hard'; cells: (readonly [number, number])[]; from: number}
  | {t: 'lock'; cells: (readonly [number, number])[]; piece: Piece}
  | {t: 'clear'; rows: {y: number; cells: number[]}[]; result: LockResult}

/** 單人盤面。只管自己的盤面，不知道傷害與隊友。 */
export class Engine {
  grid: Grid = emptyGrid()
  active: Active | null = null
  hold: Piece | null = null
  holdUsed = false
  over = false
  fx: Fx[] = []
  onLock: (r: LockResult) => void = () => {}
  onTopOut: () => void = () => {}

  protected bag: Bag
  private dir: -1 | 0 | 1 = 0
  private held = {left: false, right: false, soft: false}
  private dasT = 0
  private arrT = 0
  private fallT = 0
  private lockT = 0
  private resets = 0
  /** 最後一個成功的動作是不是旋轉，以及用了第幾個踢牆位置 */
  private spin = -1

  constructor(seed: number, public handling: Handling = DEFAULT_HANDLING) {
    this.bag = new Bag(seed)
    this.spawn()
  }

  get preview(): Piece[] {
    return this.bag.peek(FEEL.preview)
  }

  get ghost(): Active | null {
    return this.active && dropped(this.grid, this.active)
  }

  press(a: Action) {
    if (a === 'left' || a === 'right') {
      this.held[a] = true
      this.dir = a === 'left' ? -1 : 1
      this.dasT = this.arrT = 0
      this.shift(this.dir)
    } else if (a === 'soft') {
      this.held.soft = true
      this.fallT = Infinity
    } else if (a === 'hard') this.hardDrop()
    else if (a === 'cw') this.rotate(1)
    else if (a === 'ccw') this.rotate(3)
    else if (a === 'flip') this.rotate(2)
    else this.swapHold()
  }

  release(a: Action) {
    if (a === 'soft') this.held.soft = false
    if (a !== 'left' && a !== 'right') return
    this.held[a] = false
    // 放開一邊時，若另一邊還按著就改往那邊
    const dir = this.held.left ? -1 : this.held.right ? 1 : 0
    if (dir !== this.dir) {
      this.dir = dir
      this.dasT = this.arrT = 0
      if (dir) this.shift(dir)
    }
  }

  releaseAll() {
    this.held = {left: false, right: false, soft: false}
    this.dir = 0
  }

  update(dt: number) {
    if (this.over || !this.active) return
    this.autoShift(dt)
    this.fall(dt)
  }

  private autoShift(dt: number) {
    if (!this.dir) return
    const before = this.dasT
    this.dasT += dt
    if (this.dasT < this.handling.das) return
    this.arrT += dt - Math.max(0, this.handling.das - before)
    if (this.handling.arr <= 0) {
      while (this.shift(this.dir));
      return
    }
    while (this.arrT >= this.handling.arr) {
      this.arrT -= this.handling.arr
      if (!this.shift(this.dir)) {
        this.arrT = 0
        break
      }
    }
  }

  private fall(dt: number) {
    const step = this.held.soft ? FEEL.gravityMs / FEEL.softFactor : FEEL.gravityMs
    this.fallT = Math.min(this.fallT + dt, step * ROWS)
    while (this.active && this.fallT >= step && this.canMove(0, 1)) {
      this.fallT -= step
      this.active.y++
      this.spin = -1
      this.lockT = 0
      if (!this.canMove(0, 1)) this.fx.push({t: 'land'})
    }
    if (!this.active || this.canMove(0, 1)) return
    this.fallT = 0
    this.lockT += dt
    if (this.lockT >= FEEL.lockMs) this.lock()
  }

  private canMove(dx: number, dy: number) {
    const a = this.active!
    return fits(this.grid, {...a, x: a.x + dx, y: a.y + dy})
  }

  /** 移動或旋轉成功後重置鎖定延遲，有次數上限以免無限拖延 */
  private touched() {
    if (this.resets >= FEEL.lockResets) return
    if (this.lockT > 0) this.resets++
    this.lockT = 0
  }

  private shift(dx: number): boolean {
    if (this.over || !this.active || !this.canMove(dx, 0)) return false
    this.active.x += dx
    this.spin = -1
    this.touched()
    this.fx.push({t: 'move'})
    return true
  }

  private rotate(turn: number) {
    const a = this.active
    if (this.over || !a) return
    const rot = (a.rot + turn) % 4
    const at = kicks(a.piece, a.rot, rot).findIndex(([dx, dy]) => fits(this.grid, {...a, rot, x: a.x + dx, y: a.y - dy}))
    if (at < 0) return
    const [dx, dy] = kicks(a.piece, a.rot, rot)[at]
    this.active = {...a, rot, x: a.x + dx, y: a.y - dy}
    this.spin = at
    this.touched()
    this.fx.push({t: 'rotate'})
  }

  private hardDrop() {
    if (this.over || !this.active) return
    const from = this.active.y
    const to = dropped(this.grid, this.active)
    if (to.y !== from) this.spin = -1
    this.active = to
    this.fx.push({t: 'hard', cells: cellsOf(to), from: to.y - from})
    this.lock()
  }

  protected canHold() {
    return !this.holdUsed
  }

  private swapHold() {
    if (this.over || !this.active || !this.canHold()) return
    const out = this.hold
    this.hold = this.active.piece
    this.spawn(out ?? undefined)
    this.holdUsed = true
    this.fx.push({t: 'hold'})
  }

  protected spawn(piece: Piece = this.bag.next()) {
    this.holdUsed = false
    this.fallT = this.lockT = this.resets = 0
    this.spin = -1
    const x = piece === O ? 4 : 3
    this.active = {piece, rot: 0, x, y: HIDDEN - 2 - (piece === I ? 1 : 0)}
    if (!fits(this.grid, this.active)) this.topOut()
    else if (this.canMove(0, 1)) this.active.y++
  }

  protected topOut() {
    if (this.over) return
    this.over = true
    this.active = null
    this.releaseAll()
    this.onTopOut()
  }

  private tspin(a: Active): TSpin {
    if (a.piece !== T || this.spin < 0) return 'none'
    const solid = (x: number, y: number) => x < 0 || x >= COLS || y >= ROWS || (y >= 0 && this.grid[y][x] !== 0)
    // 由左上起順時針的四個角；尖端朝向的兩角是正面
    const c = [solid(a.x, a.y), solid(a.x + 2, a.y), solid(a.x + 2, a.y + 2), solid(a.x, a.y + 2)]
    if (c.filter(Boolean).length < 3) return 'none'
    return (c[a.rot] && c[(a.rot + 1) % 4]) || this.spin === 4 ? 'full' : 'mini'
  }

  protected lock() {
    const a = this.active!
    const tspin = this.tspin(a)
    const cells = cellsOf(a)
    for (const [x, y] of cells) if (y >= 0) this.grid[y][x] = a.piece
    this.fx.push({t: 'lock', cells, piece: a.piece})
    const lines = this.resolve(cells, tspin)
    this.onLock({lines, tspin})
    if (this.over) return
    // 整塊都停在看不見的地方就是堆滿了
    if (!lines && cells.every(([, y]) => y < HIDDEN)) return this.topOut()
    this.spawn()
  }

  /** 消行，回傳實際消掉幾行 */
  protected resolve(_cells: (readonly [number, number])[], tspin: TSpin): number {
    const full = this.grid.flatMap((r, y) => (r.every(c => c !== 0) ? [y] : []))
    if (!full.length) return 0
    this.fx.push({t: 'clear', rows: full.map(y => ({y, cells: this.grid[y]})), result: {lines: full.length, tspin}})
    this.grid = removeRows(this.grid, full)
    return full.length
  }
}
