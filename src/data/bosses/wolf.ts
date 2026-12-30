import type {BossDef} from '../types'

export const wolf: BossDef = {
  id: 'wolf',
  name: '吞月魔狼',
  kind: 'boss',
  intro: '月亮已經咬掉一口，嫌不夠鹹。',
  hp: 12000,
  cd: 5600,
  coins: 122,
  aggro: {decay: 0.02},
  moves: {
    pounce: {name: '撲咬', target: {type: 'aggro'}, effects: [{type: 'garbage', rows: 2}], windup: 1700},
    rend: {name: '連撕', target: {type: 'aggro'}, effects: [{type: 'garbage', rows: 1}], windup: 1100, cd: 0.3},
    howl: {name: '嗥月', target: {type: 'all'}, effects: [{type: 'blind', ms: 4000}, {type: 'aggroReset'}], windup: 2200, cd: 0.8}
  },
  phases: [
    {at: 1, pattern: {type: 'sequence', moves: ['pounce', 'rend', 'pounce', 'howl']}},
    {at: 0.45, name: '月全蝕', pattern: {type: 'sequence', moves: ['pounce', 'rend', 'rend', 'howl']}, cd: 0.9, enter: 'howl'}
  ]
}
