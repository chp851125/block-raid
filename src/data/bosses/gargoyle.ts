import type {BossDef} from '../types'

export const gargoyle: BossDef = {
  id: 'gargoyle',
  name: '石像鬼',
  kind: 'minion',
  intro: '屋簷上的資深員工，專門盯著表現最好的人。',
  hp: 3900,
  cd: 7500,
  coins: 40,
  aggro: {decay: 0.03},
  moves: {
    claw: {name: '石爪', target: {type: 'aggro'}, effects: [{type: 'garbage', rows: 2}], windup: 2200},
    rubble: {name: '抖落碎石', target: {type: 'aggro'}, effects: [{type: 'rocks', count: 4}], windup: 2200, cd: 0.8},
    // 進階招式
    harden: {name: '石膚', tier: 1, target: {type: 'self'}, effects: [{type: 'ward', lines: 4}], windup: 1800, cd: 0.6},
    dive: {name: '高空俯衝', tier: 2, target: {type: 'aggro'}, effects: [{type: 'garbage', rows: 5}], windup: 8000, breakable: 2},
    press: {name: '石像壓頂', tier: 3, target: {type: 'aggro'}, effects: [{type: 'weight', ms: 9000}, {type: 'garbage', rows: 1}], windup: 2400, cd: 0.9}
  },
  phases: [
    {at: 1, pattern: {type: 'sequence', moves: ['claw', 'claw', 'rubble']}},
    {at: 0.35, name: '石皮剝落', pattern: {type: 'sequence', moves: ['claw', 'rubble']}, cd: 0.7}
  ]
}
