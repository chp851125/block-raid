import type {BossDef} from '../types'

export const gravedigger: BossDef = {
  id: 'gravedigger',
  name: '掘墓人',
  kind: 'boss',
  intro: '他替每個人都量好了尺寸，服務周到得令人不安。',
  hp: 13000,
  cd: 7600,
  coins: 150,
  aggro: {decay: 0.02},
  moves: {
    shovel: {name: '鏟擊', target: {type: 'aggro'}, effects: [{type: 'garbage', rows: 3}], windup: 2500},
    dirt: {name: '揚土', target: {type: 'random', count: 2, perPlayer: 0.4}, effects: [{type: 'garbage', rows: 2}], windup: 2500},
    call: {name: '點名入土', target: {type: 'random', count: 1}, effects: [{type: 'mark'}], windup: 4000, cd: 1.3},
    // 進階招式
    coffin: {name: '躲進棺材', tier: 1, target: {type: 'self'}, effects: [{type: 'ward', lines: 5}], windup: 2000, cd: 0.6},
    bury: {name: '活埋', tier: 2, target: {type: 'random', count: 1, perPlayer: 0.34}, effects: [{type: 'garbage', rows: 6}], windup: 9000, cd: 1.3, breakable: 3},
    tamp: {name: '夯土', tier: 2, target: {type: 'random', count: 2, perPlayer: 0.5}, effects: [{type: 'rocks', count: 4}, {type: 'garbage', rows: 1}], windup: 2300, cd: 0.8},
    overtime: {name: '加班', tier: 3, target: {type: 'self'}, effects: [{type: 'frenzy', ms: 14_000}], windup: 1800, cd: 0.6},
    // 困難與惡夢專屬
    mass: {name: '亂葬', tier: 4, target: {type: 'all'}, effects: [{type: 'rocks', count: 5}, {type: 'garbage', rows: 2}], windup: 2800, cd: 1},
    plot: {name: '合葬', tier: 5, target: {type: 'all'}, effects: [{type: 'garbage', rows: 3}, {type: 'lock', ms: 8000}, {type: 'curse', lines: 4, ms: 18_000, rows: 4}], windup: 3500, cd: 1.2}
  },
  phases: [
    {at: 1, pattern: {type: 'sequence', moves: ['shovel', 'dirt', 'call', 'dirt']}},
    {at: 0.4, name: '挖好了，請進', pattern: {type: 'sequence', moves: ['call', 'shovel', 'dirt']}, cd: 0.8, enter: 'dirt'}
  ]
}
