import type {BossDef} from '../types'

export const wisp: BossDef = {
  id: 'wisp',
  name: '燭火幽魂',
  kind: 'minion',
  intro: '熱心地把蠟燭送到每個人的盤面上，點燃的那種。',
  hp: 3600,
  cd: 7500,
  coins: 35,
  moves: {
    candle: {name: '遞燭', target: {type: 'random', count: 1, perPlayer: 0.25}, effects: [{type: 'garbage', rows: 2, bombs: 1}], windup: 2500}
  },
  phases: [
    {at: 1, pattern: {type: 'sequence', moves: ['candle']}},
    {at: 0.3, name: '燭淚橫流', pattern: {type: 'sequence', moves: ['candle']}, cd: 0.75}
  ]
}
