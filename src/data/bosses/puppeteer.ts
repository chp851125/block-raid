import type {BossDef} from '../types'

export const puppeteer: BossDef = {
  id: 'puppeteer',
  name: '懸絲偶師',
  kind: 'boss',
  intro: '他說大家都是自願上台的，線只是裝飾。',
  hp: 11500,
  cd: 7000,
  coins: 132,
  moves: {
    strings: {name: '牽絲', target: {type: 'random', count: 1, perPlayer: 0.34}, effects: [{type: 'lock', ms: 5000}, {type: 'garbage', rows: 2}], windup: 2200},
    dance: {name: '群偶起舞', target: {type: 'random', count: 2, perPlayer: 0.67}, effects: [{type: 'garbage', rows: 2}], windup: 2500},
    snap: {name: '斷線', target: {type: 'random', count: 1}, effects: [{type: 'garbage', rows: 4}], windup: 3200, cd: 1.3},
    curtain: {name: '落幕', target: {type: 'all'}, effects: [{type: 'blind', ms: 4000}, {type: 'garbage', rows: 1}], windup: 2800},
    // 進階招式
    double: {name: '替身木偶', tier: 1, target: {type: 'self'}, effects: [{type: 'ward', lines: 5}], windup: 2000, cd: 0.6},
    switch: {name: '換線', tier: 1, target: {type: 'random', count: 2, perPlayer: 0.5}, effects: [{type: 'jam', pieces: 3}], windup: 2200, cd: 0.8},
    finale: {name: '全員謝幕', tier: 2, target: {type: 'all'}, effects: [{type: 'garbage', rows: 5}], windup: 9500, cd: 1.4, breakable: 4},
    tangle: {name: '反綁', tier: 3, target: {type: 'self'}, effects: [{type: 'thorns', ms: 10_000}], windup: 2500, cd: 0.6},
    // 困難與惡夢專屬
    control: {name: '操弄', tier: 4, target: {type: 'all'}, effects: [{type: 'jam', pieces: 4}, {type: 'lock', ms: 6000}], windup: 2600, cd: 1},
    marionette: {name: '全場提線', tier: 5, target: {type: 'all'}, effects: [{type: 'garbage', rows: 3}, {type: 'jam', pieces: 4}, {type: 'weight', ms: 10_000}], windup: 3500, cd: 1.2}
  },
  phases: [
    {at: 1, name: '第一幕', pattern: {type: 'sequence', moves: ['strings', 'dance', 'snap']}},
    {at: 0.45, name: '安可', pattern: {type: 'random', weights: {strings: 1, dance: 2, snap: 1}}, cd: 0.88, enter: 'curtain'}
  ]
}
