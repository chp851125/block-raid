import {Battle, createBattle, type EnemySpec, type EventBody} from '../src/core/battle'
import type {LockResult} from '../src/core/engine'

export const lock = (lines: number, more: Partial<LockResult> = {}): EventBody => ({e: 'lock', lines, bombs: 0, tspin: 'none', ...more})

/** 開一場 n 人戰鬥並跳過倒數；send 會自動補事件連號 */
export function fight(n: number, spec: EnemySpec = {boss: 'skeleton'}, chars: string[] = []) {
  const b = new Battle(createBattle('t', 7, spec, Array.from({length: n}, (_, i) => ({id: i + 1, name: `p${i + 1}`, char: chars[i]}))))
  b.tick(3001)
  return {b, send: (id: number, ev: EventBody) => b.receive(id, {seq: b.fighter(id)!.seq + 1, ack: b.fighter(id)!.cmdId, ...ev})}
}
