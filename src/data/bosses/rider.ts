import type {BossDef} from '../types'

export const rider: BossDef = {
  id: 'rider',
  name: '斷頭騎兵',
  kind: 'minion',
  intro: '一直在找自己的頭，順便看看你的合不合用。',
  hp: 6200,
  cd: 9500,
  coins: 55,
  aggro: {decay: 0.02},
  moves: {
    charge: {name: '無首衝鋒', target: {type: 'aggro'}, effects: [{type: 'garbage', rows: 3}], windup: 3000}
  },
  phases: [
    {at: 1, pattern: {type: 'sequence', moves: ['charge']}},
    {at: 0.35, name: '越跑越順', pattern: {type: 'sequence', moves: ['charge']}, cd: 0.72}
  ]
}
