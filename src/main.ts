import Phaser from 'phaser'
import {VIEW} from './config/app'
import {BattleScene} from './render/battleScene'
import {PracticeScene} from './render/practiceScene'
import {RES} from './render/textures'
import {App} from './ui/app'
import {installSkin} from './ui/skin'
import './ui/style.css'

installSkin()
const app = new App()
const game = new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game',
  width: Math.round(VIEW.w * RES),
  height: Math.round(VIEW.h * RES),
  transparent: true,
  scale: {mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH},
  scene: [new BattleScene(app), new PracticeScene(app)]
})
game.events.on(Phaser.Core.Events.STEP, () => app.step())
if (import.meta.env.DEV) Object.assign(window, {app, game})
