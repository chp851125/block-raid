import {describe, expect, it} from 'vitest'
import {FEEL} from '../src/config/feel'
import {COLS, HIDDEN, ROWS} from '../src/core/board'
import {Engine, type Action, type LockResult} from '../src/core/engine'
import {T} from '../src/core/pieces'

const flip = (r: string) => [...r].reverse().join('')
const swap: Partial<Record<Action, Action>> = {cw: 'ccw', ccw: 'cw', left: 'right', right: 'left'}

/** 從最上面開始，用真的按鍵：先轉好、平移、按住往下到底，再依序旋轉 */
function play(rows: string[], start: Action[], x: number, then: Action[], mirror: boolean, wait = 0) {
  const e = new Engine(1)
  const locks: LockResult[] = []
  e.onLock = r => locks.push(r)
  rows.map(r => (mirror ? flip(r) : r)).forEach((r, i) => (e.grid[ROWS - rows.length + i] = [...r].map(c => (c === '#' ? 1 : 0))))
  e.active = {piece: T, rot: 0, x: 3, y: HIDDEN}
  const go = (a: Action) => {
    e.press(mirror ? swap[a] ?? a : a)
    e.release(mirror ? swap[a] ?? a : a)
    e.update(16)
  }
  start.forEach(go)
  const want = mirror ? COLS - 3 - x : x
  for (let i = 0; i < 9 && e.active!.x !== want; i++) {
    const a = e.active!.x < want ? 'right' : 'left'
    e.press(a), e.release(a)
  }
  e.press('soft')
  for (let i = 0; i < 200 && e.active!.y < e.ghost!.y; i++) e.update(16)
  for (let i = 0; i < wait; i++) e.update(16)
  then.forEach(go)
  for (let ms = 0; ms < FEEL.lockMs + 100 && !locks.length; ms += 16) e.update(16)
  return locks[0]
}

describe('T 轉：按住往下到底後還轉得進去', () => {
  for (const mirror of [false, true]) {
    const side = mirror ? '（鏡像）' : ''
    it(`雙消${side}`, () => {
      expect(play(['##........', '#...######', '##.#######'], ['cw'], 1, ['cw'], mirror)).toEqual({lines: 2, bombs: 0, tspin: 'full'})
    })
    it(`單消${side}`, () => {
      expect(play(['##........', '#...######', '##.######.'], ['cw'], 1, ['cw'], mirror)).toEqual({lines: 1, bombs: 0, tspin: 'full'})
    })
    it(`三消${side}`, () => {
      expect(play(['###.......', '##........', '##.#######', '##..######', '##.#######'], [], 3, ['left', 'cw'], mirror)).toEqual({lines: 3, bombs: 0, tspin: 'full'})
    })
    it(`貼地後慢慢來，半秒多才轉也進得去${side}`, () => {
      const wait = Math.floor((FEEL.lockMs * 0.8) / 16)
      expect(play(['##........', '#...######', '##.#######'], ['cw'], 1, ['cw'], mirror, wait)).toEqual({lines: 2, bombs: 0, tspin: 'full'})
    })
  }
})
