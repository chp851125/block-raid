import {describe, expect, it} from 'vitest'
import {FEEL} from '../src/config/feel'
import {LessonRun, randomSlot, SlotDrill, boardOf} from '../src/core/course'
import {cellsOf, fits} from '../src/core/board'
import {findSpin, route, sameCells} from '../src/core/path'
import {PIECES, T} from '../src/core/pieces'
import {shuffle} from '../src/core/rng'
import {chainOf, Planner, RouteDrill} from '../src/core/routeDrill'
import {CHAINS, ROUTES} from '../src/data/routes'
import {FreePractice, freeOptions, type Training} from '../src/core/practice'
import {LESSONS} from '../src/data/lessons'

/** 完全照提示按；往下的提示要真的能按住到貼底 */
function follow(t: LessonRun | SlotDrill | RouteDrill) {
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

describe('實戰路線', () => {
  const routes = LESSONS.filter(l => l.route)
  it('每一課剛好用掉一袋：七種各一塊，T 收尾', () => {
    expect(routes.length).toBeGreaterThanOrEqual(4)
    for (const l of routes) {
      expect(l.steps.map(s => s.piece).sort()).toEqual([...PIECES])
      expect(l.steps.at(-1)!.piece).toBe(T)
    }
  })
  it('第二袋的開場就是第一袋轉完的殘局', () => {
    const [, second] = chainOf(['first-bag', 'second-bag'], false)
    const board = boardOf(ROUTES.find(r => r.id === 'second-bag')!.board)
    expect(second.start.map(r => r.map(Boolean))).toEqual(board.map(r => r.map(Boolean)))
  })
  it('兩套第一袋加上左右相反，超過一半的順序蓋得出來', () => {
    const plans = CHAINS.flatMap(ids => [false, true].map(flip => new Planner(chainOf(ids.slice(0, 1), flip))))
    const rng = {s: 1}
    let ok = 0
    for (let i = 0; i < 1000; i++) {
      const [cur, ...queue] = [...shuffle(rng, PIECES), ...PIECES]
      if (plans.some(p => p.next({cur, hold: null, swapped: false, queue, stage: 0, mask: 0}))) ok++
    }
    expect(ok / 1000).toBeGreaterThan(0.5)
    expect(ok / 1000).toBeLessThan(0.6)
  })
  it('隨機順序：照提示放就一直答對，會用到暫存', () => {
    const t = new RouteDrill(4, false)
    let holds = 0
    for (let n = 0; n < 1500 && t.solved < 25; n++) {
      if (!t.engine.active) t.update(2000)
      if (t.plan![0].key === 'hold') t.press('hold'), holds++
      else follow(t)
      expect(['', '漂亮！']).toContain(t.note)
    }
    expect(t.solved).toBe(25)
    expect(holds).toBeGreaterThan(5)
  })
  it('隨機順序：放錯位置、會卡住的暫存都會退回來', () => {
    let [wrong, stuck] = [0, 0]
    for (let seed = 1; seed <= 30; seed++) {
      const t = new RouteDrill(seed, false)
      const {grid, hold, active} = structuredClone({grid: t.engine.grid, hold: t.engine.hold, active: t.engine.active})
      const back = () => expect([t.engine.grid, t.engine.hold, t.engine.active, t.mask, t.plan !== null]).toEqual([grid, hold, active, 0, true])
      t.press('hold')
      if (t.note) stuck++, back()
      else t.undo()
      t.press('hard')
      if (t.note) wrong++, back()
    }
    expect(wrong).toBeGreaterThan(5)
    expect(stuck).toBeGreaterThan(5)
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
