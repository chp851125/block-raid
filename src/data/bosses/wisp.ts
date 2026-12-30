import type {BossDef} from '../types'

export const wisp: BossDef = {
  id: 'wisp',
  name: '燭火幽魂',
  kind: 'minion',
  intro: '熱心地把蠟燭送到每個人的盤面上，點燃的那種。',
  hp: 3100,
  cd: 7500,
  coins: 35,
  moves: {
    candle: {name: '遞燭', target: {type: 'random', count: 1, perPlayer: 0.25}, effects: [{type: 'garbage', rows: 2}], windup: 2500},
    // 進階招式
    snuff: {name: '吹熄', tier: 1, target: {type: 'random', count: 1, perPlayer: 0.5}, effects: [{type: 'blind', ms: 5000}, {type: 'garbage', rows: 1}], windup: 2300, cd: 0.8},
    flare: {name: '燭火暴燃', tier: 2, target: {type: 'all'}, effects: [{type: 'garbage', rows: 4}], windup: 8000, breakable: 2}
  },
  phases: [
    {at: 1, pattern: {type: 'sequence', moves: ['candle']}},
    {at: 0.3, name: '燭淚橫流', pattern: {type: 'sequence', moves: ['candle']}, cd: 0.75}
  ]
}
