/** 盤面手感數值（毫秒） */
export const FEEL = {
  gravityMs: 800,
  lockMs: 500,
  /** 貼地後最多可重置鎖定延遲幾次 */
  lockResets: 15,
  softFactor: 20,
  preview: 5,
  /** 一次落塊最多升上幾行垃圾 */
  riseMax: 8
}

export interface Handling {
  /** 按住多久後開始連續移動 */
  das: number
  /** 連續移動每格間隔，0 為瞬間到底 */
  arr: number
}
export const DEFAULT_HANDLING: Handling = {das: 150, arr: 35}
export const HANDLING_RANGE = {das: [50, 300], arr: [0, 100]} as const
