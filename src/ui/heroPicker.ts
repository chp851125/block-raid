import {CHARACTERS, characterOf} from '../data/characters'
import type {Room} from '../game/room'
import {keyName, settings} from '../game/settings'
import {h} from './dom'
import {heroPortrait} from './portrait'

/** 平常收成一列，把空間留給下面的關卡；重畫大廳時要記得開著沒有 */
let open = false

/** 每個人選自己的角色，同隊可以重複。選好就自動收起來 */
export function heroPicker(room: Room) {
  const mine = room.state.members.find(m => m.id === room.me)
  if (!mine) return null
  const c = characterOf(mine.char)
  const skins = mine.purse.look.skins
  const root = h('section', {className: 'hero-pick'})
  const show = (on: boolean) => {
    open = on
    const toggle = h('button', {className: 'fold', textContent: on ? '收合 ▲' : '更換角色 ▼', onclick: () => {
      show(!on)
      root.querySelector<HTMLButtonElement>('.fold')!.focus()
    }})
    toggle.setAttribute('aria-expanded', `${on}`)
    root.replaceChildren(
      h('div', {className: 'hero-now'}, heroPortrait(c.id, skins[c.id], 78),
        h('div', {}, h('b', {textContent: c.name}), h('small', {textContent: c.intro})),
        h('p', {className: 'skill'}, h('b', {textContent: c.skill.name}), c.skill.desc, h('small', {textContent: `${keyName(settings.keys.skill[0] ?? '')} 鍵，一局一次`})),
        toggle),
      ...(on ? [h('div', {className: 'heroes'}, ...CHARACTERS.map(x => {
        const b = h('button', {className: x.id === c.id ? 'on' : '', onclick: () => {
          show(false)
          room.act({a: 'char', char: x.id})
        }}, heroPortrait(x.id, skins[x.id], 78), h('span', {textContent: x.name}), h('small', {textContent: x.skill.desc}))
        b.setAttribute('aria-pressed', `${x.id === c.id}`)
        return b
      }))] : []))
  }
  show(open)
  return root
}
