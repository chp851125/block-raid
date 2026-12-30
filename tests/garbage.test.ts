import {expect, it} from 'vitest'
import {emptyGrid, HIDDEN, ROWS} from '../src/core/board'
import {Engine, type LockResult} from '../src/core/engine'
import {BOMB, GARBAGE, makeRow, plantMines, pushGarbage, rollGarbage} from '../src/core/garbage'
import {O} from '../src/core/pieces'

const make = () => {
  const e = new Engine(3)
  const locks: LockResult[] = []
  e.onLock = r => locks.push(r)
  e.active = {piece: O, rot: 0, x: 0, y: HIDDEN}
  return {e, locks}
}
const bombs = (e: Engine, ats: number[]) => ats.forEach((at, i) => (e.grid[ROWS - ats.length + i] = makeRow({at, bomb: true})))

it('一次攻擊的缺口對齊；messy 時相鄰兩行不同', () => {
  expect(new Set(rollGarbage({s: 5}, 6).map(r => r.at)).size).toBe(1)
  const messy = rollGarbage({s: 5}, 20, 0, true)
  for (let i = 1; i < 20; i++) expect(messy[i].at).not.toBe(messy[i - 1].at)
  expect(rollGarbage({s: 5}, 4, 2).filter(r => r.bomb)).toHaveLength(2)
})
it('垃圾行把方塊頂出去算溢出', () => {
  const g = emptyGrid()
  g[1][4] = 1
  expect(pushGarbage(g, [{at: 0, bomb: false}]).overflow).toBe(false)
  expect(pushGarbage(g, [{at: 0, bomb: false}, {at: 0, bomb: false}]).overflow).toBe(true)
})
it('沒消行時待收垃圾升上來，消行時一行抵一行', () => {
  const {e} = make()
  e.pending = rollGarbage({s: 1}, 2)
  e.press('hard')
  expect(e.pending).toHaveLength(0)
  expect(e.grid[ROWS - 1]).toContain(GARBAGE)

  const b = make()
  for (const y of [ROWS - 1, ROWS - 2]) b.e.grid[y] = [0, 0, 1, 1, 1, 1, 1, 1, 1, 1]
  b.e.pending = rollGarbage({s: 1}, 3)
  b.e.press('hard')
  expect(b.locks[0].lines).toBe(2)
  expect(b.e.pending).toHaveLength(1)
  expect(b.e.grid.flat().some(c => c === GARBAGE)).toBe(false)
})
it('保護期間垃圾不會升上來', () => {
  const {e} = make()
  e.guarded = true
  e.pending = rollGarbage({s: 1}, 2)
  e.press('hard')
  expect(e.pending).toHaveLength(2)
})
it('壓到炸彈會清掉該行並連鎖相鄰炸彈行', () => {
  const {e, locks} = make()
  bombs(e, [0, 7, 3])
  e.press('hard')
  expect(locks[0]).toEqual({lines: 0, bombs: 3, tspin: 'none'})
  expect(e.grid.flat().filter(c => c === BOMB || c === GARBAGE)).toHaveLength(0)
})
it('沒壓到炸彈不會爆，整行填滿也不算一般消行', () => {
  const {e, locks} = make()
  bombs(e, [9])
  e.press('hard')
  expect(locks[0].bombs).toBe(0)
  expect(e.grid[ROWS - 1]).toContain(BOMB)
})
it('中間隔著一般垃圾行就不會連鎖；緊鄰的行被消除會引爆', () => {
  const {e, locks} = make()
  bombs(e, [0, 0, 0])
  e.grid[ROWS - 2] = makeRow({at: 5, bomb: false})
  e.press('hard')
  expect(locks[0].bombs).toBe(1)

  const b = make()
  bombs(b.e, [8])
  b.e.grid[ROWS - 2] = [0, 0, 1, 1, 1, 1, 1, 1, 1, 1]
  b.e.press('hard')
  expect(b.locks[0]).toEqual({lines: 1, bombs: 1, tspin: 'none'})
})
it('埋雷只改最底下的垃圾行', () => {
  const g = emptyGrid()
  for (let i = 1; i <= 6; i++) g[ROWS - i] = makeRow({at: 2, bomb: false})
  const m = plantMines(g, 4)
  expect(m.filter(r => r.includes(BOMB))).toHaveLength(4)
  expect(m[ROWS - 6]).toEqual(g[ROWS - 6])
})
it('引信引爆一處；復活清底部並能繼續', () => {
  const {e} = make()
  bombs(e, [1, 1])
  expect(e.fuse()).toBe(true)
  expect(e.fuse()).toBe(false)
  e.grid = emptyGrid().map(r => r.map(() => 1))
  e.over = true
  e.revive(6)
  expect(e.over).toBe(false)
  expect(e.active).not.toBeNull()
  expect(e.grid.filter(r => r.every(c => !c)).length).toBeGreaterThanOrEqual(6)
})
