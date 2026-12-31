import type {BossDef} from '../types'

export const king: BossDef = {
  id: 'king',
  name: '枯王 維爾敦',
  kind: 'boss',
  intro: '王國早就沒了，但他還是每天準時上朝。',
  hp: 18300,
  cd: 7200,
  coins: 260,
  aggro: {decay: 0.02},
  moves: {
    spear: {name: '王槍', target: {type: 'aggro'}, effects: [{type: 'garbage', rows: 3}], windup: 2300},
    decree: {name: '敕令', target: {type: 'random', count: 2, perPlayer: 0.4}, effects: [{type: 'garbage', rows: 2}, {type: 'lock', ms: 4000}], windup: 2500},
    tide: {name: '亡者之潮', target: {type: 'all'}, effects: [{type: 'garbage', rows: 2}], windup: 3500},
    night: {name: '永夜', target: {type: 'all'}, effects: [{type: 'blind', ms: 4500}, {type: 'aggroReset'}], windup: 2500, cd: 0.7},
    pyre: {name: '焚城', target: {type: 'random', count: 3, perPlayer: 0.5}, effects: [{type: 'garbage', rows: 3}], windup: 2800},
    judgment: {name: '王之裁決', target: {type: 'random', count: 1}, effects: [{type: 'mark'}], windup: 5000, cd: 1.3},
    // 進階招式
    bulwark: {name: '王權壁壘', tier: 1, target: {type: 'self'}, effects: [{type: 'ward', lines: 6}], windup: 2000, cd: 0.6},
    ruin: {name: '王城崩落', tier: 2, target: {type: 'all'}, effects: [{type: 'garbage', rows: 6}], windup: 10_000, cd: 1.4, breakable: 4},
    law: {name: '朕即王法', tier: 2, target: {type: 'self'}, effects: [{type: 'stance', want: 'big', ms: 12000}], windup: 2000, cd: 0.6},
    crusade: {name: '亡者親征', tier: 3, target: {type: 'self'}, effects: [{type: 'frenzy', ms: 15_000}], windup: 1800, cd: 0.6},
    // 困難與惡夢專屬
    levy: {name: '徵召亡者', tier: 4, target: {type: 'all'}, effects: [{type: 'garbage', rows: 3}, {type: 'jam', pieces: 3}], windup: 3000, cd: 1.1},
    fall: {name: '亡國之日', tier: 5, target: {type: 'all'}, effects: [{type: 'garbage', rows: 5}, {type: 'blind', ms: 6000}, {type: 'stance', want: 'big', ms: 12_000}], windup: 6000, cd: 1.4}
  },
  phases: [
    {at: 1, pattern: {type: 'sequence', moves: ['spear', 'decree', 'spear', 'tide']}},
    {at: 0.66, name: '王座震怒', pattern: {type: 'sequence', moves: ['pyre', 'spear', 'night', 'tide']}, cd: 0.88, enter: 'night'},
    {at: 0.33, name: '最後的加冕', pattern: {type: 'sequence', moves: ['judgment', 'tide', 'spear', 'pyre', 'decree']}, cd: 0.8, enter: 'tide'}
  ]
}
