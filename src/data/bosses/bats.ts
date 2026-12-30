import type {BossDef} from '../types'

export const bats: BossDef = {
  id: 'bats',
  name: '墓園蝠群',
  kind: 'minion',
  intro: '單隻很可愛，一群就不太可愛了。',
  hp: 4200,
  cd: 4600,
  coins: 45,
  moves: {
    swarm: {name: '蜂擁', target: {type: 'random', count: 2, perPlayer: 0.5}, effects: [{type: 'garbage', rows: 1}], windup: 1800},
    // 進階招式
    screech: {name: '尖嘯', tier: 1, target: {type: 'all'}, effects: [{type: 'lock', ms: 4000}, {type: 'garbage', rows: 1}], windup: 1800},
    thirst: {name: '嗜血', tier: 2, target: {type: 'self'}, effects: [{type: 'frenzy', ms: 10_000}], windup: 1500, cd: 0.7}
  },
  phases: [
    {at: 1, pattern: {type: 'sequence', moves: ['swarm']}},
    {at: 0.3, name: '夜色沸騰', pattern: {type: 'sequence', moves: ['swarm']}, cd: 0.75}
  ]
}
