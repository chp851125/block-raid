import {cellsOf, fits, type Active, type Grid} from './board'
import {entry, type Action} from './engine'
import {fullRows} from './garbage'
import {T} from './pieces'
import {tspinOf, turned} from './tspin'

export type Cells = readonly (readonly [number, number])[]
type Step = Extract<Action, 'left' | 'right' | 'cw' | 'ccw' | 'soft' | 'hard'>
/** 接下來要按的鍵；times 是按幾次，soft 是按住到貼底 */
export interface Hint {
  key: Step | 'hold'
  times: number
}

interface Node {
  at: Active
  cost: number
  from: Node | null
  step: Step | null
  kick: number
}

/** 照人的習慣排：先轉、再平移、最後才往下；所以越低的時候轉或移越貴 */
function moves(grid: Grid, n: Node): Node[] {
  const {at, cost} = n
  const out: Node[] = []
  const add = (to: Active | undefined, step: Step, price: number, kick = -1) =>
    to && out.push({at: to, cost: cost + price, from: n, step, kick})
  for (const [step, turn] of [['cw', 1], ['ccw', 3]] as const) {
    const t = turned(grid, at, turn)
    // 移過之後才轉比較貴，提示才會固定是先轉再移
    add(t?.at, step, 10 + at.y + (n.step === 'left' || n.step === 'right' ? 0.5 : 0), t?.kick)
  }
  for (const [step, dx, dy] of [['left', -1, 0], ['right', 1, 0], ['soft', 0, 1]] as const) {
    const to = {...at, x: at.x + dx, y: at.y + dy}
    add(fits(grid, to) ? to : undefined, step, dy ? 0.001 : 4 + at.y)
  }
  return out
}

/** 從 start 走得到的所有位置，由便宜到貴 */
function* walk(grid: Grid, start: Active): Generator<Node> {
  const done = new Set<string>()
  const open: Node[] = [{at: start, cost: 0, from: null, step: null, kick: -1}]
  while (open.length) {
    let i = 0
    for (let k = 1; k < open.length; k++) if (open[k].cost < open[i].cost) i = k
    const [n] = open.splice(i, 1)
    const key = `${n.at.rot},${n.at.x},${n.at.y}`
    if (done.has(key)) continue
    done.add(key)
    yield n
    open.push(...moves(grid, n))
  }
}

export const sameCells = (a: Cells, b: Cells) => a.length === b.length && a.every(([x, y]) => b.some(c => c[0] === x && c[1] === y))

/** 從目前位置到目標格要按哪些鍵；已經到不了就回傳 null */
export function route(grid: Grid, from: Active, goal: Cells): Hint[] | null {
  for (const n of walk(grid, from)) {
    if (!sameCells(cellsOf(n.at), goal)) continue
    const out: Hint[] = []
    for (let k: Node | null = n; k?.step; k = k.from) {
      if (out[0]?.key === k.step) out[0].times++
      else out.unshift({key: k.step, times: 1})
    }
    if (out.at(-1)?.key === 'soft') out.pop()
    return [...out, {key: 'hard', times: 1}]
  }
  return null
}

/** 目前盤面上最好的 T 轉位置（真的轉得進去、而且消得到行），沒有就是 null */
export function findSpin(grid: Grid): Cells | null {
  const start = entry(T)
  if (!fits(grid, start)) return null
  let best: Cells | null = null
  let most = 0
  for (const n of walk(grid, start)) {
    for (const {at, kick} of moves(grid, n)) {
      if (kick < 0 || fits(grid, {...at, y: at.y + 1}) || tspinOf(grid, at, kick) !== 'full') continue
      const cells = cellsOf(at)
      if (cells.some(c => c[1] < 0)) continue
      const after = grid.map(r => [...r])
      for (const [x, y] of cells) after[y][x] = T
      const lines = fullRows(after).length
      if (lines > most) [best, most] = [cells, lines]
    }
  }
  return best
}
