import type {BossDef} from '../types'

export const spider: BossDef = {
  id: 'spider',
  name: '織影蛛后',
  kind: 'boss',
  intro: '八隻手同時織毛線，而你就是那件毛衣。',
  hp: 13000,
  cd: 6600,
  coins: 130,
  moves: {
    web: {name: '纏絲', target: {type: 'random', count: 2, perPlayer: 0.4}, effects: [{type: 'lock', ms: 6000}, {type: 'garbage', rows: 1}], windup: 2300},
    fang: {name: '毒牙', target: {type: 'random', count: 1, perPlayer: 0.34}, effects: [{type: 'garbage', rows: 3}], windup: 2300},
    brood: {name: '幼蛛出巢', target: {type: 'random', count: 3, perPlayer: 0.67}, effects: [{type: 'garbage', rows: 2, messy: true}], windup: 2800}
  },
  phases: [
    {at: 1, pattern: {type: 'sequence', moves: ['fang', 'web', 'fang']}},
    {at: 0.45, name: '滿巢', pattern: {type: 'random', weights: {brood: 2, web: 1, fang: 1}}, cd: 0.9, enter: 'brood'}
  ]
}
