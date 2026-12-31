import {DIFFICULTIES, FEAT, type Difficulty} from '../config/balance'
import {bossOf} from '../data/bosses'
import {OMENS, type OmenId} from '../data/omens'
import type {BossDef} from '../data/types'

/** 異象在招式表裡的代號，特別寫成不會和敵人自己的招式相撞 */
export const OMEN = '@omen'

const cache = new Map<string, BossDef>()

/** 這場實際對上的敵人：原本的資料加上這一章的異象，以及難度帶來的階段變化 */
export function foeOf(id: string, omen: OmenId | null, difficulty: Difficulty = 'normal'): BossDef {
  const def = bossOf(id)
  const {tier} = DIFFICULTIES[difficulty]
  if (!omen && tier < 4) return def
  const key = `${id}/${omen}/${difficulty}`
  let foe = cache.get(key)
  if (!foe) cache.set(key, (foe = {...def, moves: omen ? {...def.moves, [OMEN]: OMENS[omen]} : def.moves, phases: tier < 4 ? def.phases : harder(def, tier)}))
  return foe
}

/** 困難以上：換到第二階段就先放專屬招；惡夢多一個最後階段 */
function harder(def: BossDef, tier: number): BossDef['phases'] {
  const special = (n: number) => Object.keys(def.moves).find(id => def.moves[id].tier === n)
  const phases = def.phases.map((p, i) => (i === 1 ? {...p, enter: special(4) ?? p.enter} : p))
  if (tier < 5) return phases
  const last = phases[phases.length - 1]
  return [...phases, {...last, at: FEAT.lastAt, name: '不死不休', cd: (last.cd ?? 1) * FEAT.lastCd, enter: special(5) ?? last.enter}]
}
