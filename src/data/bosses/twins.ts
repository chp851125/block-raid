import type {BossDef} from '../types'

export const twins: BossDef = {
  id: 'twins',
  name: '雙面石像',
  kind: 'boss',
  intro: '一張臉記仇，一張臉隨緣，兩張臉都不好惹。',
  hp: 10000,
  cd: 7800,
  coins: 115,
  aggro: {decay: 0.02},
  moves: {
    wrath: {name: '怒面', target: {type: 'aggro'}, effects: [{type: 'garbage', rows: 3}], windup: 2300},
    mirth: {name: '笑面', target: {type: 'random', count: 1, perPlayer: 0.34}, effects: [{type: 'garbage', rows: 2}], windup: 2300},
    mirth2: {name: '笑面緊接', target: {type: 'random', count: 2, perPlayer: 0.34}, effects: [{type: 'garbage', rows: 2}], windup: 1200, cd: 0.25},
    // 進階招式
    petrify: {name: '石化', tier: 1, target: {type: 'self'}, effects: [{type: 'ward', lines: 5}], windup: 2000, cd: 0.6},
    duet: {name: '哭笑齊聲', tier: 2, target: {type: 'all'}, effects: [{type: 'garbage', rows: 4}, {type: 'blind', ms: 3000}], windup: 9000, cd: 1.3, breakable: 3},
    masks: {name: '變臉', tier: 2, target: {type: 'self'}, effects: [{type: 'stance', want: 'combo', ms: 12000}], windup: 2000, cd: 0.6},
    mock: {name: '嘲弄', tier: 3, target: {type: 'self'}, effects: [{type: 'thorns', ms: 10_000}], windup: 2500, cd: 0.6},
    // 困難與惡夢專屬
    facade: {name: '表裡不一', tier: 4, target: {type: 'self'}, effects: [{type: 'stance', want: 'big', ms: 12_000}, {type: 'thorns', ms: 12_000}], windup: 2200, cd: 0.6},
    collapse: {name: '天崩地裂', tier: 5, target: {type: 'all'}, effects: [{type: 'rocks', count: 5}, {type: 'garbage', rows: 4}], windup: 4500, cd: 1.2}
  },
  phases: [
    {at: 1, pattern: {type: 'sequence', moves: ['wrath', 'mirth']}},
    {at: 0.45, name: '兩面同聲', pattern: {type: 'sequence', moves: ['wrath', 'mirth2']}, cd: 1.05}
  ]
}
