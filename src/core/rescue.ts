/** 救援：依倒地先後排隊，一次救一位。 */
export interface RescueState {
  queue: number[]
  /** 目前這一位累積的消除行數 */
  progress: number
}

export const RESCUE = {
  /** 每多一位參戰者增加的行數 */
  perAlly: 10,
  /** 復活時清掉底部幾行 */
  clearRows: 6,
  guardMs: 3000
}

export const newRescue = (): RescueState => ({queue: [], progress: 0})

/** 需求 ＝ 每人行數 ×（目前參戰人數 − 1） */
export const rescueNeed = (party: number, perAlly = RESCUE.perAlly) => perAlly * Math.max(0, party - 1)

export function enqueue(r: RescueState, id: number) {
  if (!r.queue.includes(id)) r.queue.push(id)
}

/** 離開的人移出排隊；若正在救的就是他，進度歸零重新救下一位 */
export function dequeue(r: RescueState, id: number) {
  if (r.queue[0] === id) r.progress = 0
  r.queue = r.queue.filter(q => q !== id)
}

/** 累積消行；達標時回傳被救起的人，進度歸零。沒有人倒地時不累積。 */
export function contribute(r: RescueState, lines: number, need: number): number | null {
  if (!r.queue.length) return null
  r.progress += lines
  if (r.progress < need) return null
  r.progress = 0
  return r.queue.shift()!
}
