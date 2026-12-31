import type {MoveDef} from './types'

export type OmenId = 'mist' | 'cavein' | 'siege' | 'oath' | 'vines' | 'meteor' | 'finale'

/** 各章的異象：這一章的每隻敵人都多會這一招，讓同一隻敵人在不同章節打起來不一樣。 */
export const OMENS: Record<OmenId, MoveDef> = {
  mist: {name: '血月之霧', tier: 1, omen: true, target: {type: 'all'}, effects: [{type: 'haze', ms: 9000}], windup: 2200, cd: 0.6},
  cavein: {name: '陵頂崩落', tier: 1, omen: true, target: {type: 'all'}, effects: [{type: 'rocks', count: 4}], windup: 2400, cd: 0.8},
  siege: {name: '圍城重壓', tier: 1, omen: true, target: {type: 'all'}, effects: [{type: 'weight', ms: 9000}], windup: 2400, cd: 0.7},
  oath: {name: '先王的詛咒', tier: 1, omen: true, target: {type: 'all'}, effects: [{type: 'curse', lines: 4, ms: 18_000, rows: 3}], windup: 2600, cd: 0.9},
  vines: {name: '藤蔓纏手', tier: 1, omen: true, target: {type: 'all'}, effects: [{type: 'jam', pieces: 3}], windup: 2400, cd: 0.8},
  meteor: {name: '星屑墜落', tier: 1, omen: true, target: {type: 'all'}, effects: [{type: 'rocks', count: 3}, {type: 'haze', ms: 7000}], windup: 2400, cd: 0.9},
  finale: {name: '終幕的架式', tier: 1, omen: true, target: {type: 'self'}, effects: [{type: 'stance', want: 'combo', ms: 12_000}], windup: 2000, cd: 0.6}
}
