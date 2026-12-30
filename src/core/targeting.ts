import type {TargetRule} from '../data/types'
import {randInt, shuffle, type RngState} from './rng'

/** 依規則從可被攻擊的人之中選目標。倒地者不在 eligible 內，任何攻擊都選不到。 */
export function pickTargets(rule: TargetRule, eligible: number[], party: number, hated: number | null, rng: RngState): number[] {
  if (rule.type === 'self' || !eligible.length) return []
  if (rule.type === 'all') return [...eligible]
  if (rule.type === 'random') {
    const n = Math.max(rule.count, Math.floor((rule.perPlayer ?? 0) * party))
    return shuffle(rng, eligible).slice(0, n)
  }
  // 還沒有人累積仇恨時隨便挑一個
  return [hated !== null && eligible.includes(hated) ? hated : eligible[randInt(rng, eligible.length)]]
}
