import Phaser from 'phaser'
import {VIEW} from './config/app'
import {BackdropScene, BattleScene} from './render/battleScene'
import {App} from './ui/app'
import './ui/style.css'

const app = new App()
const game = new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game',
  width: VIEW.w,
  height: VIEW.h,
  backgroundColor: '#0b0a18',
  scale: {mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH},
  scene: [new BackdropScene(), new BattleScene(app)]
})
game.events.on(Phaser.Core.Events.READY, () => game.scene.start('battle'))
game.events.on(Phaser.Core.Events.STEP, () => app.step())
if (import.meta.env.DEV) Object.assign(window, {app, game})
