import type {BossDef} from '../types'

export const astrologer: BossDef = {
  id: 'astrologer',
  name: '蝕星占者',
  kind: 'boss',
  intro: '算得到每一顆星，就是沒算到你會來。',
  hp: 13300,
  cd: 7800,
  coins: 145,
  aggro: {decay: 0.02},
  moves: {
    orbit: {name: '星軌', target: {type: 'random', count: 2, perPlayer: 0.4}, effects: [{type: 'garbage', rows: 2}], windup: 2300},
    omen: {name: '凶兆', target: {type: 'aggro'}, effects: [{type: 'garbage', rows: 3}, {type: 'blind', ms: 3500}], windup: 2600},
    fall: {name: '墜星', target: {type: 'all'}, effects: [{type: 'garbage', rows: 3}], windup: 5500, cd: 1.4},
    eclipse: {name: '日蝕', target: {type: 'all'}, effects: [{type: 'blind', ms: 5000}, {type: 'lock', ms: 5000}], windup: 2600, cd: 0.6}
  },
  phases: [
    {at: 1, pattern: {type: 'sequence', moves: ['orbit', 'omen', 'orbit', 'fall']}},
    {at: 0.45, name: '群星錯位', pattern: {type: 'sequence', moves: ['eclipse', 'fall', 'omen', 'orbit']}, cd: 0.85, enter: 'eclipse'}
  ]
}
