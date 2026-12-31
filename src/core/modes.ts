import {DIFFICULTIES, STAGE, TOWER, TWIST, type Difficulty} from '../config/balance'
import {bossOf, LORDS, MINIONS} from '../data/bosses'
import {layoutOf} from '../data/layouts'
import {CHAPTERS, chapterOf, STAGES} from '../data/stages'
import type {BattleState, EnemySpec} from './battle'
import {randInt} from './rng'

/** 大廳裡選好的玩法 */
export type Choice =
  | {mode: 'stage'; stage: number}
  | {mode: 'challenge'; boss: string; difficulty: Difficulty}
  | {mode: 'tower'; /** 從第幾層開始，沒寫就是第 1 層 */ start?: number}

export interface Progress {
  /** 下一次預設選第幾關（從 0 算）：上次過關的下一關 */
  stage: number
  /** 打贏過的關卡 */
  done: number[]
  /** 爬塔最高通過樓層 */
  floor: number
}
/** 通過第 passed 層之後，最近的起點：5 的倍數，還沒到就是第 1 層 */
export const checkpoint = (passed: number) => Math.max(1, Math.floor(passed / TOWER.startEvery) * TOWER.startEvery)
/** 最高通過 best 層的人可以選的起點，由低到高 */
export const towerStarts = (best: number) => [1, ...Array.from({length: Math.floor(best / TOWER.startEvery)}, (_, i) => (i + 1) * TOWER.startEvery)]
export const startOf = (c: Choice) => (c.mode === 'tower' ? c.start ?? 1 : 1)

export const newProgress = (): Progress => ({stage: 0, done: [], floor: 0})

/** 玩家送來的選擇不可信。關卡全部開放，不看進度；爬塔的起點要爬過才能選。 */
export function validChoice(c: Choice, best = 0): boolean {
  if (c?.mode === 'stage') return Number.isInteger(c.stage) && c.stage >= 0 && c.stage < STAGES.length
  if (c?.mode === 'challenge') return LORDS.some(b => b.id === c.boss) && Object.hasOwn(DIFFICULTIES, c.difficulty)
  return c?.mode === 'tower' && (c.start === undefined || towerStarts(best).includes(c.start))
}

/** 輪流守 BOSS 樓層的，不含終點那隻 */
const GUARDS = LORDS.filter(b => b.id !== TOWER.lastBoss)

/** 每 5 層一隻 BOSS，照難度輪流，第 50 層是枯王；其他樓層隨機小怪。同一趟的種子相同，結果就相同。 */
export function floorBoss(floor: number, seed: number): string {
  if (floor % TOWER.last === 0) return TOWER.lastBoss
  if (floor % TOWER.bossEvery === 0) return GUARDS[(floor / TOWER.bossEvery - 1 - Math.floor(floor / TOWER.last)) % GUARDS.length].id
  return MINIONS[randInt({s: (seed + Math.imul(floor, 0x9e3779b1)) | 0}, MINIONS.length)].id
}

/** 到終點前照比例慢慢加，過了終點每層再往上疊 */
export function floorMul(floor: number) {
  const k = Math.min(1, (floor - 1) / (TOWER.last - 1))
  const over = Math.max(0, floor - TOWER.last)
  const at = ([from, to]: number[]) => from + (to - from) * k
  const {hp, cd} = floor % TOWER.bossEvery === 0 ? TOWER.boss : TOWER.minion
  return {
    hp: at(hp) * (1 + TOWER.overHp * over),
    cd: Math.max(TOWER.cdMin, at(cd) * (1 - TOWER.overCd * over)),
    rows: Math.min(TOWER.rowsMax, at(TOWER.rows) + TOWER.overRows * over)
  }
}

/** 第幾關的倍率：血量照關卡寫的總量換算，出手速度與垃圾行隨關卡推進 */
export function stageMul(stage: number) {
  const {boss, then, hp, mul, layout} = STAGES[stage]
  const k = Math.max(0, stage - STAGE.from + 1) / (STAGES.length - STAGE.from)
  return {
    hp: hp / [boss, ...(then ?? [])].reduce((n, id) => n + bossOf(id).hp, 0),
    cd: (1 - (k && STAGE.cdStart + (STAGE.cd - STAGE.cdStart) * k)) * (mul?.cd ?? 1),
    rows: (1 + STAGE.rows * k) * (mul?.rows ?? 1) * (layout && layoutOf(layout).broken ? STAGE.brokenRows : 1)
  }
}

export function specOf(c: Choice, floor: number, seed: number): EnemySpec {
  if (c.mode === 'stage') {
    const {boss, then, twists, layout, flee} = STAGES[c.stage]
    // 逃離關的重點是趕時間，敵人只用基本招式
    if (flee) return {boss, mul: stageMul(c.stage), twists, layout, flee}
    return {boss, mul: stageMul(c.stage), then, twists, layout, tier: CHAPTERS[chapterOf(c.stage)].tier, omen: CHAPTERS[chapterOf(c.stage)].omen}
  }
  if (c.mode === 'challenge') return {boss: c.boss, difficulty: c.difficulty, tier: DIFFICULTIES[c.difficulty].tier}
  return {boss: floorBoss(floor, seed), mul: floorMul(floor), tier: Math.min(5, Math.floor(floor / TOWER.tierEvery))}
}

export function placeOf(c: Choice, floor: number): string {
  if (c.mode === 'stage') return `第 ${c.stage + 1} 關　${STAGES[c.stage].name}`
  if (c.mode === 'challenge') return `挑戰　${DIFFICULTIES[c.difficulty].name}`
  return `枯王之塔　第 ${floor} 層${floor === TOWER.last ? '（塔頂）' : ''}`
}

/** 打贏之後更新進度 */
export function advance(p: Progress, c: Choice, floor: number) {
  if (c.mode === 'stage') {
    p.stage = Math.min(STAGES.length - 1, c.stage + 1)
    p.done = [...new Set([...p.done, c.stage])].sort((a, b) => a - b)
  } else if (c.mode === 'tower') p.floor = Math.max(p.floor, floor)
}

/** 還剩多少沒打完（0 到 1），連戰中沒登場的也算 */
export const remaining = ({enemy, queue}: BattleState, spec: EnemySpec) => (queue.length + enemy.hp / enemy.maxHp) / (1 + (spec.then?.length ?? 0))

/** 這場的金幣；全隊每人相同。輸了給一點安慰獎。連戰依血量折算，規則越多給越多。 */
export function reward(c: Choice, spec: EnemySpec, floor: number, won: boolean, hpLeft: number): number {
  const foes = [spec.boss, ...(spec.then ?? [])]
  const worth = foes.reduce((n, id) => n + bossOf(id).coins, 0) * (foes.length > 1 ? 0.75 : 1) * (1 + TWIST.coins * ((spec.twists?.length ?? 0) + (spec.flee ? 1 : 0)))
  const base = worth * DIFFICULTIES[spec.difficulty ?? 'normal'].coins
  const scale = c.mode === 'tower' ? 0.6 + TOWER.coinStep * (floor - 1) : c.mode === 'stage' ? 1 + STAGE.coins * chapterOf(c.stage) : 1
  return Math.round(base * scale * (won ? 1 : 0.3 * (1 - hpLeft)))
}
