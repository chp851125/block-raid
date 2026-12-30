import type {BossDef} from '../types'

export const executioner: BossDef = {
  id: 'executioner',
  name: '處刑官',
  kind: 'boss',
  intro: '判決書早就寫好了，只差填上表現最好那位的名字。',
  hp: 16500,
  cd: 7600,
  coins: 160,
  aggro: {decay: 0.015},
  moves: {
    cleave: {name: '斷頸', target: {type: 'aggro'}, effects: [{type: 'garbage', rows: 4}], windup: 2800},
    chain: {name: '鐐銬', target: {type: 'random', count: 2, perPlayer: 0.34}, effects: [{type: 'lock', ms: 5000}, {type: 'garbage', rows: 2}], windup: 2300},
    guillotine: {name: '斬首台', target: {type: 'aggro'}, effects: [{type: 'mark'}, {type: 'aggroReset'}], windup: 4500, cd: 1.3}
  },
  phases: [
    {at: 1, pattern: {type: 'sequence', moves: ['cleave', 'chain', 'cleave', 'guillotine']}},
    {at: 0.4, name: '當庭執行', pattern: {type: 'sequence', moves: ['chain', 'cleave', 'guillotine']}, cd: 0.82, enter: 'chain'}
  ]
}
