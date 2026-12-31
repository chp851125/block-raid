import {SPEED} from '../config/balance'
import {DEFAULT_TEMPO, type Tempo} from '../config/feel'

/** 每個 LEVEL 的落下與固定速度；超過最高級就維持最高級 */
export function levelTempo(level: number): Tempo {
  const n = Math.min(SPEED.gravity.length, Math.max(1, level))
  return {gravity: SPEED.gravity[n - 1], lock: Math.max(SPEED.lockMin, DEFAULT_TEMPO.lock - SPEED.lockStep * Math.max(0, n - SPEED.lockFrom))}
}

export const levelAt = (start: number, lines: number, per: number, max: number) => Math.min(max, start + Math.floor(lines / per))
