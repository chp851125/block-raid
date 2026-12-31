import type {BossDef} from '../types'

export const alchemist: BossDef = {
  id: 'alchemist',
  name: '深窖煉金師',
  kind: 'boss',
  intro: '實驗報告只有一頁：「又炸了」。',
  hp: 13500,
  cd: 7400,
  coins: 140,
  power: {single: 0.8},
  aggro: {decay: 0.02},
  moves: {
    flask: {name: '爆瓶', target: {type: 'random', count: 2, perPlayer: 0.4}, effects: [{type: 'garbage', rows: 3}], windup: 2500},
    acid: {name: '潑酸', target: {type: 'aggro'}, effects: [{type: 'garbage', rows: 3}], windup: 2300},
    fume: {name: '濃煙', target: {type: 'all'}, effects: [{type: 'blind', ms: 4000}, {type: 'garbage', rows: 1}], windup: 2800},
    // 進階招式
    elixir: {name: '回春藥劑', tier: 1, target: {type: 'self'}, effects: [{type: 'mend', ratio: 0.05}], windup: 8500, cd: 1.1, breakable: 3},
    lead: {name: '化鉛藥水', tier: 1, target: {type: 'random', count: 2, perPlayer: 0.5}, effects: [{type: 'weight', ms: 9000}, {type: 'garbage', rows: 1}], windup: 2300, cd: 0.8},
    crystal: {name: '結晶化', tier: 2, target: {type: 'self'}, effects: [{type: 'ward', lines: 6}], windup: 2000, cd: 0.6},
    blast: {name: '大爆炸', tier: 3, target: {type: 'all'}, effects: [{type: 'garbage', rows: 6}], windup: 10_000, cd: 1.4, breakable: 4},
    // 困難與惡夢專屬
    unstable: {name: '不穩定合劑', tier: 4, target: {type: 'all'}, effects: [{type: 'garbage', rows: 2}, {type: 'jam', pieces: 3}, {type: 'haze', ms: 6000}], windup: 2800, cd: 1},
    stone: {name: '賢者之石', tier: 5, target: {type: 'self'}, effects: [{type: 'mend', ratio: 0.12}, {type: 'ward', lines: 6}], windup: 10_000, cd: 1.3, breakable: 4}
  },
  phases: [
    {at: 1, pattern: {type: 'sequence', moves: ['flask', 'acid', 'flask', 'fume']}},
    {at: 0.4, name: '連鎖反應', pattern: {type: 'random', weights: {flask: 3, acid: 1, fume: 1}}, cd: 0.8, power: 1.3, enter: 'flask'}
  ]
}
