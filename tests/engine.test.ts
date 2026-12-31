import {describe, expect, it} from 'vitest'
import {DEFAULT_HANDLING, FEEL} from '../src/config/feel'
import {Bag} from '../src/core/bag'
import {COLS, HIDDEN, ROWS} from '../src/core/board'
import {BOMB} from '../src/core/garbage'
import {Engine, type LockResult} from '../src/core/engine'
import {I, L, O, PIECES, SHAPES, T} from '../src/core/pieces'

const make = (piece?: number) => {
  const e = new Engine(1)
  if (piece) e.active = {piece: piece as 1, rot: 0, x: 3, y: 5}
  const locks: LockResult[] = []
  e.onLock = r => locks.push(r)
  return {e, locks}
}
/** 由下往上放列，字串中 # 是方塊 */
const fill = (e: Engine, rows: string[]) => rows.forEach((r, i) => (e.grid[ROWS - rows.length + i] = [...r].map(c => (c === '#' ? 1 : 0))))

describe('方塊與出塊', () => {
  it('七種方塊各四格，四個方向都是四格', () => {
    for (const p of PIECES) for (const r of SHAPES[p]) expect(new Set(r.map(String)).size).toBe(4)
  })
  it('7-bag：每七塊各出現一次，同種子結果相同', () => {
    const a = new Bag(9)
    const b = new Bag(9)
    for (let i = 0; i < 20; i++) {
      const seven = Array.from({length: 7}, () => a.next())
      expect([...seven].sort()).toEqual([...PIECES])
      expect(Array.from({length: 7}, () => b.next())).toEqual(seven)
    }
  })
  it('預覽與實際出塊一致', () => {
    const {e} = make()
    const [first] = e.preview
    expect(e.preview).toHaveLength(FEEL.preview)
    e.press('hard')
    expect(e.active!.piece).toBe(first)
  })
})

describe('操作', () => {
  it('左右移動會停在牆邊', () => {
    const {e} = make(T)
    for (let i = 0; i < 20; i++) e.press('left'), e.release('left')
    expect(e.active!.x).toBe(0)
    for (let i = 0; i < 20; i++) e.press('right'), e.release('right')
    expect(e.active!.x).toBe(COLS - 3)
  })
  it('按住超過 DAS 後依 ARR 連續移動；ARR 為 0 直接到底', () => {
    const {e} = make(T)
    e.handling = {das: 100, arr: 50, soft: 35}
    e.press('right')
    expect(e.active!.x).toBe(4)
    e.update(99)
    expect(e.active!.x).toBe(4)
    e.update(51)
    expect(e.active!.x).toBe(5)
    e.handling = {das: 100, arr: 0, soft: 35}
    e.update(1)
    expect(e.active!.x).toBe(7)
  })
  it('放開一邊時改往仍按著的另一邊', () => {
    const {e} = make(T)
    e.press('left')
    e.press('right')
    e.release('right')
    expect(e.active!.x).toBe(2)
  })
  it('暫存每塊限用一次，落塊後恢復', () => {
    const {e} = make(T)
    e.press('hold')
    expect(e.hold).toBe(T)
    const now = e.active!.piece
    e.press('hold')
    expect(e.active!.piece).toBe(now)
    e.press('hard')
    e.press('hold')
    expect(e.active!.piece).toBe(T)
  })
  it('貼牆旋轉會踢牆', () => {
    const {e} = make(I)
    e.press('cw')
    for (let i = 0; i < 9; i++) e.press('left'), e.release('left')
    e.press('cw')
    expect(e.active!.rot).toBe(2)
    expect(e.active!.x).toBe(0)
  })
  it('落點提示與硬降位置相同', () => {
    const {e} = make(L)
    const g = e.ghost!
    e.press('hard')
    expect(e.grid[g.y + 1][g.x]).toBe(L)
  })
  it('按住往下是一格一格落，不會瞬間到底；貼地後還來得及轉', () => {
    const {e, locks} = make(T)
    e.active!.y = HIDDEN
    // 還沒等到下一格畫面就放開也算一格
    e.press('soft')
    e.release('soft')
    expect(e.active!.y).toBe(HIDDEN + 1)
    e.active!.y = HIDDEN
    e.press('soft')
    expect(e.active!.y).toBe(HIDDEN + 1)
    e.update(DEFAULT_HANDLING.soft * 3)
    expect(e.active!.y).toBe(HIDDEN + 4)
    for (let i = 0; i < 40; i++) e.update(DEFAULT_HANDLING.soft / 2)
    expect(e.active!.y).toBe(e.ghost!.y)
    expect(locks).toHaveLength(0)
    e.press('cw')
    expect(e.active!.rot).toBe(1)
  })
  it('軟降比自然落下快', () => {
    const a = make(T).e
    const b = make(T).e
    b.press('soft')
    a.update(200)
    b.update(200)
    expect(b.active!.y).toBeGreaterThan(a.active!.y)
  })
})

describe('鎖定', () => {
  it('貼地後過了鎖定延遲才固定，移動會重置但有上限', () => {
    const {e, locks} = make(O)
    e.active!.y = ROWS - 2
    e.update(FEEL.lockMs - 1)
    expect(locks).toHaveLength(0)
    e.press('left')
    e.release('left')
    e.update(FEEL.lockMs - 1)
    expect(locks).toHaveLength(0)
    for (let i = 0; i < 40 && !locks.length; i++) {
      const k = i % 2 ? 'left' : 'right'
      e.press(k)
      e.release(k)
      e.update(FEEL.lockMs - 100)
    }
    expect(locks).toHaveLength(1)
  })
  it('堆滿後結束', () => {
    const {e} = make()
    let over = 0
    e.onTopOut = () => over++
    for (let i = 0; i < 60; i++) e.press('hard')
    expect(e.over).toBe(true)
    expect(over).toBe(1)
  })
})

describe('消行與 T-Spin', () => {
  it('一次消四行', () => {
    const {e, locks} = make(I)
    fill(e, Array(4).fill('.#########'))
    e.press('cw')
    for (let i = 0; i < 9; i++) e.press('left'), e.release('left')
    e.press('hard')
    expect(locks).toEqual([{lines: 4, bombs: 0, tspin: 'none', perfect: true}])
    expect(e.grid.flat().every(c => c === 0)).toBe(true)
  })
  it('還有殘塊就不是全消；引爆炸彈也接續連擊，沒消行才中斷', () => {
    const {e, locks} = make(I)
    const drop = (rows: string[]) => {
      for (const r of e.grid) r.fill(0)
      fill(e, rows)
      if (rows[0][0] === '*') e.grid[ROWS - 1][0] = BOMB
      e.active = {piece: I, rot: 1, x: -2, y: HIDDEN}
      e.press('hard')
      return e.combo
    }
    expect(e.combo).toBe(-1)
    expect(drop(['.#########', '.#########', '.####.####'])).toBe(0)
    expect(locks[0].perfect).toBeUndefined()
    // 直的 I 最底下一格碰到炸彈，上面沒有整行
    expect(drop(['*#########'])).toBe(1)
    expect(locks[1]).toMatchObject({lines: 0, bombs: 1})
    expect(e.fx.findLast(f => f.t === 'clear')).toMatchObject({combo: 1})
    expect(drop(['.####.####'])).toBe(-1)
  })
  it('T-Spin 雙消', () => {
    const {e, locks} = make(T)
    fill(e, ['##........', '#...######', '##.#######'])
    e.active = {piece: T, rot: 1, x: 1, y: ROWS - 3}
    e.press('cw')
    e.press('hard')
    expect(locks[0]).toEqual({lines: 2, bombs: 0, tspin: 'full'})
  })
  it('沒有旋轉進去就不算 T-Spin', () => {
    const {e, locks} = make(T)
    fill(e, ['#...######', '##.#######'])
    e.active = {piece: T, rot: 2, x: 1, y: HIDDEN}
    e.press('hard')
    expect(locks[0]).toEqual({lines: 2, bombs: 0, tspin: 'none', perfect: true})
  })
})
