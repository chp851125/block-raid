import {COLS, fits, ROWS, type Active, type Grid} from './board'
import {kicks, T} from './pieces'

export type TSpin = 'none' | 'mini' | 'full'

/** 旋轉後的位置與用了第幾個踢牆；轉不動回傳 null */
export function turned(grid: Grid, a: Active, turn: number): {at: Active; kick: number} | null {
  const rot = (a.rot + turn) % 4
  const list = kicks(a.piece, a.rot, rot)
  for (let kick = 0; kick < list.length; kick++) {
    const [dx, dy] = list[kick]
    const at = {...a, rot, x: a.x + dx, y: a.y - dy}
    if (fits(grid, at)) return {at, kick}
  }
  return null
}

/** 停在這裡算不算 T 轉。kick 是最後一次旋轉用的踢牆，最後一步不是旋轉就傳 -1 */
export function tspinOf(grid: Grid, a: Active, kick: number): TSpin {
  if (a.piece !== T || kick < 0) return 'none'
  const solid = (x: number, y: number) => x < 0 || x >= COLS || y >= ROWS || (y >= 0 && grid[y][x] !== 0)
  // 由左上起順時針的四個角；尖端朝向的兩角是正面
  const c = [solid(a.x, a.y), solid(a.x + 2, a.y), solid(a.x + 2, a.y + 2), solid(a.x, a.y + 2)]
  if (c.filter(Boolean).length < 3) return 'none'
  return (c[a.rot] && c[(a.rot + 1) % 4]) || kick === 4 ? 'full' : 'mini'
}
