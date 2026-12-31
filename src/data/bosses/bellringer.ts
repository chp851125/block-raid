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
    grand: {name: '大鐘', target: {type: 'all'}, effects: [{type: 'garbage', rows: 2}], windup: 3200, cd: 1.3},
    // 進階招式
    miasma: {name: '瘟疫之霧', tier: 1, target: {type: 'all'}, effects: [{type: 'blind', ms: 5000}, {type: 'garbage', rows: 1}], windup: 2400},
    tremor: {name: '餘音震腦', tier: 1, target: {type: 'all'}, effects: [{type: 'weight', ms: 8000}], windup: 2200, cd: 0.7},
    knell: {name: '末日鐘', tier: 2, target: {type: 'all'}, effects: [{type: 'garbage', rows: 5}], windup: 10_000, cd: 1.5, breakable: 4},
    swing: {name: '狂搖鐘繩', tier: 3, target: {type: 'self'}, effects: [{type: 'frenzy', ms: 14_000}], windup: 1800, cd: 0.6},
    // 困難與惡夢專屬
    hurry: {name: '催命連響', tier: 4, target: {type: 'all'}, effects: [{type: 'garbage', rows: 2}, {type: 'weight', ms: 10_000}], windup: 2600, cd: 1},
    thirteenth: {name: '第十三響', tier: 5, target: {type: 'all'}, effects: [{type: 'garbage', rows: 7}], windup: 11_000, cd: 1.4, breakable: 4}
  },
  phases: [
    {at: 1, pattern: {type: 'sequence', moves: ['toll', 'toll', 'toll', 'grand']}},
    {at: 0.66, name: '鐘聲漸急', pattern: {type: 'sequence', moves: ['toll', 'toll', 'toll', 'grand']}, cd: 0.8},
    {at: 0.33, name: '鐘聲大作', pattern: {type: 'sequence', moves: ['toll', 'toll', 'grand']}, cd: 0.62}
  ]
}
