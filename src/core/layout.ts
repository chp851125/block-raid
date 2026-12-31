import {layoutOf, type LayoutId} from '../data/layouts'
import {emptyGrid, ROWS, type Grid} from './board'

/** 顏色字母對應的方塊編號，順序同 pieces.ts */
const COLORS = 'IOTSZJL'

/** 開場的盤面：圖案貼著底部，其餘是空的；沒有指定就是空盤面 */
export function layoutGrid(id?: LayoutId | null): Grid {
  const grid = emptyGrid()
  const rows = id ? layoutOf(id).rows : []
  rows.forEach((r, i) => (grid[ROWS - rows.length + i] = [...r].map(c => COLORS.indexOf(c) + 1)))
  return grid
}
