import {MAX_PLAYERS} from '../config/app'
import {startOf} from '../core/modes'
import {CHARACTERS, characterOf} from '../data/characters'
import {ACHIEVEMENTS} from '../data/achievements'
import {itemOf} from '../data/items'
import type {Room} from '../game/room'
import {NAME_MAX} from '../net/nickname'
import {cleanRoomId, PASSWORD_MAX, PASSWORD_MIN, ROOM_LENGTH} from '../net/roomCode'
import {h, hotkey, modal} from './dom'
import {openHelp} from './helpPanel'
import {heroPicker} from './heroPicker'
import {heroPortrait} from './portrait'
import {questPicker} from './questPicker'
import {START_LABEL, type SoloMenu} from './soloPicker'

export interface Menu {
  solo(): void
  create(name: string, password: string): void
  join(name: string, code: string, password: string): void
  settings(): void
}

const field = (label: string, input: HTMLInputElement) => h('label', {className: 'field'}, h('span', {textContent: label}), input)

/** 開房與加入共用的表單，錯誤直接顯示在欄位下方 */
function roomForm(join: boolean, name: string, code: string, submit: (name: string, code: string, password: string) => void) {
  const who = h('input', {value: name, maxLength: NAME_MAX, placeholder: '最多 10 個字'})
  const room = h('input', {value: code, maxLength: 12, placeholder: `${ROOM_LENGTH} 碼房號`, autocomplete: 'off'})
  const pass = h('input', {type: 'password', maxLength: PASSWORD_MAX, placeholder: `${PASSWORD_MIN} 到 ${PASSWORD_MAX} 個字`, autocomplete: 'off'})
  const error = h('p', {className: 'error'})
  error.setAttribute('aria-live', 'polite')
  const form = h('form', {className: 'form'},
    field('暱稱', who), join && field('房號', room), field('房間密碼', pass), error,
    h('button', {className: 'primary', textContent: join ? '加入房間' : '建立房間'}))
  form.onsubmit = e => {
    e.preventDefault()
    const id = cleanRoomId(room.value)
    if (join && id.length !== ROOM_LENGTH) error.textContent = `房號是 ${ROOM_LENGTH} 碼英文與數字`
    else if (pass.value.length < PASSWORD_MIN) error.textContent = `密碼至少 ${PASSWORD_MIN} 個字`
    else submit(who.value, id, pass.value)
  }
  return form
}

export function titleScreen(menu: Menu, name: string, invite: string) {
  const open = (join: boolean) => {
    const close = modal(join ? '加入房間' : '建立房間', roomForm(join, name, invite, (n, c, p) => {
      close()
      join ? menu.join(n, c, p) : menu.create(n, p)
    }))
  }
  if (invite) setTimeout(() => open(true))
  return h('main', {className: 'title'},
    h('h1', {}, h('small', {textContent: 'BLOCK RAID'}), '方塊遠征'),
    h('p', {textContent: '枯王之塔只收一種門票：消行。一到六人，合作打王。'}),
    h('nav', {},
      h('button', {className: 'primary', textContent: '單人遠征', onclick: () => menu.solo()}),
      h('button', {textContent: '建立房間', onclick: () => open(false)}),
      h('button', {textContent: '加入房間', onclick: () => open(true)}),
      h('button', {textContent: '玩法說明', onclick: openHelp}),
      h('button', {textContent: '設定', onclick: () => menu.settings()})),
    h('div', {className: 'lineup'}, ...CHARACTERS.map(c => heroPortrait(c.id, 0, 150))))
}

export function waitScreen(cancel: () => void) {
  return h('main', {className: 'title'}, h('h2', {textContent: '正在尋找房間…'}), h('p', {textContent: '第一次連線可能要等十幾秒'}), h('nav', {}, h('button', {textContent: '取消', onclick: cancel})))
}

/** 戰鬥中的離開鈕會做什麼：單人與房主回選關，隊員退出這場，觀戰者才是離開房間 */
export type Exit = 'lobby' | 'quit' | 'room'
export const exitOf = (room: Room): Exit => (room.isHost ? 'lobby' : room.client.self ? 'quit' : 'room')
export const EXIT_TEXT: Record<Exit, string> = {lobby: '回到選關', quit: '退出戰鬥', room: '離開房間'}

/** 按下去之前要讓人知道的後果 */
export function exitNotes(room: Room, exit: Exit): string[] {
  const lost = room.state.choice.mode === 'tower' ? '這趟爬塔會直接結束，用掉的道具不會退回。' : '這場戰鬥會直接放棄，用掉的道具不會退回。'
  if (exit === 'quit') return ['你會留在房間裡觀戰，下一場再一起打。', '這場拿不到金幣，用掉的道具不會退回。']
  return room.solo ? [lost] : [lost, '你是房主，全隊會一起回到選關，房間不會解散。']
}

/** 重新開始之前要讓人知道的後果 */
export function restartNotes(room: Room): string[] {
  const what = room.state.choice.mode === 'tower' ? `這趟爬塔會放棄，從第 ${startOf(room.state.choice)} 層重新開始。` : '這場會放棄，馬上從頭再打一次。'
  return [what, '用掉的道具不會退回，技能可以再用一次。', ...(room.solo ? [] : ['全隊會一起重新開始，中途退出的人也會回到戰鬥。'])]
}

/** 暫停中：房主可以繼續，其他人等房主 */
export function pauseScreen(room: Room, on: {resume(): void; restart(): void; settings(): void; leave(): void}) {
  return h('main', {className: 'panel pause'},
    h('h2', {textContent: '暫停中'}),
    h('p', {textContent: room.isHost ? '按 Esc 或「繼續」回到戰鬥。' : '房主按了暫停，等房主繼續。'}),
    h('nav', {},
      room.isHost && h('button', {className: 'primary', textContent: '繼續', onclick: on.resume}),
      h('button', {textContent: '重新開始', disabled: !room.isHost, title: room.isHost ? '' : '只有房主可以重新開始', onclick: on.restart}),
      h('button', {textContent: '設定', onclick: on.settings}),
      h('button', {textContent: EXIT_TEXT[exitOf(room)], onclick: on.leave})))
}

/** 離開房間前要讓人知道的後果 */
export function leaveNotes(room: Room, recording: boolean): string[] {
  const {phase, members, choice} = room.state
  const notes: string[] = []
  if (phase === 'battle') notes.push(choice.mode === 'tower' ? '這趟爬塔會直接結束，用掉的道具不會退回。' : '這場戰鬥會直接放棄，用掉的道具不會退回。')
  if (room.solo) return [...notes, recording ? '進度已經存好，隨時可以回來。' : '紀錄沒有開啟，關掉網頁後進度就會消失。']
  const heir = members.filter(m => m.id !== room.me).sort((a, b) => a.id - b.id)[0]
  if (!heir) return [...notes, '房間裡只剩你，離開後房間就會關閉，這裡的進度、金幣和道具都會消失。']
  if (room.isHost) notes.push(`你是房主。離開後由「${heir.name}」接手，其他人可以繼續。`)
  return [...notes, phase === 'battle' ? '想回來要重新輸入房號和密碼，而且下一場才能參戰。' : '想回來要重新輸入房號和密碼。']
}

/** 開打鈕。多人房的隊員先按準備好了，房主等全員好了才能按。keys 表示要不要配快捷鍵 */
export function startControls(room: Room, label: string, start: () => void, keys = false) {
  const {members} = room.state
  const key = (b: HTMLButtonElement) => (keys ? hotkey('Enter', b) : b)
  if (room.isHost) {
    const waiting = members.filter(m => m.id !== room.me && !m.ready).map(m => m.name)
    return [
      waiting.length > 0 && h('span', {className: 'hint', textContent: `等待 ${waiting.join('、')} 準備`}),
      key(h('button', {className: 'primary', textContent: label, disabled: waiting.length > 0, onclick: start}))
    ]
  }
  const ready = !!members.find(m => m.id === room.me)?.ready
  return [
    h('span', {className: 'hint', textContent: ready ? '已準備，等房主開始…' : '準備好了就按一下，房主才能開始'}),
    key(h('button', {className: ready ? 'on' : 'primary', textContent: ready ? '取消準備' : '準備好了', onclick: () => room.act({a: 'ready', on: !ready})}))
  ]
}

export interface LobbyActions {
  leave(): void
  shop(): void
  record(): void
  settings(): void
  solo: SoloMenu
  feats(): void
  recording: boolean
}

export function lobbyScreen(room: Room, on: LobbyActions) {
  const s = room.state
  const code = room.session?.config.roomId
  const password = room.session?.config.password
  const copy = h('button', {textContent: '複製房號'})
  copy.onclick = async () => {
    copy.textContent = await navigator.clipboard.writeText(code!).then(() => '已複製', () => '無法複製，請手動抄下')
  }
  const {tab} = on.solo.pick
  const hostId = Math.min(...s.members.map(m => m.id))
  return h('main', {className: 'panel lobby'},
    h('header', {},
      h('div', {className: 'room'},
        h('h2', {textContent: code ? `房號 ${code}` : '單人遠征'}),
        // 密碼只有已經進房的人看得到
        password && h('p', {}, '密碼 ', h('b', {textContent: password}))),
      h('div', {className: 'bar'}, code && copy, h('button', {textContent: '設定', onclick: on.settings}), s.feats && h('button', {textContent: `成就 ${s.feats.done.length} / ${ACHIEVEMENTS.length}`, onclick: () => on.feats()}), room.solo && h('button', {className: `record ${on.recording ? 'yes' : 'no'}`, textContent: `紀錄：${on.recording ? '開' : '關'}`, onclick: () => on.record()}), h('button', {textContent: room.solo ? '回標題' : '離開房間', onclick: on.leave}))),
    // 單人的隊伍只有自己，下面的角色列就看得到
    !room.solo && h('section', {},
      h('h3', {textContent: `隊伍 ${s.members.length} / ${MAX_PLAYERS}`}),
      h('ul', {className: 'members'}, ...s.members.map(m =>
        h('li', {}, heroPortrait(m.char, m.purse.look.skins[m.char], 65), h('div', {}, h('b', {textContent: m.name}), h('small', {textContent: characterOf(m.char).name})), m.id === hostId && h('span', {className: 'tag', textContent: '房主'}), m.id === room.me && h('span', {className: 'tag', textContent: '你'}), m.ready && h('span', {className: 'tag ready', textContent: '已準備'}))))),
    heroPicker(room),
    questPicker(room, on.solo),
    h('footer', {}, shopButton(room, on.shop), ...(room.solo && tab
      ? [h('button', {className: 'primary', textContent: START_LABEL[tab], onclick: on.solo.start})]
      : startControls(room, '開戰', () => room.act({a: 'start'})))))
}

/** 商店按鈕，順便顯示金幣與這場要帶的道具 */
export function shopButton(room: Room, open: () => void) {
  const p = room.state.members.find(m => m.id === room.me)?.purse
  if (!p) return null
  return h('div', {className: 'bar left'},
    h('button', {textContent: '商店與外觀', onclick: open}),
    h('strong', {className: 'coins', textContent: `金幣 ${p.coins.toLocaleString()}`}),
    h('span', {className: 'hint', textContent: `攜帶道具：${p.loadout.map(i => itemOf(i)?.name).join('、') || '無'}`}))
}
