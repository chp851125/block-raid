import type {BossDef} from '../types'

export const bellringer: BossDef = {
  id: 'bellringer',
  name: '瘟疫鐘匠',
  kind: 'boss',
  intro: '準時是美德，可惜他只為喪禮準時。',
  hp: 10400,
  cd: 6400,
  coins: 120,
  moves: {
    toll: {name: '喪鐘', target: {type: 'all'}, effects: [{type: 'garbage', rows: 1}], windup: 2200},
    grand: {name: '大鐘', target: {type: 'all'}, effects: [{type: 'garbage', rows: 2}], windup: 3200, cd: 1.3}
  },
  phases: [
    {at: 1, pattern: {type: 'sequence', moves: ['toll', 'toll', 'toll', 'grand']}},
    {at: 0.66, name: '鐘聲漸急', pattern: {type: 'sequence', moves: ['toll', 'toll', 'toll', 'grand']}, cd: 0.8},
    {at: 0.33, name: '鐘聲大作', pattern: {type: 'sequence', moves: ['toll', 'toll', 'grand']}, cd: 0.62}
  ]
}
