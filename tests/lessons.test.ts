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
      if ('hold' in s) {
        expect([t.engine.active!.piece, t.plan, t.target]).toEqual([s.piece, [{key: 'hold', times: 1}], null])
        t.press('hold')
        continue
      }
      expect(t.engine.active!.piece).toBe(s.piece)
      // 目標要站得住
      expect(fits(t.engine.grid, t.goal!)).toBe(true)
      expect(fits(t.engine.grid, {...t.goal!, y: t.goal!.y + 1})).toBe(false)
      follow(t)
      expect(t.note).toBe('')
    }
    expect([t.done, t.engine.active, t.target, t.next]).toEqual([true, null, null, []])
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
  const routes = LESSONS.filter(l => l.track === 'route')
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

describe('連發', () => {
  const lessons = LESSONS.flatMap((l, i) => (l.track === 'burst' ? [new LessonRun(i)] : []))
  it('發下來的方塊符合一袋七種各一塊，最後兩塊以上的 T 接連轉完', () => {
    expect(lessons.length).toBeGreaterThanOrEqual(5)
    for (const {lesson, deal} of lessons) {
      for (let i = 0; i < deal.length; i += 7) expect(new Set(deal.slice(i, i + 7)).size, lesson.name).toBe(deal.slice(i, i + 7).length)
      const spins = lesson.steps.filter(s => !('hold' in s) && s.piece === T)
      expect(spins.length).toBeGreaterThanOrEqual(2)
      // 開始轉之後只剩 T 和暫存
      expect(lesson.steps.slice(lesson.steps.indexOf(spins[0])).every(s => s.piece === T || 'hold' in s)).toBe(true)
    }
  })
  it('該暫存時把方塊放下去會拿回來；不該暫存時按了沒反應', () => {
    const t = new LessonRun(LESSONS.findIndex(l => l.id === 'burst-hold'))
    t.press('hold')
    expect([t.step, t.engine.active!.piece, t.engine.hold]).toEqual([0, T, T])
    follow(t)
    t.press('hard')
    expect([t.step, t.note !== '', t.engine.active!.piece]).toEqual([1, true, t.lesson.steps[1].piece])
    t.press('hold')
    expect([t.step, t.note, t.engine.active!.piece]).toEqual([2, '', T])
  })
  it('隨機連發：每一題照提示都轉得完，兩個和三個洞口都會出', () => {
    const t = new SlotDrill(5, false, true)
    const seen = new Set<number>()
    for (let n = 0; n < 60; n++) {
      seen.add(t.slots.length)
      for (const _ of t.slots) {
        if (t.engine.active!.piece !== T) t.press('hold')
        expect(sameCells(findSpin(t.engine.grid)!, cellsOf(t.goal!))).toBe(true)
        follow(t)
      }
      expect([t.solved, t.streak]).toEqual([n + 1, n + 1])
      t.update(1000)
    }
    expect([...seen].sort()).toEqual([2, 3])
  })
  it('自由練習會數連發，復原也會退回去', () => {
    const p = new FreePractice(5, freeOptions())
    p.engine.restore({...p.engine.mark(), grid: boardOf(['...##.....', '#...######', '##.#######', '#...######', '##.#######']), hold: T, active: {piece: T, rot: 0, x: 3, y: 3}})
    const spin = () => {
      for (const {key, times} of route(p.engine.grid, p.engine.active!, findSpin(p.engine.grid)!)!) {
        if (key === 'soft') while (fits(p.engine.grid, {...p.engine.active!, y: p.engine.active!.y + 1})) p.press('soft'), p.release('soft')
        else for (let i = 0; i < times; i++) p.press(key), p.release(key)
      }
    }
    spin()
    expect(p.stats).toMatchObject({tspins: 1, bursts: 0})
    if (p.engine.active!.piece !== T) p.press('hold')
    spin()
    expect(p.stats).toMatchObject({tspins: 2, bursts: 1})
    p.undo()
    expect(p.stats).toMatchObject({tspins: 1, bursts: 0})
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
