import type {BossDef} from '../types'

export const count: BossDef = {
  id: 'count',
  name: '血鏡伯爵',
  kind: 'boss',
  intro: '鏡子裡看不到他，所以他一直以為自己很帥。',
  hp: 10000,
  cd: 7400,
  coins: 125,
  aggro: {decay: 0.02},
  moves: {
    drain: {name: '汲血', target: {type: 'aggro'}, effects: [{type: 'garbage', rows: 2}, {type: 'drain', ratio: 0.013}], windup: 3000},
    glass: {name: '碎鏡', target: {type: 'random', count: 1, perPlayer: 0.34}, effects: [{type: 'garbage', rows: 2}], windup: 2200},
    feast: {name: '血宴', target: {type: 'all'}, effects: [{type: 'garbage', rows: 1}, {type: 'drain', ratio: 0.004}], windup: 3000},
    // 進階招式
    mirror: {name: '鏡像', tier: 1, target: {type: 'self'}, effects: [{type: 'thorns', ms: 9000}], windup: 2500, cd: 0.6},
    manners: {name: '貴族的規矩', tier: 1, target: {type: 'self'}, effects: [{type: 'stance', want: 'big', ms: 12000}], windup: 2000, cd: 0.6},
    toast: {name: '敬自己一杯', tier: 2, target: {type: 'self'}, effects: [{type: 'mend', ratio: 0.06}], windup: 9000, cd: 1.2, breakable: 3},
    mist: {name: '化為蝠霧', tier: 3, target: {type: 'self'}, effects: [{type: 'ward', lines: 6}], windup: 2000, cd: 0.6},
    // 困難與惡夢專屬
    nightcap: {name: '一飲而盡', tier: 4, target: {type: 'self'}, effects: [{type: 'mend', ratio: 0.1}], windup: 9500, cd: 1.2, breakable: 4},
    shards: {name: '千面碎鏡', tier: 5, target: {type: 'all'}, effects: [{type: 'garbage', rows: 3}, {type: 'rocks', count: 4}, {type: 'stance', want: 'bomb', ms: 12_000}], windup: 3500, cd: 1.1}
  },
  phases: [
    {at: 1, pattern: {type: 'sequence', moves: ['glass', 'drain']}},
    {at: 0.4, name: '晚宴開始', pattern: {type: 'sequence', moves: ['drain', 'glass', 'feast']}, cd: 0.85, enter: 'feast'}
  ]
}
