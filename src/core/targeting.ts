import type {TargetRule} from '../data/types'
import {shuffle, type RngState} from './rng'

/** 依規則從可被攻擊的人之中選目標。倒地者不在 eligible 內，任何攻擊都選不到。 */
export function pickTargets(rule: TargetRule, eligible: number[], party: number, rng: RngState): number[] {
  if (!eligible.length) return []
  if (rule.type === 'all') return [...eligible]
  if (rule.type === 'random') {
    const n = Math.max(rule.count, Math.floor((rule.perPlayer ?? 0) * party))
    return shuffle(rng, eligible).slice(0, n)
  }
  return [eligible[0]]
}
