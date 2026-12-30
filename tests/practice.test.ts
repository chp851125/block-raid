import {expect, it} from 'vitest'
import {FreePractice, freeOptions} from '../src/core/practice'
import {ROWS} from '../src/core/board'

const make = (o = {}) => new FreePractice(5, {...freeOptions(), ...o})

it('不會自己落下、不自動固定時，方塊會一直等人', () => {
  const p = make({speed: 'none', lock: 'never'})
  const y = p.engine.active!.y
  for (let i = 0; i < 100; i++) p.update(100)
  expect(p.engine.active!.y).toBe(y)
  p.press('soft')
  for (let i = 0; i < 100; i++) p.update(100)
  expect([p.engine.active!.y, p.stats.pieces]).toEqual([p.engine.ghost!.y, 0])
})
it('速度越快落得越快', () => {
  const at = (speed: string) => {
    const p = make({speed})
    for (let i = 0; i < 10; i++) p.update(100)
    return p.engine.active!.y
  }
  expect(at('rush')).toBeGreaterThan(at('fast'))
  expect(at('fast')).toBeGreaterThan(at('normal'))
})
it('復原回到上一塊剛出現的時候，暫存、預覽與統計一起回去', () => {
  const p = make()
  const seen = () => structuredClone([p.engine.grid, p.engine.active, p.engine.hold, p.next, p.stats])
  const states = [seen()]
  for (let i = 0; i < 4; i++) {
    if (i === 2) p.press('hold')
    p.press('left')
    p.press('hard')
    states.push(seen())
  }
  p.press('cw')
  for (let i = 3; i >= 0; i--) {
    p.undo()
    expect(seen()).toEqual(states[i])
  }
  p.undo()
  expect(seen()).toEqual(states[0])
  p.press('hard')
  expect(p.stats.pieces).toBe(1)
})
it('堆滿就清空接著練，還能復原', () => {
  const p = make()
  while (!p.wipes) p.press('hard')
  expect(p.engine.over).toBe(false)
  expect(p.engine.grid.flat().every(c => c === 0)).toBe(true)
  p.press('hard')
  expect(p.engine.grid[ROWS - 1].some(Boolean)).toBe(true)
  p.undo()
  p.undo()
  expect(p.engine.over).toBe(false)
  expect(p.engine.active).not.toBeNull()
  expect(p.engine.grid.flat().some(Boolean)).toBe(true)
})
it('可以選擇定時升起垃圾行', () => {
  const p = make({speed: 'none', lock: 'never', rise: 'many'})
  for (let i = 0; i < 101; i++) p.update(100)
  expect(p.engine.pending).toHaveLength(3)
  p.press('hard')
  expect(p.engine.grid[ROWS - 1].every(Boolean)).toBe(true)
})
