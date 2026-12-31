import type {BossDef} from '../types'

export const dragon: BossDef = {
  id: 'dragon',
  name: '骨龍',
  kind: 'boss',
  intro: '只剩骨頭，脾氣倒是一點都沒少。',
  hp: 12600,
  cd: 8400,
  coins: 135,
  moves: {
    tail: {name: '骨尾橫掃', target: {type: 'random', count: 2, perPlayer: 0.34}, effects: [{type: 'garbage', rows: 2}], windup: 2300},
    breath: {name: '骨息', target: {type: 'all'}, effects: [{type: 'garbage', rows: 3}], windup: 5500, cd: 1.5},
    // 進階招式
    ribs: {name: '骨甲重組', tier: 1, target: {type: 'self'}, effects: [{type: 'ward', lines: 6}], windup: 2000, cd: 0.6},
    shed: {name: '抖落骸骨', tier: 1, target: {type: 'all'}, effects: [{type: 'rocks', count: 5}], windup: 2300, cd: 0.6},
    storm: {name: '魂火風暴', tier: 2, target: {type: 'all'}, effects: [{type: 'garbage', rows: 6}], windup: 10_000, cd: 1.3, breakable: 4},
    gust: {name: '振翼', tier: 3, target: {type: 'all'}, effects: [{type: 'garbage', rows: 1}, {type: 'lock', ms: 5000}], windup: 2300, cd: 0.7},
    // 困難與惡夢專屬
    cage: {name: '骨牢', tier: 4, target: {type: 'all'}, effects: [{type: 'rocks', count: 6}, {type: 'garbage', rows: 2}], windup: 3000, cd: 1},
    ragnarok: {name: '滅世龍息', tier: 5, target: {type: 'all'}, effects: [{type: 'garbage', rows: 8}], windup: 12_000, cd: 1.5, breakable: 5}
  },
  phases: [
    {at: 1, pattern: {type: 'sequence', moves: ['tail', 'tail', 'breath']}},
    {at: 0.4, name: '魂火重燃', pattern: {type: 'sequence', moves: ['tail', 'breath']}, cd: 0.82, enter: 'breath'}
  ]
}
