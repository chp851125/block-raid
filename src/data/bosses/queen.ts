import type {BossDef} from '../types'

export const queen: BossDef = {
  id: 'queen',
  name: '荊棘王后 伊瑟拉',
  kind: 'boss',
  intro: '守寡三百年，花越開越好，不方便說是用什麼施肥。',
  hp: 20000,
  cd: 7300,
  coins: 300,
  aggro: {decay: 0.02},
  moves: {
    thorn: {name: '棘刺', target: {type: 'aggro'}, effects: [{type: 'garbage', rows: 3}], windup: 2300},
    vines: {name: '纏枝', target: {type: 'random', count: 2, perPlayer: 0.67}, effects: [{type: 'garbage', rows: 2}, {type: 'lock', ms: 5000}], windup: 2400},
    bloom: {name: '血薔薇', target: {type: 'all'}, effects: [{type: 'garbage', rows: 2}, {type: 'drain', ratio: 0.004}], windup: 3400},
    petals: {name: '落英', target: {type: 'all'}, effects: [{type: 'blind', ms: 4500}, {type: 'aggroReset'}], windup: 2300, cd: 0.6},
    garden: {name: '萬棘齊放', target: {type: 'all'}, effects: [{type: 'garbage', rows: 3}], windup: 5500, cd: 1.6}
  },
  phases: [
    {at: 1, pattern: {type: 'sequence', moves: ['thorn', 'vines', 'thorn', 'bloom']}},
    {at: 0.66, name: '花期已至', pattern: {type: 'sequence', moves: ['vines', 'bloom', 'thorn', 'petals']}, cd: 0.9, enter: 'petals'},
    {at: 0.33, name: '永不凋零', pattern: {type: 'sequence', moves: ['garden', 'thorn', 'vines', 'bloom']}, cd: 0.84, enter: 'vines'}
  ]
}
