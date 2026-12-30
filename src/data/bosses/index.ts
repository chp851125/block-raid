import type {BossDef} from '../types'
import {gravedigger} from './gravedigger'
import {skeleton} from './skeleton'
import {wisp} from './wisp'

/** 新增 BOSS：建一個資料檔並加進這份清單即可。 */
export const BOSSES: BossDef[] = [skeleton, wisp, gravedigger]

const byId = new Map(BOSSES.map(b => [b.id, b]))
export function bossOf(id: string): BossDef {
  const b = byId.get(id)
  if (!b) throw new Error(`沒有這隻 BOSS：${id}`)
  return b
}
