import type {BossDef} from '../types'

export const twins: BossDef = {
  id: 'twins',
  name: '雙面石像',
  kind: 'boss',
  intro: '一張臉記仇，一張臉隨緣，兩張臉都不好惹。',
  hp: 11500,
  cd: 7000,
  coins: 115,
  aggro: {decay: 0.02},
  moves: {
    wrath: {name: '怒面', target: {type: 'aggro'}, effects: [{type: 'garbage', rows: 3}], windup: 2300},
    mirth: {name: '笑面', target: {type: 'random', count: 1, perPlayer: 0.34}, effects: [{type: 'garbage', rows: 2, messy: true}], windup: 2300},
    mirth2: {name: '笑面緊接', target: {type: 'random', count: 2, perPlayer: 0.34}, effects: [{type: 'garbage', rows: 2}], windup: 1200, cd: 0.25}
  },
  phases: [
    {at: 1, pattern: {type: 'sequence', moves: ['wrath', 'mirth']}},
    {at: 0.45, name: '兩面同聲', pattern: {type: 'sequence', moves: ['wrath', 'mirth2']}, cd: 1.05}
  ]
}
