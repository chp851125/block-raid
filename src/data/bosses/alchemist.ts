import type {BossDef} from '../types'

export const alchemist: BossDef = {
  id: 'alchemist',
  name: '深窖煉金師',
  kind: 'boss',
  intro: '實驗報告只有一頁：「又炸了」。',
  hp: 15500,
  cd: 7400,
  coins: 140,
  power: {single: 0.8},
  aggro: {decay: 0.02},
  moves: {
    flask: {name: '爆瓶', target: {type: 'random', count: 2, perPlayer: 0.4}, effects: [{type: 'garbage', rows: 3}], windup: 2500},
    acid: {name: '潑酸', target: {type: 'aggro'}, effects: [{type: 'garbage', rows: 3, messy: true}], windup: 2300},
    fume: {name: '濃煙', target: {type: 'all'}, effects: [{type: 'blind', ms: 4000}, {type: 'garbage', rows: 1}], windup: 2800}
  },
  phases: [
    {at: 1, pattern: {type: 'sequence', moves: ['flask', 'acid', 'flask', 'fume']}},
    {at: 0.4, name: '連鎖反應', pattern: {type: 'random', weights: {flask: 3, acid: 1, fume: 1}}, cd: 0.8, power: 1.3, enter: 'flask'}
  ]
}
