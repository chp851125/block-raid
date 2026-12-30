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
    curtain: {name: '落幕', target: {type: 'all'}, effects: [{type: 'blind', ms: 4000}, {type: 'garbage', rows: 1}], windup: 2800}
  },
  phases: [
    {at: 1, name: '第一幕', pattern: {type: 'sequence', moves: ['strings', 'dance', 'snap']}},
    {at: 0.45, name: '安可', pattern: {type: 'random', weights: {strings: 1, dance: 2, snap: 1}}, cd: 0.88, enter: 'curtain'}
  ]
}
