import type {BossDef} from '../types'
import {alchemist} from './alchemist'
import {bats} from './bats'
import {bellringer} from './bellringer'
import {count} from './count'
import {dragon} from './dragon'
import {executioner} from './executioner'
import {gargoyle} from './gargoyle'
import {gravedigger} from './gravedigger'
import {king} from './king'
import {musician} from './musician'
import {nun} from './nun'
import {rider} from './rider'
import {skeleton} from './skeleton'
import {slime} from './slime'
import {spider} from './spider'
import {twins} from './twins'
import {warden} from './warden'
import {wisp} from './wisp'

/** 新增 BOSS：建一個資料檔並加進這份清單即可。順序就是難度順序。 */
export const BOSSES: BossDef[] = [
  skeleton, wisp, gargoyle, bats, slime, rider,
  warden, nun, twins, bellringer, count, dragon, spider, musician, alchemist, gravedigger, executioner, king
]
export const MINIONS = BOSSES.filter(b => b.kind === 'minion')
export const LORDS = BOSSES.filter(b => b.kind === 'boss')

const byId = new Map(BOSSES.map(b => [b.id, b]))
export function bossOf(id: string): BossDef {
  const b = byId.get(id)
  if (!b) throw new Error(`沒有這隻 BOSS：${id}`)
  return b
}
