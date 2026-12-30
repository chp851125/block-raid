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
    rest: {name: '休止符', target: {type: 'random', count: 1, perPlayer: 0.34}, effects: [{type: 'blind', ms: 4000}], windup: 1500}
  },
  phases: [
    {at: 1, name: '行板', pattern: {type: 'sequence', moves: ['note', 'note', 'note', 'chord']}},
    {at: 0.66, name: '快板', pattern: {type: 'sequence', moves: ['note', 'note', 'rest', 'chord']}, cd: 0.85},
    {at: 0.33, name: '安魂曲終章', pattern: {type: 'sequence', moves: ['note', 'chord', 'note', 'chord', 'rest']}, cd: 0.72}
  ]
}
