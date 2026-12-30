import type {BossDef} from '../types'

export const warden: BossDef = {
  id: 'warden',
  name: '鐵門守衛 葛倫',
  kind: 'boss',
  intro: '守門三百年，唯一的興趣是把訪客打回門外。',
  hp: 7800,
  cd: 8200,
  coins: 100,
  aggro: {decay: 0.02},
  moves: {
    axe: {name: '重斧', target: {type: 'aggro'}, effects: [{type: 'garbage', rows: 3}], windup: 2800},
    combo: {name: '回手斧', target: {type: 'aggro'}, effects: [{type: 'garbage', rows: 2}], windup: 1500, cd: 0.35},
    roar: {name: '怒吼', target: {type: 'random', count: 1, perPlayer: 0.34}, effects: [{type: 'garbage', rows: 1}, {type: 'aggroReset'}], windup: 2000}
  },
  phases: [
    {at: 1, pattern: {type: 'sequence', moves: ['axe', 'axe', 'roar']}},
    {at: 0.4, name: '鐵門關上了', pattern: {type: 'sequence', moves: ['axe', 'combo', 'axe', 'combo', 'roar']}, cd: 0.95, enter: 'roar'}
  ]
}
