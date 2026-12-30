export interface Stage {
  name: string
  boss: string
  mul?: {hp?: number; cd?: number; rows?: number}
}

/** 由易到難的主線，小怪與 BOSS 穿插；全部一開始就能選 */
export const STAGES: Stage[] = [
  {name: '荒廢前庭', boss: 'skeleton'},
  {name: '長明走廊', boss: 'wisp'},
  {name: '鐵門', boss: 'warden', mul: {hp: 0.7, rows: 0.67}},
  {name: '屋簷', boss: 'gargoyle'},
  {name: '熄燈禮拜堂', boss: 'nun', mul: {hp: 0.8}},
  {name: '王室墓園', boss: 'bats'},
  {name: '雙面迴廊', boss: 'twins', mul: {hp: 0.8, rows: 0.67}},
  {name: '地下水道', boss: 'slime', mul: {hp: 1.15}},
  {name: '瘟疫鐘樓', boss: 'bellringer'},
  {name: '鏡廳', boss: 'count'},
  {name: '無頭馬場', boss: 'rider', mul: {hp: 1.35, cd: 0.9}},
  {name: '龍骨陳列室', boss: 'dragon'},
  {name: '紡織塔', boss: 'spider'},
  {name: '空蕩音樂廳', boss: 'musician'},
  {name: '深窖', boss: 'alchemist'},
  {name: '無名塚', boss: 'gravedigger'},
  {name: '刑場', boss: 'executioner'},
  {name: '枯王之座', boss: 'king', mul: {rows: 1.15}}
]
