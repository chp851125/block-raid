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
const bombs = (e: Engine, ats: number[]) => ats.forEach((at, i) => (e.grid[ROWS - ats.length + i] = makeRow({at})))

it('每一行的炸彈位置各自隨機，十欄機會差不多，相鄰同欄純看機率', () => {
  const rows = rollGarbage({s: 5}, 5000)
  const count = Array(10).fill(0)
  for (const {at} of rows) count[at]++
  for (const n of count) expect(Math.abs(n - 500)).toBeLessThan(100)
  const same = rows.filter((r, i) => i && r.at === rows[i - 1].at).length
  expect(Math.abs(same - 500)).toBeLessThan(100)
  // 每一行都填滿，剛好一個炸彈
  for (const r of rows.slice(0, 20).map(makeRow)) expect([r.filter(c => c === BOMB).length, r.filter(c => c === GARBAGE).length]).toEqual([1, 9])
})
it('垃圾行把方塊頂出去算溢出', () => {
  const g = emptyGrid()
  g[1][4] = 1
  expect(pushGarbage(g, [{at: 0}]).overflow).toBe(false)
  expect(pushGarbage(g, [{at: 0}, {at: 0}]).overflow).toBe(true)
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
it('壓到炸彈會清掉該行，並連鎖炸彈在同一欄的相鄰行', () => {
  const {e, locks} = make()
  bombs(e, [0, 0, 0])
  e.press('hard')
  expect(locks[0]).toEqual({lines: 0, bombs: 3, tspin: 'none'})
  expect(e.grid.flat().filter(c => c === BOMB || c === GARBAGE)).toHaveLength(0)
})
it('炸彈不同欄就不會一起爆，連鎖停在那裡', () => {
  const {e, locks} = make()
  bombs(e, [0, 0, 7, 0])
  e.press('hard')
  expect(locks[0]).toEqual({lines: 0, bombs: 2, tspin: 'none'})
  expect(e.grid.slice(-2)).toEqual([makeRow({at: 7}), makeRow({at: 0})])
})
it('沒壓到炸彈不會爆，整行填滿也不算一般消行', () => {
  const {e, locks} = make()
  bombs(e, [9])
  e.press('hard')
  expect(locks[0].bombs).toBe(0)
  expect(e.grid[ROWS - 1]).toContain(BOMB)
})
it('中間隔著普通行就不會連鎖', () => {
  const {e, locks} = make()
  bombs(e, [0, 0, 0])
  e.grid[ROWS - 2] = [0, 1, 1, 1, 1, 1, 1, 1, 1, 0]
  e.grid[ROWS - 3] = makeRow({at: 0})
  e.press('hard')
  expect(locks[0].bombs).toBe(1)
})
it('緊鄰的行被消除但方塊沒碰到炸彈，就不會爆', () => {
  const {e, locks} = make()
  bombs(e, [8])
  e.grid[ROWS - 2] = [0, 0, 1, 1, 1, 1, 1, 1, 1, 1]
  e.press('hard')
  expect(locks[0]).toEqual({lines: 1, bombs: 0, tspin: 'none'})
  expect(e.grid[ROWS - 1]).toEqual(makeRow({at: 8}))
  // 消行的方塊同時碰到炸彈時，兩邊都算
  const b = make()
  bombs(b.e, [1])
  b.e.grid[ROWS - 2] = [0, 0, 1, 1, 1, 1, 1, 1, 1, 1]
  b.e.press('hard')
  expect(b.locks[0]).toEqual({lines: 1, bombs: 1, tspin: 'none'})
})
it('埋雷把最底下的普通行變成炸彈行，炸彈在最低的一欄；空行與炸彈行不動', () => {
  const g = emptyGrid()
  g[ROWS - 1] = makeRow({at: 5})
  for (let i = 2; i <= 7; i++) g[ROWS - i] = [1, 1, 1, 0, 1, 1, 1, 1, 0, 1]
  g[ROWS - 7][8] = 1
  const m = plantMines(g, 4)
  for (let i = 2; i <= 5; i++) expect(m[ROWS - i]).toEqual(makeRow({at: 3}))
  for (const i of [1, 6, 7, 8]) expect(m[ROWS - i]).toEqual(g[ROWS - i])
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
