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
    eclipse: {name: '日蝕', target: {type: 'all'}, effects: [{type: 'blind', ms: 5000}, {type: 'lock', ms: 5000}], windup: 2600, cd: 0.6},
    // 進階招式
    chart: {name: '星盤護佑', tier: 1, target: {type: 'self'}, effects: [{type: 'ward', lines: 5}], windup: 2000, cd: 0.6},
    retrograde: {name: '逆行', tier: 2, target: {type: 'self'}, effects: [{type: 'thorns', ms: 10_000}], windup: 2500, cd: 0.6},
    fate: {name: '命盤', tier: 2, target: {type: 'random', count: 2, perPlayer: 0.5}, effects: [{type: 'curse', lines: 4, ms: 18000, rows: 4}], windup: 2600, cd: 0.9},
    doom: {name: '天墜', tier: 3, target: {type: 'all'}, effects: [{type: 'garbage', rows: 7}], windup: 11_000, cd: 1.5, breakable: 5},
    // 困難與惡夢專屬
    shower: {name: '星落如雨', tier: 4, target: {type: 'all'}, effects: [{type: 'rocks', count: 5}, {type: 'haze', ms: 9000}], windup: 2800, cd: 0.9},
    destiny: {name: '命定之死', tier: 5, target: {type: 'all'}, effects: [{type: 'curse', lines: 6, ms: 22_000, rows: 7}], windup: 3200, cd: 1.1}
  },
  phases: [
    {at: 1, pattern: {type: 'sequence', moves: ['orbit', 'omen', 'orbit', 'fall']}},
    {at: 0.45, name: '群星錯位', pattern: {type: 'sequence', moves: ['eclipse', 'fall', 'omen', 'orbit']}, cd: 0.85, enter: 'eclipse'}
  ]
}
