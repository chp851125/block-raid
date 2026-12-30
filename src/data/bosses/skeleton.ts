import type {BossDef} from '../types'

export const skeleton: BossDef = {
  id: 'skeleton',
  name: '骸骨衛兵',
  kind: 'minion',
  intro: '守夜兩百年，至今沒領過加班費。',
  hp: 3000,
  cd: 8000,
  coins: 30,
  moves: {
    stab: {name: '鏽矛突刺', target: {type: 'random', count: 1}, effects: [{type: 'garbage', rows: 1}], windup: 2500}
  },
  phases: [
    {at: 1, pattern: {type: 'sequence', moves: ['stab']}},
    {at: 0.3, name: '骨頭鬆動', pattern: {type: 'sequence', moves: ['stab']}, cd: 0.75}
  ]
}
