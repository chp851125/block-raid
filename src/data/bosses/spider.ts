import type {BossDef} from '../types'

export const spider: BossDef = {
  id: 'spider',
  name: '織影蛛后',
  kind: 'boss',
  intro: '八隻手同時織毛線，而你就是那件毛衣。',
  hp: 11300,
  cd: 7000,
  coins: 130,
  moves: {
    web: {name: '纏絲', target: {type: 'random', count: 2, perPlayer: 0.4}, effects: [{type: 'lock', ms: 6000}, {type: 'garbage', rows: 1}], windup: 2300},
    fang: {name: '毒牙', target: {type: 'random', count: 1, perPlayer: 0.34}, effects: [{type: 'garbage', rows: 3}], windup: 2300},
    brood: {name: '幼蛛出巢', target: {type: 'random', count: 3, perPlayer: 0.67}, effects: [{type: 'garbage', rows: 2}], windup: 2800},
    // 進階招式
    cocoon: {name: '結繭', tier: 1, target: {type: 'self'}, effects: [{type: 'ward', lines: 5}], windup: 2000, cd: 0.6},
    snare: {name: '纏腳', tier: 1, target: {type: 'random', count: 2, perPlayer: 0.5}, effects: [{type: 'jam', pieces: 3}], windup: 2200, cd: 0.8},
    venom: {name: '劇毒凝聚', tier: 2, target: {type: 'random', count: 2, perPlayer: 0.5}, effects: [{type: 'garbage', rows: 5}], windup: 9000, cd: 1.3, breakable: 3},
    nest: {name: '傾巢而出', tier: 3, target: {type: 'self'}, effects: [{type: 'frenzy', ms: 14_000}], windup: 1800, cd: 0.6},
    // 困難與惡夢專屬
    snares: {name: '天羅地網', tier: 4, target: {type: 'all'}, effects: [{type: 'lock', ms: 8000}, {type: 'jam', pieces: 4}], windup: 2600, cd: 1},
    matron: {name: '母蛛現身', tier: 5, target: {type: 'all'}, effects: [{type: 'garbage', rows: 2}, {type: 'ward', lines: 7}], windup: 3000, cd: 1}
  },
  phases: [
    {at: 1, pattern: {type: 'sequence', moves: ['fang', 'web', 'fang']}},
    {at: 0.45, name: '滿巢', pattern: {type: 'random', weights: {brood: 2, web: 1, fang: 1}}, cd: 0.9, enter: 'brood'}
  ]
}
