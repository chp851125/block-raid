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
    roar: {name: '怒吼', target: {type: 'random', count: 1, perPlayer: 0.34}, effects: [{type: 'garbage', rows: 1}, {type: 'aggroReset'}], windup: 2000},
    // 進階招式
    gate: {name: '閉門', tier: 1, target: {type: 'self'}, effects: [{type: 'ward', lines: 5}], windup: 2000, cd: 0.6},
    quake: {name: '震地', tier: 1, target: {type: 'all'}, effects: [{type: 'rocks', count: 4}], windup: 2300, cd: 0.7},
    ram: {name: '破城衝撞', tier: 2, target: {type: 'aggro'}, effects: [{type: 'garbage', rows: 5}], windup: 9000, cd: 1.3, breakable: 3},
    drill: {name: '全軍號令', tier: 3, target: {type: 'self'}, effects: [{type: 'frenzy', ms: 14_000}], windup: 1800, cd: 0.5},
    // 困難與惡夢專屬
    portcullis: {name: '落閘', tier: 4, target: {type: 'all'}, effects: [{type: 'garbage', rows: 3}, {type: 'lock', ms: 6000}], windup: 3500, cd: 1.1},
    oath: {name: '誓死不退', tier: 5, target: {type: 'self'}, effects: [{type: 'ward', lines: 7}, {type: 'frenzy', ms: 12_000}], windup: 2200, cd: 0.7}
  },
  phases: [
    {at: 1, pattern: {type: 'sequence', moves: ['axe', 'axe', 'roar']}},
    {at: 0.4, name: '鐵門關上了', pattern: {type: 'sequence', moves: ['axe', 'combo', 'axe', 'combo', 'roar']}, cd: 0.95, enter: 'roar'}
  ]
}
