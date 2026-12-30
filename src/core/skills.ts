import {SKILL} from '../config/balance'
import {characterOf, type SkillId} from '../data/characters'
import {clearThreat} from './aggro'
import type {Battle, Fighter} from './battle'
import {I} from './pieces'

/** 技能能不能放：活著、還沒用過 */
export const canUseSkill = (f: Fighter | undefined) => !!f && f.skill && f.status === 'alive'

/** 支援對象：指定的人站著就給他，否則找還站著的隊友；都沒有就是自己 */
export function supportTarget(fighters: Fighter[], me: number, want: number | null): number {
  const mates = fighters.filter(f => f.id !== me && f.status === 'alive')
  return (mates.find(f => f.id === want) ?? mates[0])?.id ?? me
}

const CAST: Record<SkillId, (b: Battle, f: Fighter, target: number | null) => number | void> = {
  sweep: (b, f) => b.command(f, {k: 'sweep', rows: SKILL.sweepRows}),
  rage: (b, f) => void (f.rageUntil = b.s.time + SKILL.rageMs),
  shield: b => void b.s.shields.push(b.s.time + SKILL.shieldMs),
  support(b, f, want) {
    const id = supportTarget(b.s.fighters, f.id, want)
    b.command(b.fighter(id)!, {k: 'sweep', rows: id === f.id ? SKILL.sweepRows : SKILL.supportRows})
    return id
  },
  freeze: b => void (b.s.enemy.frozenUntil = Math.max(b.s.enemy.frozenUntil, b.s.time) + SKILL.freezeMs),
  swap: (b, f) => b.command(f, {k: 'force', count: SKILL.swapPieces, piece: I}),
  mine: (b, f) => b.command(f, {k: 'mine', rows: SKILL.mineRows}),
  veil(b, f) {
    clearThreat(b.s.aggro, f.id)
    f.veilUntil = b.s.time + SKILL.veilMs
  }
}

/** 由房主執行；一局只能用一次 */
export function useSkill(b: Battle, f: Fighter, target: number | null) {
  if (!canUseSkill(f)) return
  f.skill = false
  const at = CAST[characterOf(f.char).skill.id](b, f, target)
  b.notify({n: 'skill', who: f.id, target: at ?? f.id})
}

/** 有護盾就用掉最早那一個並擋下整次攻擊 */
export function absorb(b: Battle): boolean {
  b.s.shields = b.s.shields.filter(t => t > b.s.time)
  return b.s.shields.shift() !== undefined
}

/** 目前的傷害倍率 */
export const power = (b: Battle, f: Fighter) => (f.rageUntil > b.s.time ? SKILL.ragePower : 1)
