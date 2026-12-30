import {CHARACTERS} from './characters'

/** 外觀只影響畫面，不影響任何數值。每類第一個免費。 */
export type LookKind = 'cell' | 'frame' | 'clear'
export interface LookDef {
  id: string
  name: string
  price: number
}

export const LOOKS: Record<LookKind, LookDef[]> = {
  cell: [
    {id: 'gem', name: '寶石磚', price: 0},
    {id: 'bone', name: '骨刻磚', price: 150},
    {id: 'iron', name: '鉚釘鐵磚', price: 200},
    {id: 'glass', name: '彩窗玻璃', price: 300},
    {id: 'ember', name: '餘燼磚', price: 400},
    {id: 'rune', name: '符文石', price: 500}
  ],
  frame: [
    {id: 'plain', name: '素金邊', price: 0},
    {id: 'thorn', name: '荊棘', price: 150},
    {id: 'bones', name: '白骨', price: 200},
    {id: 'candle', name: '燭台', price: 300},
    {id: 'chain', name: '鎖鏈', price: 400},
    {id: 'crown', name: '王冠', price: 600}
  ],
  clear: [
    {id: 'spark', name: '火星', price: 0},
    {id: 'feather', name: '鴉羽', price: 200},
    {id: 'frost', name: '霜晶', price: 300},
    {id: 'soul', name: '魂火', price: 450}
  ]
}
export const LOOK_NAMES: Record<LookKind, string> = {cell: '方塊材質', frame: '盤面邊框', clear: '消行特效'}
export const SKINS = 3
export const SKIN_PRICE = [0, 180, 260]

/** 商品代號：`cell:bone`、`skin:mage:1` */
export function lookPrice(key: string): number | null {
  const [kind, id, n] = key.split(':')
  if (kind === 'skin') return CHARACTERS.some(c => c.id === id) && /^[12]$/.test(n ?? '') ? SKIN_PRICE[+n] : null
  if (n !== undefined || !Object.hasOwn(LOOKS, kind)) return null
  return LOOKS[kind as LookKind].find(l => l.id === id)?.price ?? null
}
