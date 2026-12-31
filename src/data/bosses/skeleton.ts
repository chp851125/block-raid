import type {BossDef} from '../types'

export const skeleton: BossDef = {
  id: 'skeleton',
  name: '骸骨衛兵',
  kind: 'minion',
  intro: '守夜兩百年，至今沒領過加班費。',
  hp: 2600,
  cd: 8000,
  coins: 30,
  moves: {
    stab: {name: '鏽矛突刺', target: {type: 'random', count: 1}, effects: [{type: 'garbage', rows: 1}], windup: 2500},
    toss: {name: '亂丟骨頭', target: {type: 'random', count: 1, perPlayer: 0.34}, effects: [{type: 'rocks', count: 3}], windup: 2200, cd: 0.8},
    // 進階招式
    guard: {name: '舉盾', tier: 1, target: {type: 'self'}, effects: [{type: 'ward', lines: 3}], windup: 1800, cd: 0.6},
    volley: {name: '亂矛齊發', tier: 2, target: {type: 'random', count: 1, perPlayer: 0.5}, effects: [{type: 'garbage', rows: 4}], windup: 8000, breakable: 2},
    drill: {name: '列陣', tier: 3, target: {type: 'self'}, effects: [{type: 'stance', want: 'big', ms: 12000}], windup: 1800, cd: 0.6}
  },
  phases: [
    {at: 1, pattern: {type: 'sequence', moves: ['stab', 'stab', 'toss']}},
    {at: 0.3, name: '骨頭鬆動', pattern: {type: 'sequence', moves: ['stab', 'toss']}, cd: 0.75}
  ]
}
