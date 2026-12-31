import {bossOf} from '../data/bosses'
import {OMENS, type OmenId} from '../data/omens'
import type {BossDef} from '../data/types'

/** 異象在招式表裡的代號，特別寫成不會和敵人自己的招式相撞 */
export const OMEN = '@omen'

const cache = new Map<string, BossDef>()

/** 這場實際對上的敵人：原本的資料加上這一章的異象 */
export function foeOf(id: string, omen: OmenId | null): BossDef {
  const def = bossOf(id)
  if (!omen) return def
  const key = `${id}/${omen}`
  let foe = cache.get(key)
  if (!foe) cache.set(key, (foe = {...def, moves: {...def.moves, [OMEN]: OMENS[omen]}}))
  return foe
}
