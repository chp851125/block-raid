/** 七種經典 Tetromino。編號 1–7 同時是盤面格子的值。 */
export const I = 1
export const O = 2
export const T = 3
export const S = 4
export const Z = 5
export const J = 6
export const L = 7
export const PIECES = [I, O, T, S, Z, J, L] as const
export type Piece = (typeof PIECES)[number]
export type Cell = readonly [x: number, y: number]

const BASE: Record<Piece, {size: number; cells: Cell[]}> = {
  [I]: {size: 4, cells: [[0, 1], [1, 1], [2, 1], [3, 1]]},
  [O]: {size: 2, cells: [[0, 0], [1, 0], [0, 1], [1, 1]]},
  [T]: {size: 3, cells: [[1, 0], [0, 1], [1, 1], [2, 1]]},
  [S]: {size: 3, cells: [[1, 0], [2, 0], [0, 1], [1, 1]]},
  [Z]: {size: 3, cells: [[0, 0], [1, 0], [1, 1], [2, 1]]},
  [J]: {size: 3, cells: [[0, 0], [0, 1], [1, 1], [2, 1]]},
  [L]: {size: 3, cells: [[2, 0], [0, 1], [1, 1], [2, 1]]}
}

/** 每種方塊四個方向的格子（0 出生、1 順時針、2 倒轉、3 逆時針） */
export const SHAPES = Object.fromEntries(
  PIECES.map(p => {
    const {size, cells} = BASE[p]
    const rots: Cell[][] = [cells]
    for (let i = 1; i < 4; i++) rots.push(rots[i - 1].map(([x, y]) => [size - 1 - y, x] as const))
    return [p, rots]
  })
) as Record<Piece, Cell[][]>

/** 標準踢牆表，y 向上為正；鍵為「起始方向→目標方向」。 */
const KICKS: Record<string, Cell[]> = {
  '01': [[0, 0], [-1, 0], [-1, 1], [0, -2], [-1, -2]],
  '10': [[0, 0], [1, 0], [1, -1], [0, 2], [1, 2]],
  '12': [[0, 0], [1, 0], [1, -1], [0, 2], [1, 2]],
  '21': [[0, 0], [-1, 0], [-1, 1], [0, -2], [-1, -2]],
  '23': [[0, 0], [1, 0], [1, 1], [0, -2], [1, -2]],
  '32': [[0, 0], [-1, 0], [-1, -1], [0, 2], [-1, 2]],
  '30': [[0, 0], [-1, 0], [-1, -1], [0, 2], [-1, 2]],
  '03': [[0, 0], [1, 0], [1, 1], [0, -2], [1, -2]]
}
const KICKS_I: Record<string, Cell[]> = {
  '01': [[0, 0], [-2, 0], [1, 0], [-2, -1], [1, 2]],
  '10': [[0, 0], [2, 0], [-1, 0], [2, 1], [-1, -2]],
  '12': [[0, 0], [-1, 0], [2, 0], [-1, 2], [2, -1]],
  '21': [[0, 0], [1, 0], [-2, 0], [1, -2], [-2, 1]],
  '23': [[0, 0], [2, 0], [-1, 0], [2, 1], [-1, -2]],
  '32': [[0, 0], [-2, 0], [1, 0], [-2, -1], [1, 2]],
  '30': [[0, 0], [1, 0], [-2, 0], [1, -2], [-2, 1]],
  '03': [[0, 0], [-1, 0], [2, 0], [-1, 2], [2, -1]]
}
/** 180 度旋轉只做簡單的上下左右微調 */
const KICKS_180: Cell[] = [[0, 0], [0, 1], [1, 0], [-1, 0], [0, -1]]

export function kicks(piece: Piece, from: number, to: number): readonly Cell[] {
  if (piece === O) return [[0, 0]]
  if ((from + 2) % 4 === to) return KICKS_180
  return (piece === I ? KICKS_I : KICKS)[`${from}${to}`]
}
