import {COLS, ROWS, type Grid, type Row} from './board'
import {randInt, type RngState} from './rng'

export const GARBAGE = 8
export const BOMB = 9

/** 一列垃圾：整行填滿，at 是炸彈格的位置 */
export interface GarbageRow {
  at: number
}

export const makeRow = ({at}: GarbageRow): Row => Array.from({length: COLS}, (_, x) => (x === at ? BOMB : GARBAGE))

/** 產生一次攻擊的垃圾行；一般炸彈對齊，messy 時每兩行換一欄。 */
export function rollGarbage(rng: RngState, rows: number, messy = false): GarbageRow[] {
  let at = randInt(rng, COLS)
  return Array.from({length: rows}, (_, i) => {
    if (messy && i && i % 2 === 0) at = (at + 1 + randInt(rng, COLS - 1)) % COLS
    return {at}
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

/** 從起爆列往上下連鎖；緊鄰的炸彈行要炸彈在同一欄才會一起爆 */
export function chain(grid: Grid, seeds: number[]): number[] {
  const hit = new Set<number>()
  const queue = seeds.filter(y => y >= 0 && y < ROWS && isBombRow(grid[y]))
  while (queue.length) {
    const y = queue.pop()!
    if (hit.has(y)) continue
    hit.add(y)
    for (const n of [y - 1, y + 1]) if (n >= 0 && n < ROWS && grid[n][grid[y].indexOf(BOMB)] === BOMB) queue.push(n)
  }
  return [...hit].sort((a, b) => a - b)
}

/** 引爆條件：剛落下的方塊直接碰到炸彈格。旁邊的行被消除不算。 */
export const detonated = (grid: Grid, cells: readonly (readonly [number, number])[]) =>
  chain(grid, cells.flatMap(([x, y]) => (y + 1 < ROWS && y >= 0 && grid[y + 1][x] === BOMB ? [y + 1] : [])))

/** 把最底下 n 行有方塊的普通行改成炸彈行；炸彈放在堆得最低的那一欄，才壓得到 */
export function plantMines(grid: Grid, n: number): Grid {
  const top = Array.from({length: COLS}, (_, x) => {
    const y = grid.findIndex(r => r[x] !== 0)
    return y < 0 ? ROWS : y
  })
  const at = top.indexOf(Math.max(...top))
  const out = [...grid]
  for (let y = ROWS - 1; y >= 0 && n > 0; y--) {
    if (isBombRow(grid[y]) || grid[y].every(c => c === 0)) continue
    out[y] = makeRow({at})
    n--
  }
  return out
}
