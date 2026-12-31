import Phaser from 'phaser'
import {sound} from '../audio/sound'
import {Battle, type Notice} from '../core/battle'
import {twistGhost, twistLevel} from '../core/twists'
import {WEAKNESS} from '../core/stance'
import {characterOf} from '../data/characters'
import {bossOf} from '../data/bosses'
import {itemOf} from '../data/items'
import {layoutTag} from '../data/layouts'
import {FLEE_LINE} from '../config/balance'
import type {Flee} from '../data/stages'
import {twistOf} from '../data/twists'
import type {BattleClient} from '../game/battleClient'
import type {Room} from '../game/room'
import {keyHint, keyName, settings} from '../game/settings'
import {BoardView} from './boardView'
import {BossView} from './bossView'
import {drawHazard, fillView} from './hazard'
import {frame, label, PieceIcon} from './hud'
import {perfectStrike} from './perfectStrike'
import {praise} from './praise'
import {heroKey, paintCells, RES} from './textures'
import {COLOR} from './theme'
import {TeamView} from './teamView'
import {TopBar} from './topBar'

/** 畫面要顯示的東西；場景只讀不改。 */
export interface BattleModel {
  room: Room | null
  /** 關卡或樓層名稱 */
  place: string
  /** 點隊友卡：選為支援對象 */
  pickAid(id: number): void
}

export class BattleScene extends Phaser.Scene {
  /** 逃離關的背景 */
  private danger!: Phaser.GameObjects.Graphics
  private board!: BoardView
  private hold!: PieceIcon
  private next!: PieceIcon
  private top!: TopBar
  private team!: TeamView
  private watching!: Phaser.GameObjects.Text
  private boss: BossView | null = null
  private battleId = ''
  private foe = ''
  private rules!: Phaser.GameObjects.Text
  private ended = ''
  private garbage!: Phaser.GameObjects.Text
  private combo!: Phaser.GameObjects.Text
  private intro!: Phaser.GameObjects.Text
  private banner!: Phaser.GameObjects.Text
  private curtain!: Phaser.GameObjects.Container
  private holdKey!: Phaser.GameObjects.Text
  private lockMark!: Phaser.GameObjects.Text
  private alert!: Phaser.GameObjects.Text
  private hated!: Phaser.GameObjects.Text
  private meter!: Phaser.GameObjects.Graphics
  /** BOSS 身上的結界、反刺、狂亂 */
  private powers!: Phaser.GameObjects.Text
  private hero!: Phaser.GameObjects.Image
  private skillName!: Phaser.GameObjects.Text
  private skillKey!: Phaser.GameObjects.Text
  private skins = new Map<number, number>()
  private items: {name: Phaser.GameObjects.Text; key: Phaser.GameObjects.Text}[] = []
  private effects!: Phaser.GameObjects.Text
  /** 自己身上的干擾與詛咒 */
  private ills!: Phaser.GameObjects.Text

  constructor(private model: BattleModel) {
    super('battle')
  }

  create() {
    // 座標一律用邏輯尺寸，由鏡頭放大到實際像素
    this.cameras.main.setOrigin(0).setZoom(RES)
    paintCells(this)
    this.danger = this.add.graphics()
    this.team = new TeamView(this)
    this.top = new TopBar(this)
    this.board = new BoardView(this, 560, 104)
    this.meter = this.add.graphics()
    const side = (y: number, h: number, title: string) => {
      frame(this, 420, y, 118, h)
      label(this, 479, y + 22, title, 17, COLOR.sub, 0.5)
    }
    side(104, 120, '暫存')
    this.hold = new PieceIcon(this, 479, 170)
    this.holdKey = label(this, 479, 210, '', 15, COLOR.bright, 0.5)
    this.lockMark = label(this, 479, 170, '鎖住', 24, '#ff8a6a', 0.5).setStroke('#000000', 6).setVisible(false)
    side(236, 134, '')
    this.hero = this.add.image(479, 344, heroKey(this, 'sweeper')).setOrigin(0.5, 1).setDisplaySize(76, 88)
    this.skillName = label(this, 479, 354, '', 17, COLOR.text, 0.5)
    this.skillKey = label(this, 432, 276, '', 16, COLOR.bright).setStroke('#000000', 5)
    this.effects = label(this, 479, 594, '', 15, '#7fd0ff', 0.5).setOrigin(0.5, 0).setAlign('center').setStroke('#0b0a18', 5)
    this.items = [0, 1].map(i => {
      frame(this, 420, 710 + i * 70, 118, 62)
      return {name: label(this, 479, 750 + i * 70, '', 17, COLOR.text, 0.5), key: label(this, 430, 727 + i * 70, '', 14, COLOR.bright)}
    })
    side(382, 92, '連擊')
    this.combo = label(this, 479, 440, '', 32, '#ffb060', 0.5)
    side(490, 92, '待收垃圾')
    this.garbage = label(this, 479, 548, '', 28, COLOR.text, 0.5)
    frame(this, 952, 104, 112, 120)
    label(this, 1008, 126, '下一塊', 17, COLOR.sub, 0.5)
    this.next = new PieceIcon(this, 1008, 176)
    this.rules = label(this, 1008, 240, '', 17, '#ffb060', 0.5).setOrigin(0.5, 0).setAlign('center').setStroke('#0b0a18', 5).setLineSpacing(4)
    this.ills = label(this, 1008, 372, '', 18, '#d9a0ff', 0.5).setOrigin(0.5, 0).setAlign('center').setStroke('#0b0a18', 6).setLineSpacing(5)
    this.curtain = this.add.container(0, 0, [
      this.add.rectangle(958, 140, 100, 78, 0x000000, 0.96).setOrigin(0),
      label(this, 1008, 179, '熄燈', 24, '#ff8a6a', 0.5)
    ])
    this.input.on('pointerdown', (p: Phaser.Input.Pointer) => {
      const hit = this.team.areas.find(a => p.worldX >= a.x && p.worldX <= a.x + a.w && p.worldY >= a.y && p.worldY <= a.y + a.h)
      if (hit) this.model.pickAid(hit.id)
    })
    this.watching = label(this, 745, 470, '觀戰中，下一場參戰', 30, COLOR.sub, 0.5)
    this.hated = label(this, 745, 868, 'BOSS 正盯著你', 19, '#ff6a50', 0.5).setStroke('#1a0a12', 6)
    this.powers = label(this, 1322, 122, '', 24, '#9fe0ff', 0.5).setOrigin(0.5, 0).setStroke('#0b0a18', 8).setAlign('center').setLineSpacing(4)
    this.alert = label(this, 745, 300, '', 28, '#ffb0a0', 0.5).setStroke('#1a0a12', 8).setAlign('center').setDepth(5)
    this.intro = label(this, 745, 455, '', 22, COLOR.text, 0.5).setOrigin(0.5, 0).setStroke('#1a0a12', 8).setAlign('center').setWordWrapWidth(350, true).setLineSpacing(8).setDepth(5)
    this.banner = label(this, 745, 400, '', 72, COLOR.bright, 0.5).setStroke('#1a0a12', 12).setDepth(5)
  }

  update() {
    const {room} = this.model
    const s = room?.client.state
    const on = !!room && !!s && room.state.phase === 'battle'
    this.scene.setVisible(on)
    if (!on) return
    const {client} = room
    if (s.id !== this.battleId) {
      this.battleId = s.id
      this.foe = ''
      const look = room.state.members.find(m => m.id === client.me)?.purse.look
      paintCells(this, look?.cell)
      this.board.dress(look?.frame ?? 'plain', look?.clear ?? 'spark')
      this.skins = new Map(room.state.members.map(m => [m.id, m.purse.look.skins[m.char] ?? 0]))
    }
    // 新的一場，或連戰換下一隻登場
    if (s.enemy.boss !== this.foe) {
      this.foe = s.enemy.boss
      this.boss?.destroy()
      this.boss = new BossView(this, 1322, 541, s.enemy.boss)
      this.top.reset()
      if (s.enemy.phase) this.boss.enrage(s.enemy.phase)
    }
    this.drawFlee(s.flee, client.now)
    this.rules.setText([s.flee && '限時逃離', ...s.twists.map(t => (t === 'rush' && client.self ? `加速 LEVEL ${twistLevel(client.self.stats.lines)}` : twistOf(t).name)), s.queue.length > 0 && `還有 ${s.queue.length} 隻`].filter(Boolean).join('\n'))
    const b = new Battle(s)
    this.top.draw(b, client.now, this.model.place)
    for (const n of client.notices.splice(0)) this.show(n)
    this.team.draw(b, client.now, client.me, room.grids, client.aid, this.skins)
    this.watching.setVisible(!client.engine)
    this.drawSelf(client)
    this.drawSkill(client)
    this.drawIlls(client)
    this.drawWarning(b, client)
    this.drawPowers(b, client.now)
    this.drawBanner(client)
    this.drawAlert(b, client)
    if (s.result !== 'none' && this.ended !== s.id) {
      this.ended = s.id
      sound.end(s.result === 'won')
    }
    if (s.result === 'won' && !s.flee) this.boss?.die()
  }

  private drawFlee(flee: Flee | null, now: number) {
    fillView(this.danger.clear())
    if (flee) drawHazard(this.danger, flee.hazard, Math.min(1, Math.max(0, now) / flee.ms), this.time.now)
  }

  private drawSelf(client: BattleClient) {
    const e = client.engine
    if (!e) {
      // 觀戰或中途退出：不留下自己的舊盤面
      this.board.clear()
      this.meter.clear()
      for (const p of [this.hold, this.next]) p.show(null)
      for (const t of [this.lockMark, this.curtain]) t.setVisible(false)
      for (const t of [this.combo, this.garbage]) t.setText('—')
      return
    }
    for (const fx of e.fx.splice(0)) {
      this.board.play(fx)
      if (fx.t === 'clear') praise(this, fx.result, fx.combo)
      sound.fx(fx)
      if (fx.t === 'rise' && settings.shake) this.cameras.main.shake(140, 0.0018 * fx.rows * settings.shake)
    }
    this.board.draw(e, twistGhost(client.state!.twists) && !client.hazy)
    this.hold.show(e.hold, e.holdUsed || e.holdLocked)
    this.lockMark.setVisible(e.holdLocked)
    this.holdKey.setText(keyHint('hold'))
    this.next.show(e.preview[0])
    this.curtain.setVisible(client.blind)
    const combo = e.combo
    this.combo.setText(combo > 0 ? `× ${combo}` : '—')
    const n = e.pending.length
    this.garbage.setText(n ? `${n} 行` : '—').setColor(n > 4 ? '#ff6a50' : COLOR.text)
    // 盤面左緣的紅條：即將升上來幾行
    this.meter.clear().fillStyle(0xff5130).fillRect(552, 104 + this.board.h - Math.min(20, n) * 37, 6, Math.min(20, n) * 37)
    // 逃離關時間快到
    const {flee, result} = client.state!
    if (flee && result === 'none' && flee.ms - client.now < 15_000) this.meter.lineStyle(10, 0xff3040, settings.flash ? 0.45 + 0.4 * Math.sin(this.time.now / 130) : 0.6).strokeRect(546, 90, this.board.w + 28, this.board.h + 28)
    // 被點名時整個盤面亮紅框
    if (client.self?.mark) this.meter.lineStyle(6, 0xff3040, 0.55 + 0.45 * Math.sin(this.time.now / 120)).strokeRect(548, 94, this.board.w + 24, this.board.h + 22)
  }

  private drawSkill(client: BattleClient) {
    const f = client.self
    for (const o of [this.hero, this.skillName, this.skillKey, this.effects, this.ills, ...this.items.flatMap(i => [i.name, i.key])]) o.setVisible(!!f)
    if (!f) return
    this.hero.setTexture(heroKey(this, f.char, this.skins.get(f.id))).setDisplaySize(76, 88).setAlpha(f.skill ? 1 : 0.3)
    this.skillName.setText(f.skill ? characterOf(f.char).skill.name : '已用過').setColor(f.skill ? COLOR.text : COLOR.sub)
    this.skillKey.setText(f.skill ? keyName(settings.keys.skill[0] ?? '') : '')
    this.items.forEach(({name, key}, i) => {
      const item = itemOf(f.items[i] ?? '')
      name.setText(item?.name ?? '—').setColor(item ? COLOR.text : COLOR.sub)
      key.setText(!item ? '道具' : item.id === 'phoenix' ? '自動' : keyName(settings.keys[i ? 'item2' : 'item1'][0] ?? ''))
    })
    const s = client.state!
    const left = (until: number) => Math.ceil((until - client.now) / 1000)
    this.effects.setText([
      left(f.rageUntil) > 0 && `狂戰 ${left(f.rageUntil)} 秒`,
      f.boost > 0 && `怒火 剩 ${f.boost} 次`,
      left(f.calmUntil) > 0 && `鎮魂 ${left(f.calmUntil)} 秒`,
      left(f.veilUntil) > 0 && `遁影 ${left(f.veilUntil)} 秒`,
      ...s.shields.filter(t => left(t) > 0).map(t => `護盾 ${left(t)} 秒`),
      left(s.enemy.frozenUntil) > 0 && `凍結 ${left(s.enemy.frozenUntil)} 秒`
    ].filter(Boolean).join('\n'))
  }

  /** 「下一塊」下方：自己中了什麼、還剩多久 */
  private drawIlls(client: BattleClient) {
    const f = client.self
    if (!f || f.status !== 'alive') return void this.ills.setText('')
    const left = (until: number) => Math.ceil((until - client.now) / 1000)
    this.ills.setText([
      f.curse && `詛咒　${Math.max(0, left(f.curse.until))} 秒\n再消 ${f.curse.left} 行\n否則收 ${f.curse.rows} 行`,
      left(f.hazeUntil) > 0 && `迷霧　${left(f.hazeUntil)} 秒`,
      left(f.weightUntil) > 0 && `重壓　${left(f.weightUntil)} 秒`,
      left(f.lockUntil) > 0 && `鎖暫存　${left(f.lockUntil)} 秒`
    ].filter(Boolean).join('\n'))
  }

  private drawPowers(b: Battle, now: number) {
    const e = b.s.enemy
    const on = b.s.result === 'none'
    const left = (until: number) => Math.ceil((until - now) / 1000)
    const state = {ward: on && b.warded, thorns: on && left(e.thornsUntil) > 0, frenzy: on && left(e.frenzyUntil) > 0}
    this.boss?.empower(state)
    this.powers.setText([
      state.ward && `結界：再消 ${e.ward} 行打破（傷害大減，${Math.max(0, left(e.wardUntil))} 秒）`,
      state.thorns && `反刺：只消 1 行會長出垃圾（${left(e.thornsUntil)} 秒）`,
      on && b.stance && `架式：只怕${WEAKNESS[b.stance]}，其他傷害減半（${left(e.stance!.until)} 秒）`,
      state.frenzy && `狂亂：出手加快（${left(e.frenzyUntil)} 秒）`
    ].filter(Boolean).join('\n'))
    this.powers.setScale(Math.min(1, 500 / Math.max(1, this.powers.width)))
  }

  private drawBanner(client: BattleClient) {
    const s = client.state!
    const wait = Math.ceil(-client.now / 1000)
    // 有初始方塊時往上移，倒數就不會蓋住圖案
    const y = wait > 0 && s.layout ? 215 : 400
    this.banner.setY(y)
    this.intro.setY(y + 55).setText(wait > 0 ? [bossOf(s.enemy.boss).name, bossOf(s.enemy.boss).intro, ...(s.flee ? [`【限時逃離】${s.flee.ms / 1000} 秒內全隊消滿 ${new Battle(s).fleeLeft()!.total} 行，不用打倒敵人`] : []), ...s.twists.map(twistOf).map(t => `【${t.name}】${t.desc}`), ...(s.layout ? [`【${layoutTag(s.layout)}】`] : [])].join('\n') : '')
    this.banner.setText(s.result === 'won' ? (s.flee ? '逃出來了！' : '討伐成功') : s.result === 'lost' ? (s.flee && s.time >= s.flee.ms ? '來不及了' : '遠征失敗') : wait > 0 ? `${wait}` : client.now < 700 ? (s.flee ? '快跑！' : '開戰！') : '')
  }

  /** 盤面下方：被鎖定時預告這招會做什麼，平常提示仇恨 */
  private drawWarning(b: Battle, client: BattleClient) {
    const {s} = b
    const e = s.enemy
    const f = client.self
    const aimed = s.result === 'none' && f?.status === 'alive' && !!e.targets?.includes(client.me)
    const deadly = b.move.effects.some(x => x.type === 'mark')
    let text = ''
    // 點名倒數用同一個位置，優先顯示
    const charging = s.result === 'none' && e.breaks > 0 && !!e.targets
    const wait = (Math.max(0, e.timer - Math.max(0, client.now - s.time)) / 1000).toFixed(1)
    if (f?.mark) text = ''
    else if (charging) text = `再消 ${e.breaks} 行打斷「${b.move.name}」　${wait} 秒`
    else if (aimed) text = `▼ ${deadly ? '永久陣亡點名' : b.move.name}正瞄準你　${wait} 秒`
    else if (b.usesAggro && s.fighters.length > 1 && s.aggro.target === client.me) text = 'BOSS 正盯著你'
    this.hated.setText(text).setColor(charging && !f?.mark ? '#8ff0ff' : aimed ? (deadly ? '#ff3040' : '#ffc060') : '#ff6a50')
    if (aimed) this.meter.lineStyle(4, deadly ? 0xff3040 : 0xffa030, 0.4 + 0.4 * Math.sin(this.time.now / 90)).strokeRect(552, 98, this.board.w + 16, this.board.h + 14)
  }

  /** 倒地、點名等只和自己有關的提示 */
  private drawAlert(b: Battle, client: BattleClient) {
    const f = client.self
    let text = ''
    if (f && b.s.result === 'none') {
      const turn = b.s.rescue.queue.indexOf(f.id)
      if (f.status === 'dead') text = '永久陣亡\n本場無法復活，替隊友加油吧'
      else if (f.status === 'down') text = turn ? `你倒地了\n救援排隊第 ${turn + 1} 位` : `你倒地了\n隊友再消 ${b.need - b.s.rescue.progress} 行就能救你`
      else if (f.mark) text = `你被點名了！${Math.max(0, (f.mark.until - client.now) / 1000).toFixed(1)} 秒內再消 ${f.mark.left} 行`
      else if (f.guardUntil > client.now) text = '復活保護中'
    }
    this.alert.setText(text).setY(f?.mark ? 870 : 300)
  }

  private show(n: Notice) {
    sound.notice(n, this.model.room!.client.me)
    if (n.n === 'damage') {
      const {client} = this.model.room!
      // 逃離關打不傷敵人，只是拉開距離
      const {flee} = client.state!
      if (!flee && n.amount > n.bonus) this.boss?.hurt(n.amount - n.bonus)
      if (n.bonus) {
        const mine = n.who === client.me
        const {board, boss} = this
        perfectStrike(this, mine ? {x: board.x + board.w / 2, y: board.y + board.h / 2} : {x: 200, y: 450}, {x: 1322, y: 500}, '全消一擊',
          flee ? `前進 ${Math.round(n.bonus / FLEE_LINE)} 行` : n.bonus.toLocaleString(), () => flee || (boss === this.boss && boss?.stagger()))
      }
      if (n.r.perfect && n.who !== client.me) this.shout(`${client.state!.fighters.find(f => f.id === n.who)?.name ?? '隊友'}　全消！`, '#ffe08a')
    }
    else if (n.n === 'attack') {
      this.boss?.attack()
      if (n.targets.includes(this.model.room!.client.me)) this.orb(this.board.x + this.board.w / 2, this.board.y + this.board.h - 40)
    } else if (n.n === 'phase') {
      this.boss?.enrage(this.model.room!.client.state!.enemy.phase)
      this.shout(n.name, '#ff6a50')
    } else if (n.n === 'broke') this.shout(`打斷了「${n.move}」！`, '#8ff0ff')
    else if (n.n === 'shatter') this.shout('結界破了！', '#9fe0ff')
    else if ((n.n === 'lifted' || n.n === 'cursed') && n.who === this.model.room!.client.me) this.shout(n.n === 'lifted' ? '詛咒解開了！' : `詛咒應驗！${n.rows} 行垃圾`, n.n === 'lifted' ? '#c8f0a0' : '#d9a0ff')
    else if (n.n === 'block') this.shout('護盾擋下了！', '#7fd0ff')
    else if (n.n === 'skill') {
      const f = this.model.room!.client.state!.fighters.find(x => x.id === n.who)
      if (f) this.shout(`${f.name}　${characterOf(f.char).skill.name}`, '#f5d684')
    } else if (n.n === 'item') {
      if (n.who === this.model.room!.client.me) this.shout(itemOf(n.item)?.name ?? '', '#c8f0a0')
    } else if (n.n === 'mark' || n.n === 'dead') {
      this.boss?.attack()
      this.shout(n.n === 'mark' ? '永久陣亡點名' : '永久陣亡', '#ff3040')
      if (settings.shake) this.cameras.main.shake(300, 0.005 * settings.shake)
    }
  }

  /** BOSS 丟出的攻擊彈 */
  private orb(x: number, y: number) {
    const o = this.add.circle(1250, 440, 16, 0xff6a3c).setStrokeStyle(6, 0xffc070, 0.6)
    this.tweens.add({targets: o, x, y, duration: 260, ease: 'Quad.easeIn', onComplete: () => o.destroy()})
  }

  private shout(text: string, color: string) {
    const t = label(this, 1330, 262, text, 46, color, 0.5).setStroke('#1a0a12', 10)
    const size = Math.min(1, 500 / t.width)
    this.tweens.add({targets: t.setScale(size * 0.6), scale: size, duration: 220, ease: 'Back.easeOut'})
    this.tweens.add({targets: t, alpha: 0, delay: 1500, duration: 400, onComplete: () => t.destroy()})
  }
}
