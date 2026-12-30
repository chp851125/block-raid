import {CHARACTERS} from '../data/characters'
import {itemOf} from '../data/items'
import {LOOKS, lookPrice, SKINS, type LookKind} from '../data/looks'

export const START_COINS = 100
export const LOADOUT = 2
const MAX_COUNT = 99

export interface Look {
  cell: string
  frame: string
  clear: string
  /** 每個角色穿第幾套 */
  skins: Record<string, number>
}

/** 一個人的錢包、道具與外觀 */
export interface Purse {
  coins: number
  items: Record<string, number>
  /** 帶進下一場的道具，最多兩個 */
  loadout: string[]
  /** 買過的外觀 */
  owned: string[]
  look: Look
}

export const newLook = (): Look => ({cell: 'gem', frame: 'plain', clear: 'spark', skins: {}})
export const newPurse = (): Purse => ({coins: START_COINS, items: {}, loadout: [], owned: [], look: newLook()})

const owns = (p: Purse, key: string) => lookPrice(key) === 0 || p.owned.includes(key)

export function buy(p: Purse, key: string): boolean {
  if (typeof key !== 'string') return false
  const item = key.startsWith('item:') ? itemOf(key.slice(5)) : undefined
  const price = item ? item.price : lookPrice(key)
  if (!price || p.coins < price) return false
  if (item) {
    if ((p.items[item.id] ?? 0) >= MAX_COUNT) return false
    p.items[item.id] = (p.items[item.id] ?? 0) + 1
  } else if (p.owned.includes(key)) return false
  else p.owned.push(key)
  p.coins -= price
  return true
}

/** 決定帶哪些道具；帶的數量不能超過擁有的，多人不能帶單人限定 */
export function equip(p: Purse, want: unknown, solo: boolean) {
  const left = {...p.items}
  const out: string[] = []
  for (const id of Array.isArray(want) ? want : []) {
    const item = typeof id === 'string' ? itemOf(id) : undefined
    if (!item || (item.soloOnly && !solo) || !(left[item.id] > 0) || out.length >= LOADOUT) continue
    left[item.id]--
    out.push(item.id)
  }
  p.loadout = out
}

/** 用掉的道具從庫存扣除 */
export function consume(p: Purse, used: string[], solo: boolean) {
  for (const id of used) if (p.items[id] > 0) p.items[id]--
  equip(p, p.loadout, solo)
}

/** 換穿外觀；沒買過的不能穿 */
export function wear(p: Purse, key: string) {
  if (typeof key !== 'string') return
  const [kind, id, n] = key.split(':')
  if (kind === 'skin' && CHARACTERS.some(c => c.id === id) && (n === '0' || (lookPrice(key) !== null && owns(p, key)))) p.look.skins[id] = +n
  else if (Object.hasOwn(LOOKS, kind) && lookPrice(key) !== null && owns(p, key)) p.look[kind as LookKind] = id
}

/** 把外來的外觀資料（存檔、別的玩家）整理成合法的 */
export function cleanLooks(owned: unknown, look: unknown): Pick<Purse, 'owned' | 'look'> {
  const p = newPurse()
  if (Array.isArray(owned)) p.owned = [...new Set(owned.filter((k): k is string => typeof k === 'string' && !!lookPrice(k)))]
  const l = (look ?? {}) as Partial<Look>
  for (const kind of Object.keys(LOOKS)) wear(p, `${kind}:${l[kind as LookKind]}`)
  for (const c of CHARACTERS) {
    const n = l.skins?.[c.id]
    if (Number.isInteger(n) && n! > 0 && n! < SKINS) wear(p, `skin:${c.id}:${n}`)
  }
  return {owned: p.owned, look: p.look}
}

export function cleanPurse(raw: unknown, solo = true): Purse {
  const r = (raw ?? {}) as Partial<Purse>
  const p: Purse = {...newPurse(), ...cleanLooks(r.owned, r.look)}
  if (Number.isFinite(r.coins)) p.coins = Math.max(0, Math.min(999_999, Math.floor(r.coins!)))
  for (const [id, n] of Object.entries(r.items ?? {})) if (itemOf(id) && Number.isInteger(n) && n > 0) p.items[id] = Math.min(MAX_COUNT, n)
  equip(p, r.loadout, solo)
  return p
}
