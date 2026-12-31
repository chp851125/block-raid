import type {BossDef} from '../types'

export const musician: BossDef = {
  id: 'musician',
  name: '無面樂師',
  kind: 'boss',
  intro: '全場只有他一個人在演奏，也只有他一個人覺得好聽。',
  hp: 11700,
  cd: 4400,
  coins: 130,
  moves: {
    note: {name: '短音', target: {type: 'random', count: 1, perPlayer: 0.34}, effects: [{type: 'garbage', rows: 1}], windup: 1500},
    chord: {name: '和弦', target: {type: 'random', count: 2, perPlayer: 0.5}, effects: [{type: 'garbage', rows: 2}], windup: 1800},
    rest: {name: '休止符', target: {type: 'random', count: 1, perPlayer: 0.34}, effects: [{type: 'blind', ms: 4000}], windup: 1500},
    // 進階招式
    crescendo: {name: '漸強', tier: 1, target: {type: 'self'}, effects: [{type: 'frenzy', ms: 10_000}], windup: 1500, cd: 0.7},
    fugue: {name: '賦格', tier: 2, target: {type: 'all'}, effects: [{type: 'garbage', rows: 2}, {type: 'blind', ms: 4000}], windup: 2200, cd: 1.2},
    variation: {name: '變奏', tier: 2, target: {type: 'self'}, effects: [{type: 'stance', want: 'combo', ms: 10000}], windup: 1500, cd: 0.9},
    requiem: {name: '無聲安魂曲', tier: 3, target: {type: 'all'}, effects: [{type: 'garbage', rows: 5}], windup: 9500, cd: 2, breakable: 4},
    // 困難與惡夢專屬
    virtuoso: {name: '魔王練習曲', tier: 4, target: {type: 'all'}, effects: [{type: 'curse', lines: 4, ms: 14_000, rows: 4}, {type: 'blind', ms: 5000}], windup: 2200, cd: 1.5},
    symphony: {name: '終末交響', tier: 5, target: {type: 'all'}, effects: [{type: 'garbage', rows: 4}, {type: 'frenzy', ms: 10_000}], windup: 3500, cd: 2}
  },
  phases: [
    {at: 1, name: '行板', pattern: {type: 'sequence', moves: ['note', 'note', 'note', 'chord']}},
    {at: 0.66, name: '快板', pattern: {type: 'sequence', moves: ['note', 'note', 'rest', 'chord']}, cd: 0.85},
    {at: 0.33, name: '安魂曲終章', pattern: {type: 'sequence', moves: ['note', 'chord', 'note', 'chord', 'rest']}, cd: 0.72}
  ]
}
