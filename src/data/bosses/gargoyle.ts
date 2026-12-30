import type {BossDef} from '../types'

export const gargoyle: BossDef = {
  id: 'gargoyle',
  name: '石像鬼',
  kind: 'minion',
  intro: '屋簷上的資深員工，專門盯著表現最好的人。',
  hp: 4500,
  cd: 7500,
  coins: 40,
  aggro: {decay: 0.03},
  moves: {
    claw: {name: '石爪', target: {type: 'aggro'}, effects: [{type: 'garbage', rows: 2}], windup: 2200}
  },
  phases: [
    {at: 1, pattern: {type: 'sequence', moves: ['claw']}},
    {at: 0.35, name: '石皮剝落', pattern: {type: 'sequence', moves: ['claw']}, cd: 0.7}
  ]
}
