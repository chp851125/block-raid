import {CHARACTERS, characterOf} from '../data/characters'
import type {Room} from '../game/room'
import {keyName, settings} from '../game/settings'
import {h} from './dom'
import {heroPortrait} from './portrait'

/** 每個人選自己的角色，同隊可以重複 */
export function heroPicker(room: Room) {
  const mine = room.state.members.find(m => m.id === room.me)
  if (!mine) return null
  const c = characterOf(mine.char)
  return h('section', {},
    h('div', {className: 'heroes'}, ...CHARACTERS.map(x => {
      const b = h('button', {className: x.id === c.id ? 'on' : '', title: x.skill.desc, onclick: () => room.act({a: 'char', char: x.id})},
        heroPortrait(x.id, mine.purse.look.skins[x.id], 78), h('span', {textContent: x.name}))
      b.setAttribute('aria-pressed', `${x.id === c.id}`)
      return b
    })),
    h('p', {className: 'skill'}, h('b', {textContent: `${c.skill.name}（${keyName(settings.keys.skill[0] ?? '')} 鍵，一局一次）`}), c.skill.desc,
      h('br'), h('small', {textContent: c.intro})))
}
