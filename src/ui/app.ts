import {sound} from '../audio/sound'
import type {Action} from '../core/engine'
import {LessonRun, SlotDrill} from '../core/course'
import {placeOf} from '../core/modes'
import {freeOptions, FreePractice, type Training} from '../core/practice'
import {newSeed} from '../core/rng'
import {RouteDrill} from '../core/routeDrill'
import {recordRun, SpeedRun, type SpeedPlan} from '../core/speed'
import {bindInput} from '../game/input'
import {Room, type RoomEvents} from '../game/room'
import {newProfile, SAVE_KEY, SaveFile, type Profile, type SaveData} from '../game/save'
import {settings, type KeyAction} from '../game/settings'
import {startTicker} from '../game/ticker'
import {cleanRoomId, createRoomId} from '../net/roomCode'
import {CLOSE_TEXT} from '../net/session'
import {connectTrystero} from '../net/trysteroTransport'
import type {BattleModel} from '../render/battleScene'
import type {PracticeModel} from '../render/practiceScene'
import {confirmBox, h, keepScroll, modalOpen, pressHotkey, ui} from './dom'
import {drillPanel, freePanel, lessonEnd, lessonPanel, practiceMenu, routePanel, type CourseActions, type PracticePanel} from './practicePanel'
import {featsToast, openFeats} from './featsPanel'
import {resultScreen} from './resultScreen'
import {EXIT_TEXT, exitNotes, exitOf, leaveNotes, lobbyScreen, pauseScreen, restartNotes, titleScreen, waitScreen} from './screens'
import {askRecord, openRecord} from './recordPanel'
import {openSettings} from './settingsPanel'
import {newSoloPick, type SoloMenu, type SoloPick} from './soloPicker'
import {speedEnd, speedPanel} from './speedPanel'
import {volumeControl} from './volume'
import {openShop, refreshShop} from './shopPanel'

const ENGINE_KEYS = new Set<string>(['left', 'right', 'soft', 'hard', 'cw', 'ccw', 'flip', 'hold'])

/** 練習或挑戰結束後多久跳出結算 */
const FINISH_MS = 1100

/** 有些瀏覽器設定連讀取都會丟出例外 */
function storage() {
  try {
    return localStorage
  } catch {
    return null
  }
}

/** 把房間、輸入、DOM 畫面與 Phaser 場景接在一起 */
export class App implements BattleModel, PracticeModel {
  room: Room | null = null
  /** 練習或速度挑戰中；單人房還在後面，結束後回到選關 */
  training: Training | null = null
  private panel: PracticePanel | null = null
  private free = freeOptions()
  private burst = {...freeOptions(), spots: true}
  /** 做完的 T 轉課，只記在這次開啟的網頁 */
  private learned = new Set<number>()
  /** 速度挑戰與練習頁籤選了什麼，只記在這次開啟的網頁 */
  private pick: SoloPick = newSoloPick()
  place = ''
  private name = ''
  private last = performance.now()
  private shell = h('div', {id: 'screen'})
  private corner = h('div', {className: 'corner'})
  /** 進房之後右上角的設定；標題畫面本來就有，練習的說明欄也有 */
  private gear = h('button', {textContent: '設定', hidden: true, onclick: () => void openSettings(this.save)})
  private shown = ''
  private file = new SaveFile(storage())
  /** 單人的個人資料；紀錄關閉時只留在記憶體 */
  private profile: Profile = newProfile()
  private recording = false
  private asked = false
  /** 已經用哪個座位代號報到過外觀 */
  private brought = 0
  private fighting = false

  constructor() {
    const saved = this.file.load()
    if (saved) this.restore(saved, true)
    ui().append(this.shell, this.corner, volumeControl(this.save, this.gear))
    bindInput({press: a => this.press(a), release: a => this.release(a), releaseAll: () => (this.training ?? this.room?.client)?.engine?.releaseAll()},
      () => !modalOpen() && (!!this.training || this.room?.state.phase === 'battle' && !this.room.paused))
    // 開著視窗時 Esc 是關視窗，不是暫停
    addEventListener('keydown', e => !pressHotkey(e) && e.code === 'Escape' && !e.repeat && !modalOpen() && (this.training ? practiceMenu(this.practiceOn) : this.togglePause()))
    // 分頁在背景時畫面不會更新，改由 Worker 接手推進
    for (const e of ['pointerdown', 'keydown']) addEventListener(e, () => sound.unlock(), true)
    startTicker(50, () => performance.now() - this.last > 100 && this.step())
    // 關分頁或重新整理前也問一次（文字由瀏覽器決定）
    addEventListener('beforeunload', e => this.room && (!this.room.solo || this.room.state.phase === 'battle') && e.preventDefault())
    addEventListener('pagehide', () => this.leaveRoom())
    // 別的分頁改了存檔：關閉紀錄要一起關，新進度也不能被這裡的舊資料蓋掉
    addEventListener('storage', e => {
      if (e.key !== null && e.key !== SAVE_KEY) return
      const d = this.file.load()
      if (!d) this.recording = false
      else if (!this.room) this.restore(d, true)
      this.shown = ''
      this.render()
    })
    addEventListener('pageshow', e => e.persisted && this.render())
    this.render()
  }

  /** 前景由畫面每幀呼叫 */
  step() {
    const now = performance.now()
    const dt = Math.min(now - this.last, 2000)
    this.last = now
    if (this.training) {
      const run = this.training instanceof SpeedRun ? this.training : null
      sound.update(!run ? 'menu' : run.result === 'none' && !modalOpen() ? 'battle' : 'quiet', run ? Math.floor(run.level / 5) : 0)
      if (modalOpen()) return this.training.engine.releaseAll()
      this.training.engine.handling = settings.handling
      this.training.update(Math.min(dt, 100))
      return this.panel?.refresh()
    }
    const battling = this.room?.state.phase === 'battle'
    sound.update(!battling ? 'menu' : this.room!.paused ? 'quiet' : this.room!.client.state?.result === 'none' ? 'battle' : 'quiet', this.room?.client.state?.enemy.phase)
    // 單人開著設定時暫停
    if (this.room?.solo && modalOpen()) return
    this.room?.update(dt)
    // 開場與中途退出時，離開鈕的意思會變
    const fighting = !!this.room?.client.self
    if (fighting !== this.fighting) {
      this.fighting = fighting
      this.render()
    }
  }

  pickAid(id: number) {
    if (this.room) this.room.client.want = id
  }

  private restore(d: SaveData, recording: boolean) {
    this.profile = d.profile
    Object.assign(settings, d.settings)
    this.recording = recording
  }

  /** 多人房裡絕不寫入 */
  private save = () => {
    const r = this.room
    if (r && !r.solo) return
    if (r) this.profile = {char: r.state.members[0].char, purse: r.state.members[0].purse, progress: r.state.progress, feats: r.state.feats!, speed: this.profile.speed}
    if (this.recording && !this.file.write(this.data())) {
      this.recording = false
      this.toast('瀏覽器不允許存檔，這次不會留下紀錄')
    }
  }
  private data = (): SaveData => structuredClone({profile: this.profile, settings})

  private soloStart = () => {
    const go = () => this.enter(() => Room.solo('遠征者', this.events(), this.profile))
    if (this.recording || this.asked) return go()
    askRecord(on => {
      this.asked = true
      this.recording = on
      go()
    })
  }

  private record = () => openRecord({
    on: this.recording,
    data: this.data,
    toggle: on => {
      this.recording = on
      if (on) this.save()
      else this.file.erase()
      this.shown = ''
      this.render()
    },
    load: d => {
      this.restore(d, this.recording)
      this.enter(() => Room.solo('遠征者', this.events(), this.profile))
    }
  })

  private leaveRoom() {
    if (!this.room) return
    this.room.leave()
    this.save()
    this.room = null
  }

  /* ---------- 練習（只有單人房有） ---------- */

  get look() {
    return this.room?.state.members.find(m => m.id === this.room!.me)?.purse.look ?? null
  }

  private practiceOn: CourseActions = {
    settings: () => void openSettings(this.save),
    leave: () => {
      this.training = this.panel = null
      this.render()
    },
    lesson: (i, hints) => {
      const t = new LessonRun(i)
      t.hints = hints
      this.pick.study = {kind: 'lesson', index: i}
      t.onDone = () => {
        this.learned.add(i)
        this.finish(t, () => lessonEnd(t, this.practiceOn))
      }
      this.train(t, lessonPanel(t, this.practiceOn))
    },
    drill: (live, burst = false) => {
      this.pick.study = {kind: 'drill', live, burst}
      const t = new SlotDrill(newSeed(), live, burst)
      this.train(t, drillPanel(t, this.practiceOn))
    },
    route: live => {
      const t = new RouteDrill(newSeed(), live)
      this.train(t, routePanel(t, this.practiceOn))
    }
  }

  private get solo(): SoloMenu {
    return {
      pick: this.pick,
      best: this.profile.speed,
      learned: this.learned,
      choose: p => {
        Object.assign(this.pick, p)
        this.render()
      },
      start: () => this.startSolo()
    }
  }

  private startSolo() {
    const {tab, speed, study} = this.pick
    if (tab === 'speed') this.race(speed)
    else if (study.kind === 'lesson') this.practiceOn.lesson(study.index, true)
    else if (study.kind === 'route') this.practiceOn.route(study.live)
    else if (study.kind === 'drill') this.practiceOn.drill(study.live, study.burst)
    else if (study.kind === 'burst') {
      const t = new FreePractice(newSeed(), this.burst)
      this.train(t, freePanel(t, this.practiceOn, true))
    }
    else {
      const t = new FreePractice(newSeed(), this.free)
      this.train(t, freePanel(t, this.practiceOn))
    }
  }

  private race(plan: SpeedPlan) {
    const t = new SpeedRun(newSeed(), plan)
    t.onEnd = () => {
      const fresh = recordRun(this.profile.speed, t)
      const feats = this.room?.raced(this.profile.speed) ?? []
      sound.end(t.result === 'won')
      this.save()
      this.finish(t, () => speedEnd(t, fresh, feats, {...this.practiceOn, race: (id, difficulty) => {
        this.pick.difficulty = difficulty
        this.race((this.pick.speed = {kind: 'escape', id, difficulty}))
      }}))
    }
    this.train(t, speedPanel(t, this.profile.speed, this.practiceOn))
  }

  /** 先讓盤面上的大字亮一下，再跳出中央的結算 */
  private finish(t: Training, show: () => void) {
    setTimeout(() => this.training === t && show(), FINISH_MS)
  }

  private train(t: Training, panel: PracticePanel) {
    this.training = t
    this.panel = panel
    this.render()
  }

  private press(a: KeyAction) {
    if (this.training) return void (ENGINE_KEYS.has(a) && this.training.press(a as Action))
    const c = this.room?.client
    if (this.room?.paused) return
    if (c?.canPlay && ENGINE_KEYS.has(a)) c.engine!.press(a as Action)
    else if (a === 'skill') c?.useSkill()
    else if (a === 'item1' || a === 'item2') c?.useItem(a === 'item1' ? 0 : 1)
    else if (a === 'target') c?.cycleAid()
  }
  private release(a: KeyAction) {
    if (ENGINE_KEYS.has(a) && this.training) this.training.release(a as Action)
    else if (ENGINE_KEYS.has(a)) this.room?.client.engine?.release(a as Action)
  }

  private events(): RoomEvents {
    return {
      onChange: () => this.render(),
      onFeats: ids => this.toast(featsToast(ids)),
      onClosed: why => {
        this.closeAsk()
        this.room = null
        this.render()
        if (CLOSE_TEXT[why]) this.toast(CLOSE_TEXT[why])
      }
    }
  }

  private enter(make: () => Room) {
    this.brought = 0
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
    this.leaveRoom()
    this.render()
  }

  /** 單人自己決定，多人只有房主能暫停 */
  private togglePause = () => {
    const r = this.room
    if (r?.state.phase !== 'battle') return
    if (r.isHost) r.act({a: 'pause', on: !r.paused})
    else this.toast('只有房主可以暫停')
  }

  private closeAsk = () => {}
  private askLeave = () => {
    const r = this.room
    if (!r) return
    this.closeAsk = confirmBox(r.solo ? '要離開遠征嗎？' : '要離開房間嗎？', leaveNotes(r, this.recording), '確定離開', this.leave)
  }

  /** 戰鬥中先回選關，不會連房間一起離開 */
  private askExit = () => {
    const r = this.room
    if (!r) return
    const exit = exitOf(r)
    if (exit === 'room') return this.askLeave()
    this.closeAsk = confirmBox(`要${EXIT_TEXT[exit]}嗎？`, exitNotes(r, exit), `確定${EXIT_TEXT[exit]}`, () => {
      // 問的時候剛好分出勝負，就照常進結算
      if (this.room !== r || r.state.phase !== 'battle' || r.client.state?.result !== 'none') return
      r.act({a: exit})
    })
  }

  private askRestart = () => {
    const r = this.room
    if (!r?.isHost) return
    this.closeAsk = confirmBox('要重新開始嗎？', restartNotes(r), '確定重新開始', () => this.room === r && r.act({a: 'restart'}))
  }

  private shop = () => openShop(() => this.room)

  private render() {
    const r = this.room
    if (this.training) {
      this.shown = ''
      this.gear.hidden = true
      if (this.panel!.root.isConnected) return
      this.shell.replaceChildren(this.panel!.root)
      this.corner.replaceChildren()
      return
    }
    if (r?.solo) this.save()
    else if (r?.ready && r.me && this.brought !== r.me) {
      this.brought = r.me
      const {char, purse} = this.profile
      r.act({a: 'bring', owned: purse.owned, look: purse.look, char})
    }
    const phase = !r ? 'title' : !r.ready ? 'wait' : r.state.phase
    this.gear.hidden = !r?.ready
    // 內容沒變就不重畫，避免按鈕失去焦點
    const sign = r ? JSON.stringify([phase, r.me, r.isHost, !!r.client.self, r.state, this.pick, this.profile.speed, [...this.learned]]) : phase
    if (sign === this.shown) return
    this.shown = sign
    this.place = r ? placeOf(r.state.choice, r.state.run.floor) : ''
    refreshShop()
    keepScroll(this.shell, () => this.shell.replaceChildren(
      ...(!r
        ? [titleScreen({
            solo: this.soloStart,
            create: (n, password) => this.enter(() => Room.online(true, {roomId: createRoomId(), password}, (this.name = n), connectTrystero, this.events())),
            join: (n, roomId, password) => this.enter(() => Room.online(false, {roomId, password}, (this.name = n), connectTrystero, this.events())),
            settings: () => openSettings(this.save)
          }, this.name, cleanRoomId(location.hash))]
        : !r.ready ? [waitScreen(this.leave)]
        : phase === 'lobby' ? [lobbyScreen(r, {leave: this.askLeave, shop: this.shop, solo: this.solo, feats: () => openFeats(r, this.profile.speed, this.recording), record: this.record, recording: this.recording})]
        : phase === 'result' && r.client.state ? [resultScreen(r, this.shop)]
        : r.paused ? [pauseScreen(r, {resume: this.togglePause, restart: this.askRestart, settings: () => openSettings(this.save), leave: this.askExit})]
        : [])))
    this.corner.replaceChildren(...(phase === 'battle'
      ? [r!.isHost && h('button', {textContent: r!.paused ? '繼續' : '暫停', title: 'Esc', onclick: this.togglePause}), h('button', {textContent: EXIT_TEXT[exitOf(r!)], onclick: this.askExit})].filter(b => !!b)
      : []))
  }
}
