import Phaser from 'phaser'
import {VIEW} from './config/app'
import {Battle, createBattle} from './core/battle'
import type {Action} from './core/engine'
import {newSeed} from './core/rng'
import {BOSSES} from './data/bosses'
import {BattleClient} from './game/battleClient'
import {bindInput} from './game/input'
import {BattleScene, type BattleModel} from './render/battleScene'
import {h, modalOpen, ui} from './ui/dom'
import {openSettings} from './ui/settingsPanel'
import './ui/style.css'

let battle: Battle
let round = 0
const client = new BattleClient(1, ev => battle.receive(1, ev))
const start = () => {
  battle = new Battle(createBattle(`solo-${round}`, newSeed(), {boss: BOSSES[round++ % BOSSES.length].id}, [{id: 1, name: '遠征者'}]))
  client.sync(battle.s)
}
start()

const model: BattleModel = {
  client,
  place: '試煉場',
  update(dt) {
    if (modalOpen()) return
    battle.tick(dt)
    client.sync(battle.s)
    client.update(dt)
  }
}

const ENGINE_KEYS = new Set<string>(['left', 'right', 'soft', 'hard', 'cw', 'ccw', 'flip', 'hold'])
bindInput(
  {
    press: a => client.canPlay && ENGINE_KEYS.has(a) && client.engine?.press(a as Action),
    release: a => ENGINE_KEYS.has(a) && client.engine?.release(a as Action),
    releaseAll: () => client.engine?.releaseAll()
  },
  () => !modalOpen()
)

new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game',
  width: VIEW.w,
  height: VIEW.h,
  backgroundColor: '#0b0a18',
  scale: {mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH},
  scene: new BattleScene(model)
})

ui().append(
  h('div', {className: 'corner'},
    h('button', {textContent: '換一隻', onclick: start}),
    h('button', {textContent: '設定', onclick: () => openSettings()}))
)
if (import.meta.env.DEV) Object.assign(window, {dev: {client, get battle() { return battle }}})
