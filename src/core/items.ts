import {ITEM} from '../config/balance'
import type {ItemId} from '../data/items'
import type {Battle, Fighter} from './battle'
import {RESCUE} from './rescue'

const USE: Record<Exclude<ItemId, 'phoenix'>, (b: Battle, f: Fighter) => void> = {
  broom: (b, f) => b.command(f, {k: 'sweep', rows: ITEM.broomRows}),
  hourglass(b) {
    b.s.enemy.timer += ITEM.hourglassMs
    b.s.enemy.total += ITEM.hourglassMs
  },
  potion: (_b, f) => void (f.boost += ITEM.potionHits),
  incense(b, f) {
    f.blindUntil = f.lockUntil = f.hazeUntil = f.weightUntil = -1e9
    f.calmUntil = b.s.time + ITEM.incenseMs
  },
  fuse: (b, f) => b.command(f, {k: 'fuse'})
}

function spend(b: Battle, f: Fighter, slot: number) {
  const item = f.items[slot]
  f.items[slot] = ''
  f.used.push(item)
  b.notify({n: 'item', who: f.id, item})
}

/** 由房主執行；復活符是被動的，不能手動使用 */
export function useItem(b: Battle, f: Fighter, slot: number) {
  const item = f.items[slot]
  if (!item || item === 'phoenix' || !Object.hasOwn(USE, item)) return
  spend(b, f, slot)
  USE[item as Exclude<ItemId, 'phoenix'>](b, f)
}

/** 單人堆滿時用掉復活符，回傳有沒有救回來 */
export function phoenix(b: Battle, f: Fighter): boolean {
  const slot = f.items.indexOf('phoenix')
  if (slot < 0 || b.s.fighters.length > 1) return false
  spend(b, f, slot)
  f.guardUntil = b.s.time + RESCUE.guardMs
  b.command(f, {k: 'revive', rows: RESCUE.clearRows})
  return true
}

/** 怒火藥水：每次消行用掉一次 */
export function boosted(f: Fighter, gone: number): number {
  if (!gone || f.boost <= 0) return 1
  f.boost--
  return ITEM.potionPower
}
