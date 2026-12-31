import type {BossDef} from '../types'

export const slime: BossDef = {
  id: 'slime',
  name: '毒沼史萊姆',
  kind: 'minion',
  intro: '沒有骨氣，但有很多缺口。',
  hp: 4700,
  cd: 7800,
  coins: 50,
  moves: {
    spit: {name: '黏液噴吐', target: {type: 'random', count: 1, perPlayer: 0.25}, effects: [{type: 'garbage', rows: 3}], windup: 2400},
    sticky: {name: '黏稠', target: {type: 'random', count: 1, perPlayer: 0.34}, effects: [{type: 'weight', ms: 8000}, {type: 'garbage', rows: 1}], windup: 2200, cd: 0.9},
    // 進階招式
    goo: {name: '黏住', tier: 1, target: {type: 'random', count: 1, perPlayer: 0.34}, effects: [{type: 'lock', ms: 5000}, {type: 'garbage', rows: 1}], windup: 2200, cd: 0.8},
    regrow: {name: '分裂再生', tier: 2, target: {type: 'self'}, effects: [{type: 'mend', ratio: 0.08}], windup: 8000, breakable: 2},
    corrode: {name: '腐蝕', tier: 3, target: {type: 'random', count: 1, perPlayer: 0.34}, effects: [{type: 'curse', lines: 3, ms: 15000, rows: 4}], windup: 2400}
  },
  phases: [
    {at: 1, pattern: {type: 'sequence', moves: ['spit', 'spit', 'sticky']}},
    {at: 0.35, name: '劇毒翻湧', pattern: {type: 'sequence', moves: ['spit', 'sticky']}, cd: 0.75}
  ]
}
