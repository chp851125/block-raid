import type {BossDef} from '../types'

export const gravedigger: BossDef = {
  id: 'gravedigger',
  name: '掘墓人',
  kind: 'boss',
  intro: '他替每個人都量好了尺寸，服務周到得令人不安。',
  hp: 15000,
  cd: 7600,
  coins: 150,
  aggro: {decay: 0.02},
  moves: {
    shovel: {name: '鏟擊', target: {type: 'aggro'}, effects: [{type: 'garbage', rows: 3}], windup: 2500},
    dirt: {name: '揚土', target: {type: 'random', count: 2, perPlayer: 0.4}, effects: [{type: 'garbage', rows: 2, messy: true}], windup: 2500},
    call: {name: '點名入土', target: {type: 'random', count: 1}, effects: [{type: 'mark'}], windup: 4000, cd: 1.3}
  },
  phases: [
    {at: 1, pattern: {type: 'sequence', moves: ['shovel', 'dirt', 'call', 'dirt']}},
    {at: 0.4, name: '挖好了，請進', pattern: {type: 'sequence', moves: ['call', 'shovel', 'dirt']}, cd: 0.8, enter: 'dirt'}
  ]
}
