/** 仇恨表：依傷害累積，隨時間衰減；新目標要明顯超過原目標才會切換。 */
export interface AggroState {
  threat: Record<number, number>
  target: number | null
}

export const SWITCH_RATIO = 1.1

export const newAggro = (): AggroState => ({threat: {}, target: null})

export const addThreat = (a: AggroState, id: number, amount: number) => void (a.threat[id] = (a.threat[id] ?? 0) + amount)

/** rate：每秒衰減比例 */
export function decay(a: AggroState, dt: number, rate = 0) {
  if (!rate) return
  const k = (1 - rate) ** (dt / 1000)
  for (const id in a.threat) a.threat[id] *= k
}

export function clearThreat(a: AggroState, id: number) {
  delete a.threat[id]
  if (a.target === id) a.target = null
}

/** 仇恨重置：全部歸零並放掉目前目標 */
export function resetAggro(a: AggroState) {
  a.threat = {}
  a.target = null
}

/** 從可攻擊的人中決定仇恨目標；沒有任何仇恨時回傳 null */
export function focus(a: AggroState, eligible: readonly number[], ratio = SWITCH_RATIO): number | null {
  const of = (id: number) => a.threat[id] ?? 0
  const top = eligible.reduce<number | null>((best, id) => (of(id) > (best === null ? 0 : of(best)) ? id : best), null)
  const now = a.target
  const holds = now !== null && eligible.includes(now) && (top === null || of(top) <= of(now) * ratio)
  if (!holds) a.target = top
  return a.target
}
