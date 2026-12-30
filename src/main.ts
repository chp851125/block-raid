import Phaser from 'phaser'
import {TITLE, VIEW} from './config/app'
import './ui/style.css'

new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game',
  width: VIEW.w,
  height: VIEW.h,
  backgroundColor: '#0b0a18',
  scale: {mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH},
  scene: {
    create(this: Phaser.Scene) {
      this.add.text(VIEW.w / 2, VIEW.h / 2, TITLE, {fontSize: '64px', color: '#f1e2c4'}).setOrigin(0.5)
    }
  }
})
