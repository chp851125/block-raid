/** 盤面手感數值（毫秒） */
export const FEEL = {
  gravityMs: 800,
  /** 貼地後多久固定；放寬一點，看清楚再轉也來得及 */
  lockMs: 800,
  /** 貼地後最多可重置鎖定延遲幾次 */
  lockResets: 15,
  /** 看得到接下來幾塊 */
  preview: 1,
  /** 一次落塊最多升上幾行垃圾 */
  riseMax: 8
}

/** 落下與固定的節奏；戰鬥只有關卡規則會改，練習與速度挑戰自己決定 */
export interface Tempo {
  /** 自然落下每格間隔，Infinity 為不會自己落下 */
  gravity: number
  /** 貼地後多久固定，Infinity 為要自己按到底 */
  lock: number
}
export const DEFAULT_TEMPO: Tempo = {gravity: FEEL.gravityMs, lock: FEEL.lockMs}

export interface Handling {
  /** 按住多久後開始連續移動 */
  das: number
  /** 連續移動每格間隔，0 為瞬間到底 */
  arr: number
  /** 按住往下時每格間隔；貼地後仍有完整鎖定延遲 */
  soft: number
}
export const DEFAULT_HANDLING: Handling = {das: 150, arr: 35, soft: 35}
export const HANDLING_RANGE = {das: [50, 300], arr: [0, 100], soft: [10, 80]} as const
