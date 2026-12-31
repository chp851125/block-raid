import type {BossDef} from '../types'

export const rider: BossDef = {
  id: 'rider',
  name: '斷頭騎兵',
  kind: 'minion',
  intro: '一直在找自己的頭，順便看看你的合不合用。',
  hp: 5400,
  cd: 9500,
  coins: 55,
  aggro: {decay: 0.02},
  moves: {
    charge: {name: '無首衝鋒', target: {type: 'aggro'}, effects: [{type: 'garbage', rows: 3}], windup: 3000},
    stomp: {name: '馬蹄震地', target: {type: 'all'}, effects: [{type: 'rocks', count: 3}], windup: 2200, cd: 0.7},
    // 進階招式
    gallop: {name: '快馬加鞭', tier: 1, target: {type: 'self'}, effects: [{type: 'frenzy', ms: 14_000}], windup: 1800, cd: 0.4},
    head: {name: '拋出頭顱', tier: 2, target: {type: 'aggro'}, effects: [{type: 'garbage', rows: 3}, {type: 'blind', ms: 4000}], windup: 2800, cd: 0.8},
    duel: {name: '決鬥宣言', tier: 3, target: {type: 'self'}, effects: [{type: 'stance', want: 'combo', ms: 12000}], windup: 1800, cd: 0.5}
  },
  phases: [
    {at: 1, pattern: {type: 'sequence', moves: ['charge', 'charge', 'stomp']}},
    {at: 0.35, name: '越跑越順', pattern: {type: 'sequence', moves: ['charge', 'stomp']}, cd: 0.72}
  ]
}
