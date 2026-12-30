import type {BossDef} from '../types'

export const dragon: BossDef = {
  id: 'dragon',
  name: '骨龍',
  kind: 'boss',
  intro: '只剩骨頭，脾氣倒是一點都沒少。',
  hp: 14500,
  cd: 8400,
  coins: 135,
  moves: {
    tail: {name: '骨尾橫掃', target: {type: 'random', count: 2, perPlayer: 0.34}, effects: [{type: 'garbage', rows: 2}], windup: 2300},
    breath: {name: '骨息', target: {type: 'all'}, effects: [{type: 'garbage', rows: 3}], windup: 5500, cd: 1.5}
  },
  phases: [
    {at: 1, pattern: {type: 'sequence', moves: ['tail', 'tail', 'breath']}},
    {at: 0.4, name: '魂火重燃', pattern: {type: 'sequence', moves: ['tail', 'breath']}, cd: 0.82, enter: 'breath'}
  ]
}
