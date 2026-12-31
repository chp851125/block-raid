import {DAMAGE, TWIST} from '../config/balance'
import {DEFAULT_TEMPO, FEEL, type Tempo} from '../config/feel'
import type {TwistId} from '../data/twists'
import type {LockResult} from './engine'
import {levelAt, levelTempo} from './level'

type Twists = readonly TwistId[]

/** 攻擊 CD 倍率；time 是開戰後經過的時間 */
export const twistCd = (t: Twists, time: number) =>
  (t.includes('haste') ? TWIST.hasteCd : 1) *
  (t.includes('fury') ? Math.max(TWIST.furyMin, 1 - TWIST.furyStep * Math.floor(Math.max(0, time) / TWIST.furyMs)) : 1)

export const twistRows = (t: Twists) => (t.includes('magazine') ? TWIST.magazineRows : 1) * (t.includes('glass') ? TWIST.glassRows : 1)

/** 這次落塊的傷害依關卡規則增減；combo 是算上這次之後的連擊數 */
export function twistDamage(t: Twists, amount: number, r: LockResult, combo: number): number {
  let n = amount
  if (t.includes('magazine')) n += r.bombs * DAMAGE.bomb
  if (t.includes('armor')) {
    if (r.lines >= 4 || r.tspin !== 'none') n *= TWIST.armorBig
    else if (r.lines === 1 || r.lines === 2) n *= TWIST.armorSmall
  }
  if (t.includes('rhythm') && r.lines + r.bombs) n *= combo >= 2 ? TWIST.rhythmHigh : combo <= 0 ? TWIST.rhythmLow : 1
  if (t.includes('glass')) n *= TWIST.glassPower
  return n
}

/** 看得到幾塊預覽 */
export const twistPreview = (t: Twists) => (t.includes('fog') ? TWIST.fogPreview : FEEL.preview)

/** 「加速」規則目前的 LEVEL；lines 是自己這場清掉的行數 */
export const twistLevel = (lines: number) => levelAt(1, lines, TWIST.rushLines, TWIST.rushMax)

export const twistTempo = (t: Twists, lines = 0): Tempo =>
  t.includes('rush') ? levelTempo(twistLevel(lines)) : t.includes('heavy') ? {...DEFAULT_TEMPO, gravity: DEFAULT_TEMPO.gravity / TWIST.heavy} : DEFAULT_TEMPO
