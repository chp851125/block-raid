import {CHARACTERS} from '../data/characters'
import {ITEMS} from '../data/items'
import {LOOK_NAMES, LOOKS, lookPrice, SKINS, type LookKind} from '../data/looks'
import type {Room} from '../game/room'
import {drawCell} from '../render/cellArt'
import {drawFrame, PAD} from '../render/frameArt'
import {PALETTES} from '../render/heroes'
import {h, keepScroll, modal} from './dom'
import {heroPortrait} from './portrait'

const TABS = ['道具', '方塊材質', '盤面邊框', '消行特效', '角色配色'] as const
let tab: (typeof TABS)[number] = '道具'
let redraw: (() => void) | null = null

/** 房間狀態更新時呼叫，讓開著的商店跟著變 */
export const refreshShop = () => redraw?.()

export function openShop(room: () => Room | null) {
  const body = h('div', {className: 'shop'})
  let shown = tab
  const draw = () => {
    const r = room()
    const me = r?.state.members.find(m => m.id === r.me)
    if (!r || !me || r.state.phase === 'battle') return close()
    const p = me.purse
    const focus = (document.activeElement as HTMLElement | null)?.dataset?.key
    const button = (text: string, key: string, disabled: boolean, onclick: () => void, on = false) => {
      const b = h('button', {textContent: text, disabled, onclick, className: on ? 'on' : ''})
      b.dataset.key = `${text}${key}`
      return b
    }
    const lookButton = (key: string, worn: boolean) => {
      const price = lookPrice(key)!
      return price && !p.owned.includes(key)
        ? button(`購買（${price} 金幣）`, key, p.coins < price, () => r.act({a: 'buy', key}))
        : button(worn ? '使用中' : '換上', key, worn, () => r.act({a: 'wear', key}), worn)
    }
    const card = (name: string, art: Node | null, desc: string, ...actions: Node[]) =>
      h('li', {}, art, h('b', {textContent: name}), desc && h('p', {textContent: desc}), h('div', {className: 'bar'}, ...actions))

    const cards =
      tab === '道具' ? ITEMS.filter(i => r.solo || !i.soloOnly).map(i => {
          const have = p.items[i.id] ?? 0
          const packed = p.loadout.filter(x => x === i.id).length
          return card(`${i.name}　× ${have}`, null, i.desc,
            button(`購買（${i.price} 金幣）`, i.id, p.coins < i.price, () => r.act({a: 'buy', key: `item:${i.id}`})),
            button('帶上', i.id, packed >= have || p.loadout.length >= 2, () => r.act({a: 'equip', items: [...p.loadout, i.id]})),
            packed > 0 && button(`放回（帶了 ${packed}）`, i.id, false, () => {
              const next = [...p.loadout]
              next.splice(next.indexOf(i.id), 1)
              r.act({a: 'equip', items: next})
            }) || h('span'))
        })
      : tab === '角色配色' ? CHARACTERS.flatMap(c => Array.from({length: SKINS}, (_, n) =>
          card(`${c.name}　${PALETTES[c.id][n].name}`, heroPortrait(c.id, n, 130), '', lookButton(n ? `skin:${c.id}:${n}` : `skin:${c.id}:0`, (p.look.skins[c.id] ?? 0) === n))))
      : (() => {
          const kind = (Object.keys(LOOK_NAMES) as LookKind[]).find(k => LOOK_NAMES[k] === tab)!
          return LOOKS[kind].map(l => card(l.name, preview(kind, l.id), '', lookButton(`${kind}:${l.id}`, p.look[kind] === l.id)))
        })()
    const paint = () => body.replaceChildren(
      h('div', {className: 'bar'},
        ...TABS.map(t => button(t, 'tab', false, () => ((tab = t), draw()), t === tab)),
        h('strong', {className: 'coins', textContent: `金幣 ${p.coins.toLocaleString()}`})),
      h('p', {className: 'hint', textContent: tab === '道具' ? '每場最多帶 2 個，用掉才會消失。' : r.solo ? '外觀不影響任何數值，買過的也能在多人房裡穿。' : '外觀不影響任何數值。這裡買的只在這個房間有效。'}),
      h('ul', {className: 'scroll'}, ...cards))
    // 換頁籤從頭看，買東西則停在原處
    if (shown === tab) keepScroll(body, paint)
    else paint()
    shown = tab
    if (focus) [...body.querySelectorAll('button')].find(b => b.dataset.key === focus)?.focus()
  }
  const close = modal('商店與外觀', body, () => (redraw = null))
  redraw = draw
  draw()
}

function preview(kind: LookKind, id: string) {
  const cv = document.createElement('canvas')
  cv.className = 'look'
  cv.width = 168
  cv.height = 96
  const c = cv.getContext('2d')!
  if (kind === 'cell') for (let v = 1; v <= 7; v++) drawCell(c, 12 + ((v - 1) % 4) * 36 + (v > 4 ? 18 : 0), 12 + (v > 4 ? 36 : 0), 36, v, id)
  else if (kind === 'frame') {
    // 縮小版盤面，看得到四個角
    const w = 260
    const h2 = 150
    const k = Math.min(168 / (w + PAD * 2), 96 / (h2 + PAD * 2))
    c.scale(k, k)
    c.translate((168 / k - w - PAD * 2) / 2, 0)
    drawFrame(c, w, h2, id)
  } else {
    const [a, b] = {spark: ['#f08a24', '#d9a83c'], feather: ['#54466a', '#2a2234'], frost: ['#c8f0ff', '#ffffff'], soul: ['#40ffb0', '#d8fff0']}[id] ?? ['#fff', '#fff']
    for (let i = 0; i < 26; i++) {
      const x = 14 + ((i * 53) % 140)
      const y = 14 + ((i * 37) % 70)
      c.save()
      c.translate(x, y)
      c.rotate(i)
      c.fillStyle = i % 2 ? a : b
      c.shadowColor = a
      c.shadowBlur = id === 'soul' ? 12 : 2
      c.beginPath()
      if (id === 'spark') c.rect(-5, -5, 5 + (i % 6), 5 + (i % 6))
      else if (id === 'feather') c.ellipse(0, 0, 4, 13, 0, 0, 7)
      else if (id === 'soul') c.ellipse(0, 0, 6, 6, 0, 0, 7)
      else for (let k = 0; k < 12; k++) c.lineTo((k % 2 ? 3 : 10) * Math.cos((k * Math.PI) / 6), (k % 2 ? 3 : 10) * Math.sin((k * Math.PI) / 6))
      c.fill()
      c.restore()
    }
  }
  return cv
}
