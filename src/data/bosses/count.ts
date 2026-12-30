import type {BossDef} from '../types'

export const count: BossDef = {
  id: 'count',
  name: '血鏡伯爵',
  kind: 'boss',
  intro: '鏡子裡看不到他，所以他一直以為自己很帥。',
  hp: 11500,
  cd: 7400,
  coins: 125,
  aggro: {decay: 0.02},
  moves: {
    drain: {name: '汲血', target: {type: 'aggro'}, effects: [{type: 'garbage', rows: 2}, {type: 'drain', ratio: 0.013}], windup: 3000},
    glass: {name: '碎鏡', target: {type: 'random', count: 1, perPlayer: 0.34}, effects: [{type: 'garbage', rows: 2, messy: true}], windup: 2200},
    feast: {name: '血宴', target: {type: 'all'}, effects: [{type: 'garbage', rows: 1}, {type: 'drain', ratio: 0.004}], windup: 3000}
  },
  phases: [
    {at: 1, pattern: {type: 'sequence', moves: ['glass', 'drain']}},
    {at: 0.4, name: '晚宴開始', pattern: {type: 'sequence', moves: ['drain', 'glass', 'feast']}, cd: 0.85, enter: 'feast'}
  ]
}
