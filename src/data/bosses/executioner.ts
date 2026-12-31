import type {BossDef} from '../types'

export const executioner: BossDef = {
  id: 'executioner',
  name: '處刑官',
  kind: 'boss',
  intro: '判決書早就寫好了，只差填上表現最好那位的名字。',
  hp: 14300,
  cd: 7600,
  coins: 160,
  aggro: {decay: 0.015},
  moves: {
    cleave: {name: '斷頸', target: {type: 'aggro'}, effects: [{type: 'garbage', rows: 3}], windup: 2800},
    chain: {name: '鐐銬', target: {type: 'random', count: 2, perPlayer: 0.34}, effects: [{type: 'lock', ms: 5000}, {type: 'garbage', rows: 2}], windup: 2300},
    guillotine: {name: '斬首台', target: {type: 'aggro'}, effects: [{type: 'mark'}, {type: 'aggroReset'}], windup: 4500, cd: 1.3},
    // 進階招式
    whet: {name: '磨刀', tier: 1, target: {type: 'self'}, effects: [{type: 'frenzy', ms: 12_000}], windup: 1800, cd: 0.6},
    reprieve: {name: '緩刑', tier: 1, target: {type: 'random', count: 2, perPlayer: 0.5}, effects: [{type: 'curse', lines: 4, ms: 18000, rows: 4}], windup: 2600, cd: 0.9},
    verdict: {name: '公開宣判', tier: 2, target: {type: 'all'}, effects: [{type: 'garbage', rows: 5}], windup: 9500, cd: 1.3, breakable: 4},
    hood: {name: '鐵面無私', tier: 3, target: {type: 'self'}, effects: [{type: 'ward', lines: 6}], windup: 2000, cd: 0.6},
    // 困難與惡夢專屬
    kin: {name: '連坐', tier: 4, target: {type: 'all'}, effects: [{type: 'garbage', rows: 1}, {type: 'curse', lines: 5, ms: 18_000, rows: 5}], windup: 2800, cd: 1},
    sentence: {name: '最終判決', tier: 5, target: {type: 'random', count: 2, perPlayer: 0.5}, effects: [{type: 'garbage', rows: 2}, {type: 'mark'}], windup: 5000, cd: 1.3}
  },
  phases: [
    {at: 1, pattern: {type: 'sequence', moves: ['cleave', 'chain', 'cleave', 'guillotine']}},
    {at: 0.4, name: '當庭執行', pattern: {type: 'sequence', moves: ['chain', 'cleave', 'guillotine']}, cd: 0.82, enter: 'chain'}
  ]
}
