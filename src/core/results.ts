import {TITLES, type TitleDef} from '../data/titles'
import type {BattleState, Fighter} from './battle'
import {rand} from './rng'

/** 一行救援抵多少傷害，算 MVP 用 */
const RESCUE_WORTH = 200

export interface ResultRow {
  fighter: Fighter
  /** 傷害占比 0–100，全隊相加剛好 100（沒人有傷害時都是 0） */
  share: number
  mvp: boolean
  title: TitleDef
}

export const mvpScore = (f: Fighter) => f.stats.damage + f.stats.rescue * RESCUE_WORTH

/** 用最大餘數法取整數，加總才會剛好 100 */
function shares(values: number[]): number[] {
  const total = values.reduce((a, b) => a + b, 0)
  if (!total) return values.map(() => 0)
  const exact = values.map(v => (v / total) * 100)
  const out = exact.map(Math.floor)
  const order = exact.map((v, i) => [v - out[i], i]).sort((a, b) => b[0] - a[0])
  for (let k = 0, left = 100 - out.reduce((a, b) => a + b, 0); k < left; k++) out[order[k][1]]++
  return out
}

/** 每人一個稱號、同場不重複；從最貼切的開始配。同分用種子決定，所有人看到的都一樣。 */
export function assignTitles(s: BattleState): Map<number, TitleDef> {
  const rng = {s: s.seed}
  const pairs = s.fighters.flatMap(f => TITLES.map(t => ({f, t, score: t.fit(f, s.fighters, s), tie: rand(rng)}))).filter(p => p.score > 0)
  pairs.sort((a, b) => b.score - a.score || a.tie - b.tie)
  const out = new Map<number, TitleDef>()
  const taken = new Set<TitleDef>()
  for (const {f, t} of pairs) {
    if (out.has(f.id) || taken.has(t)) continue
    out.set(f.id, t)
    taken.add(t)
  }
  return out
}

/** 結算表，依傷害由高到低 */
export function results(s: BattleState): ResultRow[] {
  const titles = assignTitles(s)
  const share = shares(s.fighters.map(f => f.stats.damage))
  const best = s.fighters.reduce<Fighter | null>((a, f) => (!a || mvpScore(f) > mvpScore(a) ? f : a), null)
  return s.fighters
    .map((f, i) => ({fighter: f, share: share[i], mvp: f === best && mvpScore(f) > 0, title: titles.get(f.id)!}))
    .sort((a, b) => b.fighter.stats.damage - a.fighter.stats.damage)
}
