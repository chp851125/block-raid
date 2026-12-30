import {SHAPES, type Piece} from './pieces'

export const COLS = 10
/** 看得到的高度 */
export const VISIBLE = 20
/** 上方看不到的緩衝列 */
export const HIDDEN = 4
export const ROWS = VISIBLE + HIDDEN

export type Row = number[]
export type Grid = Row[]

export const emptyRow = (): Row => Array<number>(COLS).fill(0)
export const emptyGrid = (): Grid => Array.from({length: ROWS}, emptyRow)

export interface Active {
  piece: Piece
  rot: number
  x: number
  y: number
}

export const cellsOf = (a: Active) => SHAPES[a.piece][a.rot].map(([x, y]) => [a.x + x, a.y + y] as const)

/** 超出左右與底部算碰撞；頂端以上視為空的。 */
export const fits = (grid: Grid, a: Active) =>
  cellsOf(a).every(([x, y]) => x >= 0 && x < COLS && y < ROWS && (y < 0 || grid[y][x] === 0))

/** 落到底的位置 */
export function dropped(grid: Grid, a: Active): Active {
  let y = a.y
  while (fits(grid, {...a, y: y + 1})) y++
  return {...a, y}
}

/** 移除指定的列，上方往下掉。 */
export function removeRows(grid: Grid, rows: Iterable<number>): Grid {
  const gone = new Set(rows)
  const kept = grid.filter((_, y) => !gone.has(y))
  return [...Array.from({length: gone.size}, emptyRow), ...kept]
}

/** 清掉底部 n 列 */
export const clearBottom = (grid: Grid, n: number) => removeRows(grid, Array.from({length: n}, (_, i) => ROWS - 1 - i))

export const stackHeight = (grid: Grid) => {
  const top = grid.findIndex(r => r.some(c => c !== 0))
  return top < 0 ? 0 : ROWS - top
}
