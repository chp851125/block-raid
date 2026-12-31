import type {BossDef} from '../types'

export const nun: BossDef = {
  id: 'nun',
  name: '蝕燭修女',
  kind: 'boss',
  intro: '她為每位訪客點一根蠟燭，然後把燈全關掉。',
  hp: 8700,
  cd: 7600,
  coins: 110,
  moves: {
    rain: {name: '燭雨', target: {type: 'random', count: 2, perPlayer: 0.4}, effects: [{type: 'garbage', rows: 2}], windup: 2500},
    dark: {name: '熄燈', target: {type: 'random', count: 2, perPlayer: 0.5}, effects: [{type: 'blind', ms: 5000}, {type: 'garbage', rows: 1}], windup: 2500, cd: 0.8},
    // 進階招式
    vigil: {name: '守夜燭陣', tier: 1, target: {type: 'self'}, effects: [{type: 'ward', lines: 5}], windup: 2000, cd: 0.6},
    mass: {name: '黑彌撒', tier: 2, target: {type: 'all'}, effects: [{type: 'garbage', rows: 4}], windup: 9000, cd: 1.3, breakable: 3},
    confess: {name: '逼人懺悔', tier: 2, target: {type: 'random', count: 2, perPlayer: 0.5}, effects: [{type: 'curse', lines: 4, ms: 18000, rows: 4}], windup: 2600, cd: 0.9},
    penance: {name: '苦行', tier: 3, target: {type: 'self'}, effects: [{type: 'thorns', ms: 10_000}], windup: 2500, cd: 0.6},
    // 困難與惡夢專屬
    confession: {name: '告解時間', tier: 4, target: {type: 'all'}, effects: [{type: 'curse', lines: 5, ms: 18_000, rows: 5}], windup: 2800, cd: 1},
    blackout: {name: '全堂熄燭', tier: 5, target: {type: 'all'}, effects: [{type: 'blind', ms: 8000}, {type: 'haze', ms: 8000}, {type: 'garbage', rows: 2}], windup: 2800, cd: 1}
  },
  phases: [
    {at: 1, pattern: {type: 'sequence', moves: ['rain', 'rain', 'dark']}},
    {at: 0.45, name: '長夜彌撒', pattern: {type: 'random', weights: {rain: 3, dark: 1}}, cd: 0.8, power: 1.4, enter: 'dark'}
  ]
}
