import type {BossDef} from '../types'

export const wolf: BossDef = {
  id: 'wolf',
  name: '吞月魔狼',
  kind: 'boss',
  intro: '月亮已經咬掉一口，嫌不夠鹹。',
  hp: 10400,
  cd: 5600,
  coins: 122,
  aggro: {decay: 0.02},
  moves: {
    pounce: {name: '撲咬', target: {type: 'aggro'}, effects: [{type: 'garbage', rows: 2}], windup: 1700},
    rend: {name: '連撕', target: {type: 'aggro'}, effects: [{type: 'garbage', rows: 1}], windup: 1100, cd: 0.3},
    howl: {name: '嗥月', target: {type: 'all'}, effects: [{type: 'blind', ms: 4000}, {type: 'aggroReset'}], windup: 2200, cd: 0.8},
    // 進階招式
    hunt: {name: '獵性大發', tier: 1, target: {type: 'self'}, effects: [{type: 'frenzy', ms: 12_000}], windup: 1600, cd: 0.6},
    shade: {name: '月影', tier: 1, target: {type: 'all'}, effects: [{type: 'haze', ms: 8000}, {type: 'garbage', rows: 1}], windup: 1900},
    devour: {name: '吞月', tier: 2, target: {type: 'all'}, effects: [{type: 'garbage', rows: 4}, {type: 'blind', ms: 4000}], windup: 9000, cd: 1.6, breakable: 3},
    pack: {name: '呼喚狼群', tier: 3, target: {type: 'random', count: 2, perPlayer: 0.67}, effects: [{type: 'garbage', rows: 2}, {type: 'lock', ms: 5000}], windup: 2200},
    // 困難與惡夢專屬
    prey: {name: '獵殺時刻', tier: 4, target: {type: 'aggro'}, effects: [{type: 'garbage', rows: 4}, {type: 'weight', ms: 9000}], windup: 2400, cd: 1.1},
    bloodmoon: {name: '血月狂嚎', tier: 5, target: {type: 'all'}, effects: [{type: 'garbage', rows: 2}, {type: 'blind', ms: 6000}, {type: 'frenzy', ms: 12_000}], windup: 2600, cd: 1}
  },
  phases: [
    {at: 1, pattern: {type: 'sequence', moves: ['pounce', 'rend', 'pounce', 'howl']}},
    {at: 0.45, name: '月全蝕', pattern: {type: 'sequence', moves: ['pounce', 'rend', 'rend', 'howl']}, cd: 0.9, enter: 'howl'}
  ]
}
