import Phaser from 'phaser'
import {VIEW} from './config/app'
import {Engine, type Action} from './core/engine'
import {newSeed} from './core/rng'
import {bindInput} from './game/input'
import {settings} from './game/settings'
import {BattleScene, type BattleModel} from './render/battleScene'
import {h, modalOpen, ui} from './ui/dom'
import {openSettings} from './ui/settingsPanel'
import './ui/style.css'

const model: BattleModel = {
  engine: new Engine(newSeed(), settings.handling),
  update(dt) {
    if (!modalOpen()) this.engine?.update(dt)
  }
}

const ENGINE_KEYS = new Set<string>(['left', 'right', 'soft', 'hard', 'cw', 'ccw', 'flip', 'hold'])
bindInput(
  {
    press: a => ENGINE_KEYS.has(a) && model.engine?.press(a as Action),
    release: a => ENGINE_KEYS.has(a) && model.engine?.release(a as Action),
    releaseAll: () => model.engine?.releaseAll()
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

const applyHandling = () => model.engine && (model.engine.handling = settings.handling)
ui().append(
  h('div', {className: 'corner'},
    h('button', {textContent: '重新開始', onclick: () => (model.engine = new Engine(newSeed(), settings.handling))}),
    h('button', {textContent: '設定', onclick: () => openSettings(applyHandling)}))
)
