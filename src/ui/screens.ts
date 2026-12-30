import {MAX_PLAYERS} from '../config/app'
import {placeOf} from '../core/modes'
import {characterOf} from '../data/characters'
import {STAGES} from '../data/stages'
import type {Room} from '../game/room'
import {NAME_MAX} from '../net/nickname'
import {cleanRoomId, PASSWORD_MAX, PASSWORD_MIN, ROOM_LENGTH} from '../net/roomCode'
import {h, modal} from './dom'
import {heroPicker} from './heroPicker'
import {heroPortrait} from './portrait'
import {questPicker} from './questPicker'

export interface Menu {
  solo(name: string): void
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
      h('button', {className: 'primary', textContent: '單人遠征', onclick: () => menu.solo(name)}),
      h('button', {textContent: '建立房間', onclick: () => open(false)}),
      h('button', {textContent: '加入房間', onclick: () => open(true)}),
      h('button', {textContent: '設定', onclick: () => menu.settings()})))
}

export function waitScreen(cancel: () => void) {
  return h('main', {className: 'title'}, h('h2', {textContent: '正在尋找房間…'}), h('p', {textContent: '第一次連線可能要等十幾秒'}), h('nav', {}, h('button', {textContent: '取消', onclick: cancel})))
}

export function lobbyScreen(room: Room, leave: () => void) {
  const s = room.state
  const code = room.session?.config.roomId
  const copy = h('button', {textContent: '複製邀請連結'})
  copy.onclick = async () => {
    await navigator.clipboard.writeText(`${location.origin}${location.pathname}#${code}`).catch(() => {})
    copy.textContent = '已複製'
  }
  const hostId = Math.min(...s.members.map(m => m.id))
  return h('main', {className: 'panel lobby'},
    h('header', {},
      h('h2', {textContent: code ? `房號 ${code}` : '單人遠征'}),
      h('div', {className: 'bar'}, code && copy, h('button', {textContent: '離開', onclick: leave}))),
    h('section', {},
      h('h3', {textContent: `隊伍 ${s.members.length} / ${room.solo ? 1 : MAX_PLAYERS}`}),
      h('ul', {className: 'members'}, ...s.members.map(m =>
        h('li', {}, heroPortrait(m.char, 0, 65), h('div', {}, h('b', {textContent: m.name}), h('small', {textContent: characterOf(m.char).name})), m.id === hostId && !room.solo && h('span', {className: 'tag', textContent: '房主'}), m.id === room.me && h('span', {className: 'tag', textContent: '你'}))))),
    heroPicker(room),
    questPicker(room),
    h('footer', {}, room.isHost
      ? h('button', {className: 'primary', textContent: '開戰', onclick: () => room.act({a: 'start'})})
      : h('p', {textContent: '等待房主開戰…'})))
}

export function resultScreen(room: Room) {
  const b = room.client.state!
  return h('main', {className: 'panel lobby'},
    h('h2', {textContent: `${placeOf(room.state.choice, room.state.run.floor)}　${b.result === 'won' ? '討伐成功' : '遠征失敗'}`}),
    h('ul', {className: 'members'}, ...b.fighters.map(f => h('li', {}, h('b', {textContent: f.name}), `傷害 ${f.stats.damage.toLocaleString()}`))),
    h('footer', {}, room.isHost
      ? h('div', {className: 'bar'},
          h('button', {textContent: '回到大廳', onclick: () => room.act({a: 'lobby'})}),
          h('button', {className: 'primary', textContent: nextLabel(room), onclick: () => room.act({a: 'next'})}))
      : h('p', {textContent: '等待房主…'})))
}

function nextLabel(room: Room) {
  const {choice: c, run} = room.state
  const won = room.client.state!.result === 'won'
  if (c.mode === 'tower') return won ? `前往第 ${run.floor + 1} 層` : '從第 1 層再來'
  return won && c.mode === 'stage' && c.stage < STAGES.length - 1 ? '下一關' : '再打一次'
}
