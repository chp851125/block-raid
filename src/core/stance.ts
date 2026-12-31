import {FEAT} from '../config/balance'
import type {Weakness} from '../data/types'
import type {LockResult} from './engine'

/** 這次落塊有沒有打中弱點；combo 是算上這次之後的連擊數 */
export const exploits = (want: Weakness, r: LockResult, combo: number) =>
  want === 'big' ? r.lines >= 4 || (r.tspin !== 'none' && r.lines > 0) : want === 'combo' ? combo >= 1 : r.bombs > 0

export const stancePower = (want: Weakness, r: LockResult, combo: number) => (exploits(want, r, combo) ? FEAT.stanceHit : FEAT.stanceMiss)

export const WEAKNESS: Record<Weakness, string> = {big: '四行與 T 轉', combo: '連擊', bomb: '引爆炸彈'}
