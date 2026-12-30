import {DEFAULT_HANDLING, DEFAULT_TEMPO, FEEL, type Handling, type Tempo} from '../config/feel'
import {Bag} from './bag'
import {cellsOf, clearBottom, COLS, dropped, emptyGrid, fits, HIDDEN, removeRows, ROWS, type Active, type Grid} from './board'
import {BOMB, chain, detonated, fullRows, plantMines, pushGarbage, type GarbageRow} from './garbage'
import {I, kicks, O, T, type Piece} from './pieces'

export type Action = 'left' | 'right' | 'soft' | 'hard' | 'cw' | 'ccw' | 'flip' | 'hold'
export type TSpin = 'none' | 'mini' | 'full'

/** 落塊結果；傷害由房主依這份事件計算。 */
export interface LockResult {
  /** 一般消行 */
  lines: number
  /** 炸掉的行 */
  bombs: number
  tspin: TSpin
}

/** 給畫面與音效用的事件，不影響規則 */
export type Fx =
  | {t: 'move' | 'rotate' | 'hold' | 'land'}
  | {t: 'hard'; cells: (readonly [number, number])[]; from: number}
  | {t: 'lock'; cells: (readonly [number, number])[]; piece: Piece}
  | {t: 'clear'; rows: {y: number; cells: number[]}[]; result: LockResult}
  | {t: 'rise'; rows: number}
  | {t: 'sweep'; rows: {y: number; cells: number[]}[]}

/** 某一塊剛出現時的盤面，復原用 */
export interface Mark {
  grid: Grid
  hold: Piece | null
  active: Active | null
  pending: GarbageRow[]
  bag: ReturnType<Bag['save']>
}

/** 單人盤面。只管自己的盤面，不知道傷害與隊友。 */
export class Engine {
  grid: Grid = emptyGrid()
  active: Active | null = null
  hold: Piece | null = null
  holdUsed = false
  over = false
  /** 等著從底部升上來的垃圾行 */
  pending: GarbageRow[] = []
  /** 保護期間垃圾行不會升上來 */
  guarded = false
  /** 暫存被鎖住 */
  holdLocked = false
  tempo: Tempo = DEFAULT_TEMPO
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

  mark(): Mark {
    return structuredClone({grid: this.grid, hold: this.hold, active: this.active, pending: this.pending, bag: this.bag.save()})
  }

  /** 回到某一塊剛出現的時候 */
  restore(mark: Mark) {
    const m = structuredClone(mark)
    this.grid = m.grid
    this.hold = m.hold
    this.active = m.active
    this.pending = m.pending
    this.bag.load(m.bag)
    this.over = this.holdUsed = false
    this.fallT = this.lockT = this.resets = 0
    this.spin = -1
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
      // 按下當場走一格，點得再快也算數；之後照軟降速度一格一格落
      this.fallT = 0
      if (!this.over && this.active && this.canMove(0, 1)) this.stepDown()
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
    const step = this.held.soft ? Math.min(this.handling.soft, this.tempo.gravity) : this.tempo.gravity
    this.fallT = Math.min(this.fallT + dt, step * ROWS)
    while (this.active && this.fallT >= step && this.canMove(0, 1)) {
      this.fallT -= step
      this.stepDown()
    }
    if (!this.active || this.canMove(0, 1)) return
    this.fallT = 0
    this.lockT += dt
    if (this.lockT >= this.tempo.lock) this.lock()
  }

  private stepDown() {
    this.active!.y++
    this.spin = -1
    this.lockT = 0
    if (!this.canMove(0, 1)) this.fx.push({t: 'land'})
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
    return !this.holdUsed && !this.holdLocked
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
    const result = this.resolve(cells, tspin)
    this.onLock(result)
    if (this.over) return
    const gone = result.lines + result.bombs
    // 整塊都停在看不見的地方就是堆滿了
    if (!gone && cells.every(([, y]) => y < HIDDEN)) return this.topOut()
    // 消行抵銷待收的垃圾行；沒消行才會升上來
    if (gone) this.pending.splice(0, gone)
    else if (!this.rise()) return this.topOut()
    this.spawn()
  }

  private rise(): boolean {
    if (!this.pending.length || this.guarded) return true
    const rows = this.pending.splice(0, FEEL.riseMax)
    const {grid, overflow} = pushGarbage(this.grid, rows)
    this.grid = grid
    this.fx.push({t: 'rise', rows: rows.length})
    return !overflow
  }

  /** 消行與引爆，回傳實際清掉幾行 */
  protected resolve(cells: (readonly [number, number])[], tspin: TSpin): LockResult {
    const full = fullRows(this.grid)
    const blown = detonated(this.grid, cells)
    const result = {lines: full.length, bombs: blown.length, tspin}
    const rows = [...full, ...blown]
    if (rows.length) {
      this.fx.push({t: 'clear', rows: this.snapshot(rows), result})
      this.grid = removeRows(this.grid, rows)
    }
    return result
  }

  private snapshot(rows: number[]) {
    return rows.map(y => ({y, cells: this.grid[y]}))
  }

  /** 盤面變動後，正在落下的方塊若被卡住就往上推 */
  private settle() {
    const a = this.active
    if (!a) return
    while (a.y > -3 && !fits(this.grid, a)) a.y--
  }

  /** 技能或道具清掉底部幾行，不算消行 */
  sweep(n: number) {
    if (this.over) return
    const rows = Array.from({length: n}, (_, i) => ROWS - 1 - i)
    this.fx.push({t: 'sweep', rows: this.snapshot(rows)})
    this.grid = clearBottom(this.grid, n)
    this.settle()
  }

  /** 復活：清掉底部幾行後繼續 */
  revive(rows: number) {
    this.over = false
    this.pending = []
    this.sweep(rows)
    // 緩衝區可能還有殘塊，清掉才有地方出生
    for (let y = 0; y < HIDDEN; y++) this.grid[y] = Array(COLS).fill(0)
    this.spawn()
  }

  /** 接下來 n 塊換成指定方塊 */
  forceNext(n: number, piece: Piece) {
    this.bag.replace(n, piece)
  }

  mine(n: number) {
    this.grid = plantMines(this.grid, n)
    this.settle()
  }

  /** 引爆盤面上最高的一個炸彈（會連鎖），不算消行 */
  fuse(): boolean {
    const y = this.grid.findIndex(r => r.includes(BOMB))
    if (y < 0 || this.over) return false
    const rows = chain(this.grid, [y])
    this.fx.push({t: 'sweep', rows: this.snapshot(rows)})
    this.grid = removeRows(this.grid, rows)
    this.settle()
    return true
  }
}
