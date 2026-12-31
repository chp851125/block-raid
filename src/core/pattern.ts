import type {BossDef, MoveDef, PhaseDef} from '../data/types'

/** 緊接上一招的快速連段，中間不能插別的招 */
const FOLLOW_UP = 0.4

/** 這個階級會用的招式 */
export const movesOf = (def: BossDef, tier: number): [string, MoveDef][] => Object.entries(def.moves).filter(([, m]) => (m.tier ?? 0) <= tier)

/** 把學會的進階招式平均穿插進這個階段的出招順序 */
export function patternOf(def: BossDef, phase: number, tier: number): PhaseDef['pattern'] {
  const p = def.phases[phase].pattern
  const learned = movesOf(def, tier).filter(([, m]) => m.tier).sort(([, a], [, b]) => Number(b.tier! > 3) * b.tier! - Number(a.tier! > 3) * a.tier!).map(([id]) => id)
  // 專屬招排在最前面，一開打就看得到
  if (!learned.length) return p
  if (p.type === 'random') return {type: 'random', weights: {...p.weights, ...Object.fromEntries(learned.map(id => [id, 1]))}}
  // 基本招要比進階招多，攻擊才不會變稀
  const base = Array.from({length: Math.ceil((learned.length * 2) / p.moves.length)}, () => p.moves).flat()
  const moves: string[] = []
  base.forEach((id, i) => {
    moves.push(id)
    const next = base[i + 1]
    if (next && (def.moves[next].cd ?? 1) <= FOLLOW_UP) return
    // 走到這裡該插進幾招了
    const due = Math.floor(((i + 1) * learned.length) / base.length)
    const used = moves.filter(m => learned.includes(m)).length
    moves.push(...learned.slice(used, due))
  })
  return {type: 'sequence', moves}
}
