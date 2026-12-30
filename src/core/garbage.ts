import {COLS, ROWS, type Grid, type Row} from './board'
import {randInt, type RngState} from './rng'

export const GARBAGE = 8
export const BOMB = 9

/** 一列垃圾：at 是缺口位置，或炸彈格的位置 */
export interface GarbageRow {
  at: number
  bomb: boolean
}

export const makeRow = ({at, bomb}: GarbageRow): Row =>
  Array.from({length: COLS}, (_, x) => (x === at ? (bomb ? BOMB : 0) : GARBAGE))

/** 產生一次攻擊的垃圾行；一般缺口對齊，messy 時每行不同。 */
export function rollGarbage(rng: RngState, rows: number, bombs = 0, messy = false): GarbageRow[] {
  let at = randInt(rng, COLS)
  return Array.from({length: rows}, (_, i) => {
    if (messy && i) at = (at + 1 + randInt(rng, COLS - 1)) % COLS
    return {at, bomb: i < bombs}
  })
}

/** 從底部推入垃圾行；把方塊頂出最上緣時 overflow 為真。 */
export function pushGarbage(grid: Grid, rows: GarbageRow[]): {grid: Grid; overflow: boolean} {
  const overflow = grid.slice(0, rows.length).some(r => r.some(c => c !== 0))
  return {grid: [...grid.slice(rows.length), ...rows.map(makeRow)], overflow}
}

export const isBombRow = (row: Row) => row.includes(BOMB)

/** 一般消行：整列填滿且沒有炸彈格 */
export const fullRows = (grid: Grid) => grid.flatMap((r, y) => (r.every(c => c !== 0) && !isBombRow(r) ? [y] : []))

/** 從起爆列往上下相鄰的炸彈行連鎖 */
export function chain(grid: Grid, seeds: number[]): number[] {
  const hit = new Set<number>()
  const queue = seeds.filter(y => y >= 0 && y < ROWS && isBombRow(grid[y]))
  while (queue.length) {
    const y = queue.pop()!
    if (hit.has(y)) continue
    hit.add(y)
    for (const n of [y - 1, y + 1]) if (n >= 0 && n < ROWS && isBombRow(grid[n])) queue.push(n)
  }
  return [...hit].sort((a, b) => a - b)
}

/** 引爆條件：剛落下的方塊壓在炸彈上，或緊鄰的行被消除 */
export const detonated = (grid: Grid, cells: readonly (readonly [number, number])[], cleared: number[]) =>
  chain(grid, [
    ...cells.flatMap(([x, y]) => (y + 1 < ROWS && y >= 0 && grid[y + 1][x] === BOMB ? [y + 1] : [])),
    ...cleared.flatMap(y => [y - 1, y + 1])
  ])

/** 把最底下 n 行垃圾行改成炸彈行，缺口補上炸彈 */
export function plantMines(grid: Grid, n: number): Grid {
  const out = [...grid]
  for (let y = ROWS - 1; y >= 0 && n > 0; y--) {
    const row = grid[y]
    if (!row.includes(GARBAGE) || isBombRow(row)) continue
    const hole = row.indexOf(0)
    out[y] = row.map((c, x) => (x === hole ? BOMB : c || GARBAGE))
    n--
  }
  return out
}
