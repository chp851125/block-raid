import {DAMAGE as D} from '../config/balance'
import type {LockResult} from './engine'

export interface Chain {
  /** 連續消行次數，沒有連擊時為 -1 */
  combo: number
  /** 連續大招次數，第一次為 1 */
  streak: number
}

export const newChain = (): Chain => ({combo: -1, streak: 0})

const at = (list: readonly number[], i: number) => list[Math.min(i, list.length - 1)]

/** 由落塊事件算出傷害並更新連擊；只有房主會呼叫。 */
export function strike(chain: Chain, r: LockResult): number {
  const gone = r.lines + r.bombs
  const special = r.tspin !== 'none'
  let base = r.tspin === 'full' ? at(D.tspin, r.lines) : r.tspin === 'mini' ? at(D.mini, r.lines) : at(D.line, r.lines)
  if (!gone) {
    chain.combo = -1
    return special ? base : 0
  }
  chain.combo++
  if (r.bombs) base += r.bombs * D.bomb + (r.bombs - 1) * D.bombChain
  if (r.lines >= 4 || (special && r.lines)) {
    chain.streak++
    if (chain.streak > 1) base *= Math.min(D.streakMax, D.streakBase + (chain.streak - 2) * D.streakStep)
  } else if (r.lines) chain.streak = 0
  return Math.round(base + Math.min(chain.combo, D.comboMax) * D.combo + (r.perfect ? D.perfect : 0))
}

/** 收到的事件不可信，先把數值限制在合理範圍 */
export function cleanLock(r: Partial<LockResult>): LockResult {
  const int = (v: unknown, max: number) => (typeof v === 'number' && v > 0 ? Math.min(max, Math.floor(v)) : 0)
  const lines = int(r.lines, 4)
  const tspin = (r.tspin === 'full' || r.tspin === 'mini') && lines < 4 ? r.tspin : 'none'
  const bombs = int(r.bombs, 24)
  return {lines, bombs, tspin, ...(r.perfect === true && lines + bombs > 0 && {perfect: true})}
}
