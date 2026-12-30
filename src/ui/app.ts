import type {Action} from '../core/engine'
import {placeOf} from '../core/modes'
import {bindInput} from '../game/input'
import {Room, type RoomEvents} from '../game/room'
import type {KeyAction} from '../game/settings'
import {startTicker} from '../game/ticker'
import {cleanRoomId, createRoomId} from '../net/roomCode'
import {CLOSE_TEXT} from '../net/session'
import {connectTrystero} from '../net/trysteroTransport'
import type {BattleModel} from '../render/battleScene'
import {h, modalOpen, ui} from './dom'
import {lobbyScreen, resultScreen, titleScreen, waitScreen} from './screens'
import {openSettings} from './settingsPanel'

const ENGINE_KEYS = new Set<string>(['left', 'right', 'soft', 'hard', 'cw', 'ccw', 'flip', 'hold'])

/** 把房間、輸入、DOM 畫面與 Phaser 場景接在一起 */
export class App implements BattleModel {
  room: Room | null = null
  place = ''
  private name = ''
  private last = performance.now()
  private shell = h('div', {id: 'screen'})
  private corner = h('div', {className: 'corner'})
  private shown = ''

  constructor() {
    ui().append(this.shell, this.corner)
    bindInput({press: a => this.press(a), release: a => this.release(a), releaseAll: () => this.room?.client.engine?.releaseAll()},
      () => !modalOpen() && this.room?.state.phase === 'battle')
    // 分頁在背景時畫面不會更新，改由 Worker 接手推進
    startTicker(50, () => performance.now() - this.last > 100 && this.step())
    addEventListener('pagehide', () => this.room?.leave())
    this.render()
  }

  /** 前景由畫面每幀呼叫 */
  step() {
    const now = performance.now()
    const dt = Math.min(now - this.last, 2000)
    this.last = now
    // 單人開著設定時暫停
    if (this.room?.solo && modalOpen()) return
    this.room?.update(dt)
  }

  pickAid(id: number) {
    if (this.room) this.room.client.want = id
  }

  private press(a: KeyAction) {
    const c = this.room?.client
    if (c?.canPlay && ENGINE_KEYS.has(a)) c.engine!.press(a as Action)
    else if (a === 'skill') c?.useSkill()
    else if (a === 'target') c?.cycleAid()
  }
  private release(a: KeyAction) {
    if (ENGINE_KEYS.has(a)) this.room?.client.engine?.release(a as Action)
  }

  private events(): RoomEvents {
    return {
      onChange: () => this.render(),
      onClosed: why => {
        this.room = null
        this.render()
        if (CLOSE_TEXT[why]) this.toast(CLOSE_TEXT[why])
      }
    }
  }

  private enter(make: () => Room) {
    this.room = make()
    this.render()
  }

  toast(text: string) {
    const t = h('div', {className: 'toast', textContent: text})
    t.setAttribute('role', 'status')
    ui().append(t)
    setTimeout(() => t.remove(), 6000)
  }

  private leave = () => {
    const r = this.room
    this.room = null
    r?.leave()
    this.render()
  }

  private render() {
    const r = this.room
    const phase = !r ? 'title' : !r.ready ? 'wait' : r.state.phase
    // 內容沒變就不重畫，避免按鈕失去焦點
    const sign = r ? JSON.stringify([phase, r.me, r.isHost, r.state]) : phase
    if (sign === this.shown) return
    this.shown = sign
    this.place = r ? placeOf(r.state.choice, r.state.run.floor) : ''
    this.shell.replaceChildren(
      ...(!r
        ? [titleScreen({
            solo: n => this.enter(() => Room.solo(n || '遠征者', this.events())),
            create: (n, password) => this.enter(() => Room.online(true, {roomId: createRoomId(), password}, (this.name = n), connectTrystero, this.events())),
            join: (n, roomId, password) => this.enter(() => Room.online(false, {roomId, password}, (this.name = n), connectTrystero, this.events())),
            settings: () => openSettings()
          }, this.name, cleanRoomId(location.hash))]
        : !r.ready ? [waitScreen(this.leave)]
        : phase === 'lobby' ? [lobbyScreen(r, this.leave)]
        : phase === 'result' && r.client.state ? [resultScreen(r)]
        : []))
    this.corner.replaceChildren(...(phase === 'battle'
      ? [h('button', {textContent: '離開', onclick: this.leave}), h('button', {textContent: '設定', onclick: () => openSettings()})]
      : []))
  }
}
