import {alchemist} from './alchemist'
import {astrologer} from './astrologer'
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
import {puppeteer} from './puppeteer'
import {queen} from './queen'
import {rider} from './rider'
import {skeleton} from './skeleton'
import {slime} from './slime'
import {spider} from './spider'
import {twins} from './twins'
import type {BossArt} from './types'
import {warden} from './warden'
import {wisp} from './wisp'
import {wolf} from './wolf'

export * from './types'
export const BOSS_ART: Record<string, BossArt> = {
  skeleton, wisp, gargoyle, bats, slime, rider,
  warden, nun, twins, bellringer, wolf, count, dragon, spider, puppeteer, musician, alchemist, astrologer, gravedigger, executioner, king, queen
}
