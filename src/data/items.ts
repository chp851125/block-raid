export type ItemId = 'phoenix' | 'broom' | 'hourglass' | 'potion' | 'incense' | 'fuse'

export interface ItemDef {
  id: ItemId
  name: string
  desc: string
  price: number
  /** 只能在單人模式攜帶 */
  soloOnly?: boolean
}

export const ITEMS: ItemDef[] = [
  {id: 'phoenix', name: '復活符', desc: '堆滿時自動復活一次（單人限定）', price: 90, soloOnly: true},
  {id: 'broom', name: '小掃帚', desc: '清掉自己底部 1 行', price: 30},
  {id: 'hourglass', name: '鏽蝕沙漏', desc: '敵人的下一招延後 4 秒', price: 45},
  {id: 'potion', name: '怒火藥水', desc: '接下來 5 次消行傷害 +50%', price: 50},
  {id: 'incense', name: '鎮魂香', desc: '解除熄燈、鎖暫存、迷霧與重壓，並免疫 10 秒', price: 35},
  {id: 'fuse', name: '引信', desc: '立刻引爆自己盤面上的一個炸彈', price: 30}
]

const byId = new Map<string, ItemDef>(ITEMS.map(i => [i.id, i]))
export const itemOf = (id: string) => byId.get(id)
