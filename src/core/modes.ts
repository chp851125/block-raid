import {DIFFICULTIES, TOWER, type Difficulty} from '../config/balance'
import {bossOf, LORDS, MINIONS} from '../data/bosses'
import {STAGES} from '../data/stages'
import type {EnemySpec} from './battle'
import {randInt} from './rng'

/** 大廳裡選好的玩法 */
export type Choice =
  | {mode: 'stage'; stage: number}
  | {mode: 'challenge'; boss: string; difficulty: Difficulty}
  | {mode: 'tower'}

export interface Progress {
  /** 已解鎖到第幾關（從 0 算） */
  stage: number
  /** 爬塔最高通過樓層 */
  floor: number
}
export const newProgress = (): Progress => ({stage: 0, floor: 0})

/** 玩家送來的選擇不可信，解鎖進度也在這裡擋 */
export function validChoice(c: Choice, p: Progress): boolean {
  if (c?.mode === 'stage') return Number.isInteger(c.stage) && c.stage >= 0 && c.stage < STAGES.length && c.stage <= p.stage
  if (c?.mode === 'challenge') return LORDS.some(b => b.id === c.boss) && Object.hasOwn(DIFFICULTIES, c.difficulty)
  return c?.mode === 'tower'
}

/** 每 5 層一隻 BOSS，照難度輪流；其他樓層隨機小怪。同一趟的種子相同，結果就相同。 */
export function floorBoss(floor: number, seed: number): string {
  if (floor % TOWER.bossEvery === 0) return LORDS[(floor / TOWER.bossEvery - 1) % LORDS.length].id
  return MINIONS[randInt({s: (seed + Math.imul(floor, 0x9e3779b1)) | 0}, MINIONS.length)].id
}

export function floorMul(floor: number) {
  const n = floor - 1
  return {
    hp: TOWER.hpBase + TOWER.hpStep * n,
    cd: Math.max(TOWER.cdMin, 1 - TOWER.cdStep * n),
    rows: Math.min(TOWER.rowsMax, 1 + TOWER.rowsStep * n)
  }
}

export function specOf(c: Choice, floor: number, seed: number): EnemySpec {
  if (c.mode === 'stage') return {boss: STAGES[c.stage].boss, mul: STAGES[c.stage].mul}
  if (c.mode === 'challenge') return {boss: c.boss, difficulty: c.difficulty}
  return {boss: floorBoss(floor, seed), mul: floorMul(floor)}
}

export function placeOf(c: Choice, floor: number): string {
  if (c.mode === 'stage') return `第 ${c.stage + 1} 關　${STAGES[c.stage].name}`
  if (c.mode === 'challenge') return `挑戰　${DIFFICULTIES[c.difficulty].name}`
  return `枯王之塔　第 ${floor} 層`
}

/** 打贏之後更新進度 */
export function advance(p: Progress, c: Choice, floor: number) {
  if (c.mode === 'stage') p.stage = Math.max(p.stage, Math.min(STAGES.length - 1, c.stage + 1))
  else if (c.mode === 'tower') p.floor = Math.max(p.floor, floor)
}

/** 這場的金幣；全隊每人相同。輸了給一點安慰獎。 */
export function reward(c: Choice, spec: EnemySpec, floor: number, won: boolean, hpLeft: number): number {
  const base = bossOf(spec.boss).coins * DIFFICULTIES[spec.difficulty ?? 'normal'].coins
  const scale = c.mode === 'tower' ? 0.6 + TOWER.coinStep * (floor - 1) : 1
  return Math.round(base * scale * (won ? 1 : 0.3 * (1 - hpLeft)))
}
