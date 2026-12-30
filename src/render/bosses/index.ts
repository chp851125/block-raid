import {skeleton} from './skeleton'
import type {BossArt} from './types'
import {wisp} from './wisp'

export * from './types'
export const BOSS_ART: Record<string, BossArt> = {skeleton, wisp}
