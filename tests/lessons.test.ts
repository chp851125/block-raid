import {describe, expect, it} from 'vitest'
import {FEEL} from '../src/config/feel'
import {LessonRun, randomSlot, SlotDrill, boardOf} from '../src/core/course'
import {cellsOf, fits} from '../src/core/board'
import {findSpin, route, sameCells} from '../src/core/path'
import {T} from '../src/core/pieces'
import {FreePractice, freeOptions, type Training} from '../src/core/practice'
import {LESSONS} from '../src/data/lessons'

/** 完全照提示按；往下的提示要真的能按住到貼底 */
function follow(t: LessonRun | SlotDrill) {
  const piece = t.engine.active
  for (let i = 0; i < 40; i++) {
    const [hint] = t.plan!
    if (hint.key === 'soft') {
      t.press('soft')
      for (let k = 0; k < 200; k++) t.update(16)
      t.release('soft')
      expect(fits(t.engine.grid, {...t.engine.active!, y: t.engine.active!.y + 1})).toBe(false)
    } else {
      t.press(hint.key)
      t.release(hint.key)
    }
    if (hint.key === 'hard') return
  }
  throw new Error(`提示走不完 ${JSON.stringify(piece)}`)
}

describe('T 轉教學', () => {
  LESSONS.forEach((l, i) => it(`${l.name}：照提示做就會成功`, () => {
    const t = new LessonRun(i)
    expect(l.board.every(r => r.length === 10)).toBe(true)
    for (const s of l.steps) {
      expect(t.engine.active!.piece).toBe(s.piece)
      // 目標要站得住
      expect(fits(t.engine.grid, t.goal!)).toBe(true)
      expect(fits(t.engine.grid, {...t.goal!, y: t.goal!.y + 1})).toBe(false)
      follow(t)
      expect(t.note).toBe('')
    }
    expect([t.done, t.engine.active, t.target]).toEqual([true, null, null])
  }))
  it('第一課的提示就是口訣：站直、平移、貼底、轉進去', () => {
    expect(new LessonRun(0).plan!.map(p => p.key)).toEqual(['cw', 'left', 'soft', 'cw', 'hard'])
    expect(new LessonRun(1).plan!.map(p => p.key)).toEqual(['ccw', 'right', 'soft', 'ccw', 'hard'])
  })
  it('放錯會拿回來重放；也可以自己拿回這一塊或整課重來', () => {
    const t = new LessonRun(3)
    const start = structuredClone(t.engine.grid)
    t.press('hard')
    expect([t.step, t.note !== '', t.engine.grid]).toEqual([0, true, start])
    follow(t)
    expect([t.step, t.note]).toEqual([1, ''])
    const fresh = structuredClone(t.engine.active)
    t.press('soft')
    t.press('left')
    t.undo()
    expect(t.engine.active).toEqual(fresh)
    t.restart()
    expect([t.step, t.engine.grid]).toEqual([0, start])
  })
})

it('目標已經走不到時沒有提示', () => {
  const grid = boardOf(['##........', '##########', '##.#######'])
  expect(route(grid, {piece: T, rot: 0, x: 3, y: 5}, cellsOf({piece: T, rot: 2, x: 1, y: 21}))).toBeNull()
})

describe('隨機洞口', () => {
  it('每一題都轉得進去，而且就是盤面上最好的位置', () => {
    const rng = {s: 3}
    for (let i = 0; i < 150; i++) {
      const {rows, goal} = randomSlot(rng)
      expect(rows.every(r => r.length === 10 && r.includes('.'))).toBe(true)
      expect(sameCells(findSpin(boardOf(rows))!, cellsOf(goal)), rows.join('\n')).toBe(true)
    }
  })
  it('照提示做會答對並換題；自己做對才累積連續次數，做錯會亮提示', () => {
    const t = new SlotDrill(9, false)
    expect(t.target).toBeNull()
    follow(t)
    expect([t.streak, t.solved]).toEqual([1, 1])
    t.update(1000)
    expect(t.engine.active).not.toBeNull()
    t.press('hard')
    expect([t.streak, t.hints, t.target !== null]).toEqual([0, true, true])
    follow(t)
    expect([t.streak, t.solved, t.best]).toEqual([0, 2, 1])
    t.update(1000)
    expect(t.hints).toBe(false)
  })
  it('實戰速度會自己落下並固定', () => {
    const t = new SlotDrill(9, true)
    for (let ms = 0; ms < FEEL.gravityMs * 24 + FEEL.lockMs * 2 && !t.note; ms += 50) t.update(50)
    expect(t.note).not.toBe('')
  })
})

it('自由練習可以標出能 T 轉的位置', () => {
  const p = new FreePractice(5, {...freeOptions(), spots: true})
  expect((p as Training).target).toBeNull()
  p.engine.grid = boardOf(['##........', '#...######', '##.#######', '#########.'])
  // 放一塊在右邊，盤面更新後就會標示
  while (p.engine.active!.x < 7 && fits(p.engine.grid, {...p.engine.active!, x: p.engine.active!.x + 1})) p.press('right'), p.release('right')
  p.press('hard')
  expect(p.target).not.toBeNull()
})
