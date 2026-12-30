import type {BossDef} from '../types'

export const slime: BossDef = {
  id: 'slime',
  name: '毒沼史萊姆',
  kind: 'minion',
  intro: '沒有骨氣，但有很多缺口。',
  hp: 5400,
  cd: 7800,
  coins: 50,
  moves: {
    spit: {name: '黏液噴吐', target: {type: 'random', count: 1, perPlayer: 0.25}, effects: [{type: 'garbage', rows: 3, messy: true}], windup: 2400}
  },
  phases: [
    {at: 1, pattern: {type: 'sequence', moves: ['spit']}},
    {at: 0.35, name: '劇毒翻湧', pattern: {type: 'sequence', moves: ['spit']}, cd: 0.75}
  ]
}
