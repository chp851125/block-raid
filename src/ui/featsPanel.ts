import {ACHIEVEMENTS, achievementOf, FEAT_GROUPS, type FeatView} from '../data/achievements'
import type {SpeedRecord} from '../core/speed'
import type {Room} from '../game/room'
import {h, modal} from './dom'

const sum = (ids: string[]) => ids.reduce((n, id) => n + (achievementOf(id)?.coins ?? 0), 0)

export function openFeats(room: Room, speed: SpeedRecord, recording: boolean) {
  const {feats, progress, members} = room.state
  if (!feats) return
  const view: FeatView = {feats, progress, purse: members[0].purse, speed, last: null}
  modal('成就', h('div', {className: 'shop feats'},
    h('p', {}, h('strong', {className: 'coins', textContent: `已達成 ${feats.done.length} / ${ACHIEVEMENTS.length}，共領到 ${sum(feats.done).toLocaleString()} 金幣`})),
    h('p', {className: 'hint', textContent: `達成當下自動發金幣，可以到商店換道具和外觀。${recording ? '' : '紀錄關閉中，關掉網頁後成就會消失。'}`}),
    h('div', {className: 'scroll'}, ...FEAT_GROUPS.flatMap(g => [
      h('h3', {textContent: `${g.name}　${g.list.filter(a => feats.done.includes(a.id)).length} / ${g.list.length}`}),
      h('ul', {}, ...g.list.map(a => {
        const done = feats.done.includes(a.id)
        const now = Math.min(a.goal, a.value(view))
        return h('li', {className: done ? 'got' : ''},
          h('b', {textContent: a.name}),
          h('p', {textContent: a.desc}),
          h('div', {className: 'prize'},
            h('span', {className: 'coins', textContent: `${a.coins} 金幣`}),
            h('small', {textContent: done ? '已達成' : a.once ? '單場達成' : `${now.toLocaleString()} / ${a.goal.toLocaleString()}`})),
          !done && !a.once && h('div', {className: 'share'}, h('i', {style: `width:${(now / a.goal) * 100}%`})))
      }))
    ]))))
}

/** 剛達成的成就，結算畫面用 */
export const freshFeats = (ids: string[]) => ids.length > 0 && h('section', {className: 'fresh'},
  h('h3', {textContent: `達成 ${ids.length} 個成就，另外獲得 ${sum(ids)} 金幣`}),
  h('div', {className: 'bar'}, ...ids.map(id => {
    const a = achievementOf(id)!
    return h('span', {className: 'medal', title: a.desc}, h('b', {textContent: a.name}), ` +${a.coins}`)
  })))

export const featsToast = (ids: string[]) => `達成成就：${ids.slice(0, 3).map(id => achievementOf(id)!.name).join('、')}${ids.length > 3 ? ` 等 ${ids.length} 個` : ''}，獲得 ${sum(ids)} 金幣`
